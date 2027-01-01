"use client";
import { useState, useTransition } from "react";
import type { Intent, SaveResult } from "@/lib/admin-input";

export const DONE: Record<string, string> = { save: "Saved", publish: "Published", unpublish: "Unpublished" };

/** Runs a save, keeps what was typed when it fails, and moves a new item to its own address. */
export function useSave(base: string, id: string | null, done?: string) {
  const [pending, start] = useTransition();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState(DONE[done ?? ""] ?? "");

  const run = (intent: Intent, save: () => Promise<SaveResult>) =>
    start(async () => {
      try {
        const result = await save();
        if (result.ok) {
          setErrors({});
          setMessage(DONE[intent]);
          // A full page load, because Next.js keeps visited forms in memory and the
          // next "New" would otherwise open with this item still typed in.
          if (!id) window.location.replace(`${base}/${result.id}?done=${intent}`);
        } else {
          setErrors(result.errors);
          const n = Object.keys(result.errors).length;
          setMessage(`Not saved. Fix ${n === 1 ? "the field" : `the ${n} fields`} marked in red.`);
        }
      } catch {
        setMessage("Not saved. Check your connection, then try again. Your text is still here.");
        setErrors({});
      }
    });

  return { pending, errors, message, failed: message.startsWith("Not saved"), run };
}
