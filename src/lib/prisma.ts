import fs from "fs";
import os from "os";
import path from "path";
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function resolveDatabaseUrl(): string | undefined {
  const configured = process.env.DATABASE_URL;
  const isVercel = Boolean(process.env.VERCEL);

  // On Vercel (read-only serverless bundle), copy bundled SQLite DB to writable tmpdir once.
  if (isVercel) {
    const tmpDb = path.join(os.tmpdir(), "admission-portal.db");
    try {
      if (!fs.existsSync(tmpDb)) {
        const candidates = [
          path.join(process.cwd(), "prisma", "dev.db"),
          path.join(process.cwd(), "dev.db"),
          path.resolve(__dirname, "../../prisma/dev.db"),
          path.resolve(__dirname, "../../../prisma/dev.db"),
        ];
        const sourceDb = candidates.find((p) => fs.existsSync(p));
        if (sourceDb) {
          fs.mkdirSync(path.dirname(tmpDb), { recursive: true });
          fs.copyFileSync(sourceDb, tmpDb);
        }
      }
      if (fs.existsSync(tmpDb)) {
        return `file:${tmpDb}`;
      }
    } catch (err) {
      console.error("[prisma] Failed to prepare tmp SQLite DB:", err);
    }
  }

  // Fallback: if configured URL isn't set, point to local prisma/dev.db when present.
  if (!configured) {
    const localDb = path.join(process.cwd(), "prisma", "dev.db");
    if (fs.existsSync(localDb)) {
      return `file:${localDb}`;
    }
  }

  return configured;
}

const resolvedUrl = resolveDatabaseUrl();

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    ...(resolvedUrl ? { datasources: { db: { url: resolvedUrl } } } : {}),
    log: process.env.NODE_ENV === "development" ? ["error"] : [],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
