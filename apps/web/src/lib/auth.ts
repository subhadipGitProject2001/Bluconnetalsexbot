import { betterAuth } from "better-auth";
import { Pool } from "pg";

const connectionString = process.env.NEON_DATABASE_URL ?? process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("NEON_DATABASE_URL or DATABASE_URL is required to initialize administrator authentication.");
}

export const authPool = new Pool({
  connectionString,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,

});

function toOrigin(value: string | undefined) {
  if (!value) return undefined;
  try {
    return new URL(value.startsWith("http") ? value : `https://${value}`).origin;
  } catch {
    return undefined;
  }
}

const baseURL =
  process.env.BETTER_AUTH_URL ??
  toOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL) ??
  toOrigin(process.env.VERCEL_URL) ??
  process.env.V0_RUNTIME_URL ??
  "http://localhost:3000";

export const auth = betterAuth({
  database: authPool,
  baseURL,
  emailAndPassword: {
    enabled: true,
    autoSignIn: false,
  },
  trustedOrigins: [
    ...(process.env.BETTER_AUTH_TRUSTED_ORIGINS?.split(",").map((origin) => origin.trim()).filter(Boolean) ?? []),
    ...(process.env.NODE_ENV === "development"
      ? [
          "http://localhost:3000",
          ...[process.env.V0_RUNTIME_URL, process.env.V0_DEV_APP_URL, process.env.V0_BUILD_URL, process.env.V0_SANDBOX_URL].filter(
            (origin): origin is string => Boolean(origin),
          ),
        ]
      : []),
    ...(process.env.NODE_ENV === "production"
      ? [toOrigin(process.env.VERCEL_URL), toOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL)].filter(
          (origin): origin is string => Boolean(origin),
        )
      : []),
  ],
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
  ...(process.env.NODE_ENV === "development"
    ? {
        advanced: {
          defaultCookieAttributes: {
            sameSite: "none" as const,
            secure: true,
          },
        },
      }
    : {}),
});
