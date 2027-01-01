"use client";
import { createAuthClient } from "better-auth/react";

const { signIn } = createAuthClient();

export function GoogleButton() {
  return (
    <button
      className="mt-6 w-full rounded-lg border px-4 py-3 font-medium"
      onClick={() => signIn.social({ provider: "google", callbackURL: "/" })}
    >
      Continue with Google
    </button>
  );
}
