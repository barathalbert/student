
import { betterAuth } from "better-auth";
import { pool } from "@/lib/db";

export const auth = betterAuth({
  database: pool,

  // In development, let Better Auth detect the request origin.
  // In production, use the configured production URL.
  baseURL:
    process.env.NODE_ENV === "development"
      ? undefined
      : process.env.BETTER_AUTH_URL ??
        (process.env.VERCEL_PROJECT_PRODUCTION_URL
          ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
          : process.env.VERCEL_URL
            ? `https://${process.env.VERCEL_URL}`
            : process.env.V0_RUNTIME_URL),

  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },

  user: {
    additionalFields: {
      phoneNumber: {
        type: "string",
        required: true,
      },
      schoolOrCollege: {
        type: "string",
        required: true,
      },
    },
  },

  // Allow localhost, LAN IP and your existing preview origin.
  trustedOrigins: [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://192.168.29.15:3000",
    "https://create-student-project-673598913fe455ca.v0.build",

    ...(process.env.V0_RUNTIME_URL
      ? [process.env.V0_RUNTIME_URL]
      : []),

    ...(process.env.V0_DEV_APP_URL
      ? [process.env.V0_DEV_APP_URL]
      : []),

    ...(process.env.V0_BUILD_URL
      ? [process.env.V0_BUILD_URL]
      : []),

    ...(process.env.V0_SANDBOX_URL
      ? [process.env.V0_SANDBOX_URL]
      : []),

    ...(process.env.VERCEL_URL
      ? [`https://${process.env.VERCEL_URL}`]
      : []),

    ...(process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? [`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`]
      : []),
  ],

  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },

  // HTTP LAN development must not use secure-only cookies.
  advanced: {
    defaultCookieAttributes:
      process.env.NODE_ENV === "development"
        ? {
            sameSite: "lax",
            secure: false,
          }
        : {
            sameSite: "lax",
            secure: true,
          },
  },
});
