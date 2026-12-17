import { drizzle } from "drizzle-orm/node-postgres";
import { authPool } from "./auth";
import * as schema from "./database-schema";

export const db = drizzle(authPool, { schema });
