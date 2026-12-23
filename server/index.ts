import "dotenv/config";

import { createHash, randomBytes } from "node:crypto";
import { resolve } from "node:path";
import cors from "cors";
import express, { type NextFunction, type Request, type Response } from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";

import { decryptSecret, encryptSecret } from "../src/lib/encryption";
import {
  fetchContributionStats,
  fetchGitHubPublicInsights,
  fetchGitHubLanguages,
  fetchGitHubRepos,
  fetchGitHubUser,
  GitHubApiError,
} from "../src/lib/github";
import { prisma } from "../src/lib/prisma";
import { widgetCardTypeIds } from "../src/types/github";
import type { GitHubPublicInsights } from "../src/types/github";
import { renderWidget } from "./widgets/stats";

const app = express();
const port = Number(process.env.PORT ?? process.env.API_PORT ?? 4000);
const frontendOrigins = (process.env.WEB_ORIGIN ?? "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim());
const production = process.env.NODE_ENV === "production";

app.set("trust proxy", production ? 1 : false);
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: (request) => request.path === "/health",
  handler: (_request, response) => {
    response.status(429).json({
      error: "Too many API requests. Check the Retry-After header before retrying.",
    });
  },
});
const githubDataLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (_request, response) => {
    response.status(429).json({
      error: "Too many GitHub data requests. Check the Retry-After header before retrying.",
    });
  },
});

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || frontendOrigins.includes(origin)) return callback(null, true);
      return callback(new Error("Origin is not allowed by CORS"));
    },
    credentials: true,
  })
);
app.use((request, response, next) => {
  if (["POST", "PUT", "PATCH", "DELETE"].includes(request.method)) {
    const origin = request.get("origin");
    if (!origin || !frontendOrigins.includes(origin)) {
      response.status(403).json({ error: "Origin is not allowed" });
      return;
    }
  }
  next();
});
app.use("/api", apiLimiter);
app.use(express.json({ limit: "32kb" }));

type SessionUser = {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
  githubLogin: string | null;
  githubPat: string | null;
};

function cookieValue(request: Request, name: string) {
  const cookie = request.headers.cookie
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`));
  return cookie ? decodeURIComponent(cookie.slice(name.length + 1)) : null;
}

function setSessionCookie(response: Response, token: string) {
  response.cookie("gc_session", token, {
    httpOnly: true,
    secure: production,
    sameSite: production ? "none" : "lax",
    path: "/",
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
}

function clearSessionCookie(response: Response) {
  response.clearCookie("gc_session", {
    httpOnly: true,
    secure: production,
    sameSite: production ? "none" : "lax",
    path: "/",
  });
}

function tokenHash(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

async function getSessionUser(request: Request): Promise<SessionUser | null> {
  const token = cookieValue(request, "gc_session");
  if (!token) return null;
  const session = await prisma.appSession.findUnique({
    where: { tokenHash: tokenHash(token) },
    include: { user: true },
  });
  if (!session) return null;
  if (session.expiresAt <= new Date()) {
    await prisma.appSession.delete({ where: { id: session.id } });
    return null;
  }
  const { user } = session;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image,
    githubLogin: user.githubLogin,
    githubPat: user.githubPat,
  };
}

async function requireSession(request: Request, response: Response) {
  const user = await getSessionUser(request);
  if (!user) {
    response.status(401).json({ error: "Authentication required" });
    return null;
  }
  return user;
}

async function createSession(userId: string, response: Response) {
  await prisma.appSession.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  const token = randomBytes(32).toString("base64url");
  await prisma.appSession.create({
    data: {
      tokenHash: tokenHash(token),
      userId,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  });
  setSessionCookie(response, token);
}

type DashboardData = {
  user: Awaited<ReturnType<typeof fetchGitHubUser>>;
  repos: Awaited<ReturnType<typeof fetchGitHubRepos>>;
  languages: Awaited<ReturnType<typeof fetchGitHubLanguages>>;
  activity: Awaited<ReturnType<typeof fetchContributionStats>>["activity"];
  streak: Awaited<ReturnType<typeof fetchContributionStats>>["streak"];
  achievements: [];
  radarSkills: [];
};

function getStringParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

const dashboardCache = new Map<
  string,
  { expiresAt: number; promise: Promise<DashboardData> }
>();
const dashboardCacheTtl = 15 * 60 * 1000;
const publicInsightsCache = new Map<
  string,
  { expiresAt: number; promise: Promise<GitHubPublicInsights> }
>();
const publicInsightsCacheTtl = 15 * 60 * 1000;

async function loadDashboardData(username: string, accessToken?: string): Promise<DashboardData> {
  const identity = createHash("sha256").update(accessToken ?? "public").digest("hex").slice(0, 16);
  const cacheKey = `${username.toLowerCase()}:${identity}`;
  const cached = dashboardCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.promise;

  const promise = (async () => {
    const [profile, repos] = await Promise.all([
      fetchGitHubUser(username, accessToken),
      fetchGitHubRepos(username, accessToken),
    ]);
    const [languages, stats] = await Promise.all([
      fetchGitHubLanguages(username, repos, accessToken),
      fetchContributionStats(username, accessToken),
    ]);
    const data: DashboardData = {
      user: profile,
      repos,
      languages,
      activity: stats.activity,
      streak: stats.streak,
      achievements: [],
      radarSkills: [],
    };
    return data;
  })();

  for (const [key, entry] of dashboardCache) {
    if (entry.expiresAt <= Date.now()) dashboardCache.delete(key);
  }
  if (dashboardCache.size >= 256) {
    const firstKey = dashboardCache.keys().next().value;
    if (firstKey) dashboardCache.delete(firstKey);
  }
  dashboardCache.set(cacheKey, {
    promise,
    expiresAt: Date.now() + dashboardCacheTtl,
  });

  try {
    return await promise;
  } catch (error) {
    if (dashboardCache.get(cacheKey)?.promise === promise) {
      dashboardCache.delete(cacheKey);
    }
    throw error;
  }
}

const uncachedInsightsLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 3,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: (request) => {
    const key = getStringParam(request.params.username)?.toLowerCase();
    const cached = key ? publicInsightsCache.get(key) : undefined;
    return Boolean(cached && cached.expiresAt > Date.now());
  },
  handler: (_request, response) => {
    response.status(429).json({
      error: "Too many uncached public insight lookups. Try again after the rate limit resets.",
    });
  },
});

async function loadPublicInsights(username: string): Promise<GitHubPublicInsights> {
  const key = username.toLowerCase();
  const cached = publicInsightsCache.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.promise;

  const promise = fetchGitHubPublicInsights(username);
  if (publicInsightsCache.size >= 256) {
    const firstKey = publicInsightsCache.keys().next().value;
    if (firstKey) publicInsightsCache.delete(firstKey);
  }
  publicInsightsCache.set(key, {
    expiresAt: Date.now() + publicInsightsCacheTtl,
    promise,
  });

  try {
    return await promise;
  } catch (error) {
    if (publicInsightsCache.get(key)?.promise === promise) {
      publicInsightsCache.delete(key);
    }
    throw error;
  }
}

async function saveGitHubIdentity(profile: {
  id: number;
  login: string;
  name?: string | null;
  email?: string | null;
  avatar_url?: string | null;
}, accessToken: string) {
  const providerAccountId = String(profile.id);
  const existing = await prisma.account.findUnique({
    where: { provider_providerAccountId: { provider: "github", providerAccountId } },
    include: { user: true },
  });
  let user = existing?.user;
  if (user) {
    user = await prisma.user.update({
      where: { id: user.id },
      data: {
        githubLogin: profile.login,
        name: profile.name ?? profile.login,
        image: profile.avatar_url ?? user.image,
      },
    });
  } else {
    const existingEmail = profile.email
      ? await prisma.user.findUnique({ where: { email: profile.email }, select: { id: true } })
      : null;
    user = await prisma.user.create({
      data: {
        githubLogin: profile.login,
        name: profile.name ?? profile.login,
        email: existingEmail ? null : profile.email,
        image: profile.avatar_url,
      },
    });
  }

  await prisma.account.upsert({
    where: { provider_providerAccountId: { provider: "github", providerAccountId } },
    create: {
      userId: user.id,
      type: "oauth",
      provider: "github",
      providerAccountId,
      access_token: encryptSecret(accessToken),
      scope: "read:user user:email",
      token_type: "bearer",
    },
    update: { userId: user.id, access_token: encryptSecret(accessToken) },
  });
  return user;
}

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.get("/api/auth/github", (_request, response) => {
  const clientId = process.env.GITHUB_CLIENT_ID;
  if (!clientId) {
    response.status(503).json({ error: "GitHub OAuth is not configured" });
    return;
  }
  const state = randomBytes(24).toString("hex");
  response.cookie("gc_oauth_state", state, {
    httpOnly: true,
    secure: production,
    sameSite: "lax",
    path: "/api/auth/github/callback",
    maxAge: 10 * 60 * 1000,
  });
  const callbackUrl =
    process.env.GITHUB_CALLBACK_URL ??
    `http://localhost:${port}/api/auth/github/callback`;
  const authorization = new URL("https://github.com/login/oauth/authorize");
  authorization.searchParams.set("client_id", clientId);
  authorization.searchParams.set("redirect_uri", callbackUrl);
  authorization.searchParams.set("scope", "read:user user:email");
  authorization.searchParams.set("state", state);
  response.redirect(authorization.toString());
});

app.get("/api/auth/github/callback", async (request, response, next) => {
  try {
    const state = cookieValue(request, "gc_oauth_state");
    response.clearCookie("gc_oauth_state", {
      httpOnly: true,
      secure: production,
      sameSite: "lax",
      path: "/api/auth/github/callback",
    });
    if (!request.query.code || !state || request.query.state !== state) {
      response.redirect(`${frontendOrigins[0]}/auth/login?error=oauth`);
      return;
    }

    const callbackUrl =
      process.env.GITHUB_CALLBACK_URL ??
      `http://localhost:${port}/api/auth/github/callback`;
    const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code: request.query.code,
        redirect_uri: callbackUrl,
      }),
    });
    const tokenPayload = await tokenResponse.json();
    if (!tokenResponse.ok || !tokenPayload.access_token) {
      response.redirect(`${frontendOrigins[0]}/auth/login?error=oauth`);
      return;
    }

    const accessToken = String(tokenPayload.access_token);
    const githubResponse = await fetch("https://api.github.com/user", {
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${accessToken}`,
        "X-GitHub-Api-Version": "2022-11-28",
      },
    });
    if (!githubResponse.ok) {
      response.redirect(`${frontendOrigins[0]}/auth/login?error=oauth`);
      return;
    }
    const profile = await githubResponse.json();
    const emailsResponse = await fetch("https://api.github.com/user/emails", {
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${accessToken}`,
        "X-GitHub-Api-Version": "2022-11-28",
      },
    });
    const emails = emailsResponse.ok ? await emailsResponse.json() : [];
    const email = emails.find((item: { primary?: boolean; verified?: boolean }) =>
      item.primary && item.verified
    )?.email ?? null;
    const user = await saveGitHubIdentity({ ...profile, email }, accessToken);
    await createSession(user.id, response);
    response.redirect(`${frontendOrigins[0]}/overview`);
  } catch (error) {
    next(error);
  }
});

app.get("/api/auth/session", async (request, response, next) => {
  try {
    const user = await getSessionUser(request);
    response.json({ user: user ? {
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
      githubLogin: user.githubLogin,
    } : null });
  } catch (error) {
    next(error);
  }
});

app.post("/api/auth/pat", async (request, response, next) => {
  try {
    const parsed = z.object({ githubPat: z.string().min(1).max(255) }).safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({ error: "A valid GitHub token is required" });
      return;
    }
    const profileResponse = await fetch("https://api.github.com/user", {
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${parsed.data.githubPat}`,
        "X-GitHub-Api-Version": "2022-11-28",
      },
    });
    if (!profileResponse.ok) {
      response.status(401).json({ error: "GitHub rejected this token" });
      return;
    }
    const profile = await profileResponse.json();
    let user = await prisma.user.findFirst({ where: { githubLogin: profile.login } });
    const emailOwner = typeof profile.email === "string"
      ? await prisma.user.findUnique({ where: { email: profile.email }, select: { id: true } })
      : null;
    const safeEmail = emailOwner && emailOwner.id !== user?.id ? null : profile.email;
    user = user
      ? await prisma.user.update({
          where: { id: user.id },
          data: {
            name: profile.name ?? profile.login,
            email: safeEmail ?? user.email,
            image: profile.avatar_url,
            githubPat: encryptSecret(parsed.data.githubPat),
          },
        })
      : await prisma.user.create({
          data: {
            githubLogin: profile.login,
            name: profile.name ?? profile.login,
            email: safeEmail,
            image: profile.avatar_url,
            githubPat: encryptSecret(parsed.data.githubPat),
          },
        });
    const providerAccountId = String(profile.id);
    await prisma.account.upsert({
      where: { provider_providerAccountId: { provider: "github", providerAccountId } },
      create: {
        userId: user.id,
        type: "oauth",
        provider: "github",
        providerAccountId,
        scope: "token",
      },
      update: { userId: user.id },
    });
    await createSession(user.id, response);
    response.json({ success: true });
  } catch (error) {
    next(error);
  }
});

app.post("/api/auth/logout", async (request, response, next) => {
  try {
    const token = cookieValue(request, "gc_session");
    if (token) {
      await prisma.appSession.deleteMany({ where: { tokenHash: tokenHash(token) } });
    }
    clearSessionCookie(response);
    response.json({ success: true });
  } catch (error) {
    next(error);
  }
});

app.get("/api/github/:username", githubDataLimiter, async (request, response, next) => {
  try {
    const username = getStringParam(request.params.username)?.trim() ?? "";
    if (!/^[A-Za-z0-9-]{1,39}$/.test(username)) {
      response.status(400).json({ error: "Invalid GitHub username" });
      return;
    }
    const user = await getSessionUser(request);
    const account = user
      ? await prisma.account.findFirst({
          where: { userId: user.id, provider: "github" },
          select: { access_token: true },
        })
      : null;
    const accessToken =
      (user?.githubPat ? decryptSecret(user.githubPat) : null) ??
      (account?.access_token ? decryptSecret(account.access_token) : null) ??
      process.env.GITHUB_TOKEN;
    const data = await loadDashboardData(username, accessToken);
    response.set("Cache-Control", "private, max-age=0, must-revalidate");
    response.json(data);
  } catch (error) {
    next(error);
  }
});

app.get(
  "/api/github/:username/insights",
  githubDataLimiter,
  uncachedInsightsLimiter,
  async (request, response, next) => {
    const username = getStringParam(request.params.username)?.trim() ?? "";
    if (!/^[A-Za-z0-9-]{1,39}$/.test(username)) {
      response.status(400).json({ error: "Invalid GitHub username" });
      return;
    }

    try {
      const insights = await loadPublicInsights(username);
      response
        .set("Cache-Control", "public, max-age=300, s-maxage=300")
        .json(insights);
    } catch (error) {
      next(error);
    }
  }
);

app.get("/api/settings", async (request, response, next) => {
  try {
    const user = await requireSession(request, response);
    if (!user) return;
    const settings = await prisma.user.findUnique({
      where: { id: user.id },
      select: { githubPat: true, cacheInterval: true, githubLogin: true },
    });
    response.json({
      githubPatConfigured: Boolean(settings?.githubPat),
      cacheInterval: settings?.cacheInterval ?? 3600,
      githubLogin: settings?.githubLogin ?? null,
    });
  } catch (error) {
    next(error);
  }
});

app.put("/api/settings", async (request, response, next) => {
  try {
    const user = await requireSession(request, response);
    if (!user) return;
    const parsed = z.object({
      githubPat: z.string().max(255).optional(),
      cacheInterval: z.number().int().min(300).max(86400).optional(),
    }).safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({ error: "Invalid settings", details: parsed.error.flatten() });
      return;
    }
    const data: { githubPat?: string | null; cacheInterval?: number } = {};
    if (parsed.data.githubPat !== undefined) {
      data.githubPat = parsed.data.githubPat ? encryptSecret(parsed.data.githubPat) : null;
    }
    if (parsed.data.cacheInterval !== undefined) data.cacheInterval = parsed.data.cacheInterval;
    await prisma.user.update({ where: { id: user.id }, data });
    response.json({ success: true });
  } catch (error) {
    next(error);
  }
});

const widgetSchema = z.object({
  name: z.string().trim().min(1).max(80),
  cardType: z.enum(widgetCardTypeIds),
  username: z.string().trim().regex(/^[A-Za-z0-9-]{1,39}$/),
  repoName: z.string().max(100).optional(),
  theme: z.string().min(1).max(40),
  showIcons: z.boolean().optional(),
  hideBorder: z.boolean().optional(),
  customTitle: z.string().max(120).optional(),
  statusText: z.string().max(180).optional(),
  borderRadius: z.number().int().min(0).max(32).optional(),
});

app.get("/api/widgets/config", async (request, response, next) => {
  try {
    const user = await requireSession(request, response);
    if (!user) return;
    const widgets = await prisma.widgetConfig.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
    });
    response.json({ widgets });
  } catch (error) {
    next(error);
  }
});

app.post("/api/widgets/config", async (request, response, next) => {
  try {
    const user = await requireSession(request, response);
    if (!user) return;
    const parsed = widgetSchema.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({ error: "Invalid widget", details: parsed.error.flatten() });
      return;
    }
    const widget = await prisma.widgetConfig.create({
      data: { ...parsed.data, userId: user.id },
    });
    response.status(201).json({ widget });
  } catch (error) {
    next(error);
  }
});

app.delete("/api/widgets/config/:id", async (request, response, next) => {
  try {
    const user = await requireSession(request, response);
    if (!user) return;
    const deleted = await prisma.widgetConfig.deleteMany({
      where: { id: request.params.id, userId: user.id },
    });
    if (!deleted.count) {
      response.status(404).json({ error: "Widget not found" });
      return;
    }
    response.json({ success: true });
  } catch (error) {
    next(error);
  }
});

app.get("/api/widgets/stats", githubDataLimiter, (request, response, next) => {
  void renderWidget(request, response).catch(next);
});

app.use("/api", (request, response) => {
  response.status(404).json({ error: `Route not found: ${request.method} ${request.path}` });
});

if (production) {
  const frontendDirectory = resolve(process.cwd(), "dist");
  app.use(express.static(frontendDirectory));
  app.get(/.*/, (_request, response) => {
    response.sendFile(resolve(frontendDirectory, "index.html"));
  });
}

app.use((request, response) => {
  response.status(404).json({ error: `Route not found: ${request.method} ${request.path}` });
});

app.use((error: unknown, _request: Request, response: Response, _next: NextFunction) => {
  void _next;
  console.error("API request failed:", error);
  if (error instanceof Error && error.message === "Origin is not allowed by CORS") {
    response.status(403).json({ error: "Origin is not allowed" });
    return;
  }
  if (error instanceof GitHubApiError) {
    const status = error.status === 404 ? 404 : error.status === 403 ? 429 : 502;
    response.status(status).json({
      error: error.status === 404
        ? "GitHub user was not found"
        : error.status === 403
          ? "GitHub API rate limit or permission limit reached"
          : "GitHub API request failed",
    });
    return;
  }
  response.status(500).json({ error: "Internal server error" });
});

app.listen(port, () => {
  console.log(`GitCatalyst API listening on http://localhost:${port}`);
});
