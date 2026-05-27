import { isDemoModeClient } from "./config";

export async function completeDemoSignIn(): Promise<boolean> {
  if (!isDemoModeClient()) return true;

  const res = await fetch("/api/auth/demo/signin", { method: "POST" });
  return res.ok;
}

export async function completeDemoSignOut(): Promise<void> {
  await fetch("/api/auth/signout", { method: "POST" });
}
