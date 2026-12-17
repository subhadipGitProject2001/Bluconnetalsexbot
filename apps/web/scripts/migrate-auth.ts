import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { authPool } from "../src/lib/auth";

async function migrateAuth() {
  try {
    const migrations = ["001_better_auth.sql", "002_admin_access.sql"];
    for (const fileName of migrations) {
      const migration = await readFile(resolve(process.cwd(), "packages/database/migrations", fileName), "utf8");
      await authPool.query(migration);
    }
    console.info("Authentication and administrator tables are ready.");
  } finally {
    await authPool.end();
  }
}

migrateAuth().catch((error: unknown) => {
  console.error("Failed to migrate Better Auth tables:", error);
  process.exitCode = 1;
});
