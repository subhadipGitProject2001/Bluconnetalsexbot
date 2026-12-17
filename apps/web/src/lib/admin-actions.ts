"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { getCurrentAdministrator } from "@/lib/admin-access";
import { db } from "@/lib/db";
import { adminAccess, authUser } from "@/lib/database-schema";

type AdminActionResult = { success: boolean; message: string };

export async function createAdministrator(input: unknown): Promise<AdminActionResult> {
  try {
    const actor = await getCurrentAdministrator();
    if (!actor) return { success: false, message: "You are not authorized to add administrators." };
    if (!input || typeof input !== "object") {
      return { success: false, message: "Enter a name, email, and password." };
    }

    const values = input as Record<string, unknown>;
    const name = typeof values.name === "string" ? values.name.trim() : "";
    const email = typeof values.email === "string" ? values.email.trim().toLowerCase() : "";
    const password = typeof values.password === "string" ? values.password : "";

    if (name.length < 1 || name.length > 120) {
      return { success: false, message: "Enter a name up to 120 characters." };
    }
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { success: false, message: "Enter a valid email address." };
    }
    if (password.length < 12 || password.length > 128) {
      return { success: false, message: "Use a password between 12 and 128 characters." };
    }

    const [existingUser] = await db
      .select({ id: authUser.id })
      .from(authUser)
      .where(eq(authUser.email, email))
      .limit(1);
    if (existingUser) {
      return { success: false, message: "An account with that email already exists." };
    }

    const result = await auth.api.signUpEmail({ body: { name, email, password } });
    if (!result?.user?.id) {
      return { success: false, message: "The administrator account could not be created." };
    }

    try {
      await db.insert(adminAccess).values({ userId: result.user.id, createdById: actor.id });
    } catch {
      await db.delete(authUser).where(eq(authUser.id, result.user.id)).catch(() => undefined);
      throw new Error("Administrator access could not be saved.");
    }

    revalidatePath("/");
    return { success: true, message: `Administrator access added for ${email}.` };
  } catch {
    return { success: false, message: "Unable to add administrator. Check the details and try again." };
  }
}
