import { auth, authPool } from "../src/lib/auth";

const email = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.BOOTSTRAP_ADMIN_PASSWORD;
const name = process.env.BOOTSTRAP_ADMIN_NAME?.trim() || "BluConnet Administrator";

if (!email || !password || password.length < 12) {
  throw new Error("Set BOOTSTRAP_ADMIN_EMAIL and BOOTSTRAP_ADMIN_PASSWORD (at least 12 characters) for this one-time command.");
}

const adminEmail = email;
const adminPassword = password;

async function createInitialAdmin() {
  const lock = await authPool.connect();
  try {
    await lock.query("SELECT pg_advisory_lock($1)", [912_440_11]);
    const { rows } = await lock.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM "user"');
    if (Number(rows[0]?.count ?? 0) > 0) {
      throw new Error("An account already exists. Administrator bootstrap is only available on an empty auth database.");
    }

    const result = await auth.api.signUpEmail({ body: { email: adminEmail, password: adminPassword, name } });
    if (!result?.user) throw new Error("The administrator account could not be created.");
    console.info(`Created the initial administrator account for ${result.user.email}.`);
  } finally {
    await lock.query("SELECT pg_advisory_unlock($1)", [912_440_11]).catch(() => undefined);
    lock.release();
    await authPool.end();
  }
}

createInitialAdmin().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "The administrator account could not be created.");
  process.exitCode = 1;
});
