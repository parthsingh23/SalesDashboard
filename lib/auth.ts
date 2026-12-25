import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { getToken, type JWT } from "next-auth/jwt";
import { cookies, headers } from "next/headers";
import type { NextRequest } from "next/server";

const TOKEN_REFRESH_BUFFER_MS = 30_000;

function getApiUrl(): string | null {
  return process.env.API_URL ?? null;
}

function decodeJwtExpiry(token: string): number {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) {
      return 0;
    }

    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "=",
    );
    const payload = JSON.parse(
      Buffer.from(padded, "base64").toString("utf8"),
    ) as { exp?: unknown };

    if (typeof payload.exp === "number" && Number.isFinite(payload.exp)) {
      return payload.exp * 1000;
    }

    return 0;
  } catch {
    return 0;
  }
}

async function refreshAccessToken(token: JWT): Promise<JWT> {
  const apiUrl = getApiUrl();

  if (!apiUrl || !token.refreshToken) {
    return {
      ...token,
      accessToken: undefined,
      refreshToken: undefined,
      accessTokenExpires: 0,
      error: "RefreshAccessTokenError",
    };
  }

  try {
    const response = await fetch(`${apiUrl}/auth/refresh`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        refresh_token: token.refreshToken,
      }),
      cache: "no-store",
    });

    if (!response.ok) {
      return {
        ...token,
        accessToken: undefined,
        refreshToken: undefined,
        accessTokenExpires: 0,
        error: "RefreshAccessTokenError",
      };
    }

    const data = (await response.json()) as {
      access_token: string;
      refresh_token?: string;
    };

    return {
      ...token,
      accessToken: data.access_token,
      refreshToken: data.refresh_token ?? token.refreshToken,
      accessTokenExpires: decodeJwtExpiry(data.access_token),
      error: undefined,
    };
  } catch {
    return {
      ...token,
      accessToken: undefined,
      refreshToken: undefined,
      accessTokenExpires: 0,
      error: "RefreshAccessTokenError",
    };
  }
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",

      credentials: {
        email: {
          label: "Email",
          type: "email",
        },
        password: {
          label: "Password",
          type: "password",
        },
      },

      async authorize(credentials) {
        const apiUrl = getApiUrl();

        if (!apiUrl || !credentials?.email || !credentials?.password) {
          return null;
        }

        const response = await fetch(`${apiUrl}/auth/login`, {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({
            username: credentials.email.trim().toLowerCase(),
            password: credentials.password,
          }),
          cache: "no-store",
        });

        if (!response.ok) {
          return null;
        }

        const data = (await response.json()) as {
          access_token: string;
          refresh_token?: string;
        };

        const meResponse = await fetch(`${apiUrl}/auth/me`, {
          headers: {
            Authorization: `Bearer ${data.access_token}`,
          },
          cache: "no-store",
        });

        if (!meResponse.ok) {
          return null;
        }

        const user = (await meResponse.json()) as {
          id: number;
          email: string;
          role: string;
        };

        return {
          id: String(user.id),
          email: user.email,
          role: user.role,
          accessToken: data.access_token,
          refreshToken: data.refresh_token,
          accessTokenExpires: decodeJwtExpiry(data.access_token),
        };
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        return {
          ...token,
          sub: user.id,
          role: user.role,
          accessToken: user.accessToken,
          refreshToken: user.refreshToken,
          accessTokenExpires: user.accessTokenExpires,
          error: undefined,
        };
      }

      if (
        token.accessToken &&
        token.accessTokenExpires &&
        Date.now() < token.accessTokenExpires - TOKEN_REFRESH_BUFFER_MS
      ) {
        return token;
      }

      return refreshAccessToken(token);
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub;
        session.user.role = token.role;
      }

      if (token.error) {
        session.error = token.error;
      }

      return session;
    },
  },

  pages: {
    signIn: "/login",
  },

  session: {
    strategy: "jwt",
  },

  secret: process.env.NEXTAUTH_SECRET,
};

/**
 * Reads the server-only NextAuth JWT (containing backend tokens) without
 * exposing accessToken or refreshToken to the browser session.
 */
export async function getServerToken(req?: NextRequest): Promise<JWT | null> {
  if (req) {
    return getToken({
      req,
      secret: process.env.NEXTAUTH_SECRET,
    });
  }

  const [cookieStore, headerStore] = await Promise.all([cookies(), headers()]);

  const cookieEntries = Object.fromEntries(
    cookieStore.getAll().map((cookie) => [cookie.name, cookie.value]),
  );
  const headerEntries = Object.fromEntries(headerStore.entries());

  return getToken({
    req: {
      headers: headerEntries,
      cookies: cookieEntries,
    } as never,
    secret: process.env.NEXTAUTH_SECRET,
  });
}
