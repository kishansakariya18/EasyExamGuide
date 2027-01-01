"use client";
import { useEffect, useRef } from "react";

const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;

/** Keeps its height whether or not an ad loads, so the text never jumps. */
export function AdSlot({ slot, minHeight = 280 }: { slot: string; minHeight?: number }) {
  const pushed = useRef(false);

  useEffect(() => {
    if (!client || pushed.current) return;
    pushed.current = true;
    const w = window as unknown as { adsbygoogle?: unknown[] };
    (w.adsbygoogle ??= []).push({});
  }, []);

  if (!client) return null; // ads stay off until the AdSense id is set
  return (
    <aside aria-label="Advertisement" className="my-8" style={{ minHeight }}>
      <p className="text-xs text-muted">Advertisement</p>
      <ins
        className="adsbygoogle block"
        data-ad-client={client}
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
