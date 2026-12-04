/**
 * OWNER PASSWORD RESET UTILITY (SERVER/LOCAL CLI ONLY)
 * ----------------------------------------------------
 * Resets the password for the authorized STORE_OWNER_USER_ID in Supabase Auth
 * using SUPABASE_SERVICE_ROLE_KEY from .env.local.
 *
 * Usage:
 *   npm run reset:owner-password
 */

import { createClient } from "@supabase/supabase-js";
import * as fs from "node:fs";
import * as path from "node:path";
import * as readline from "node:readline";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim();
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

function promptQuestion(question: string): Promise<string> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer);
    });
  });
}

async function run() {
  loadEnvLocal();

  const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  const ownerUserId = (process.env.STORE_OWNER_USER_ID || "").trim();

  if (!supabaseUrl || !serviceRoleKey || !ownerUserId) {
    console.error(
      "Missing NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, or STORE_OWNER_USER_ID in .env.local."
    );
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: userData, error: fetchError } =
    await supabase.auth.admin.getUserById(ownerUserId);

  if (fetchError || !userData.user) {
    console.error(
      "Could not find owner user:",
      fetchError?.message ?? "Unknown error"
    );
    process.exit(1);
  }

  console.log(`Owner account: ${userData.user.email} (${ownerUserId})`);

  const newPassword = (
    await promptQuestion("Enter new password (min 8 characters): ")
  ).trim();

  if (newPassword.length < 8) {
    console.error("Password must be at least 8 characters.");
    process.exit(1);
  }

  const confirmPassword = (
    await promptQuestion("Confirm new password: ")
  ).trim();

  if (newPassword !== confirmPassword) {
    console.error("Passwords do not match.");
    process.exit(1);
  }

  let updateError: { message: string; cause?: unknown } | null = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await supabase.auth.admin.updateUserById(ownerUserId, {
        password: newPassword,
      });
      updateError = res.error;
      if (!updateError) break;
    } catch (err) {
      updateError = {
        message: err instanceof Error ? err.message : String(err),
        cause: err instanceof Error ? err.cause : undefined,
      };
    }

    if (attempt < 3) {
      console.log(`Network blip (${updateError?.message}). Retrying (${attempt}/3)...`);
      await new Promise((r) => setTimeout(r, 1500));
    }
  }

  if (updateError) {
    console.error("Failed to update password:", updateError.message);
    if (updateError.cause) {
      console.error("Cause:", updateError.cause);
    }
    process.exit(1);
  }

  console.log(
    "Owner password updated successfully. You can now sign in at /studio-manage/login."
  );
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
