"use client";
import { useId } from "react";

export const inputStyle = "block min-h-12 w-full rounded-lg border border-muted bg-white px-3 py-2";

/** Label, hint and error around one control. The control gets the id it is given. */
export function Field({ label, hint, error, children }: {
  label: string; hint?: string; error?: string;
  children: (props: { id: string; "aria-describedby"?: string; "aria-invalid"?: boolean }) => React.ReactNode;
}) {
  const id = useId();
  const note = error ?? hint;
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-semibold">{label}</label>
      {children({ id, "aria-describedby": note ? `${id}-note` : undefined, "aria-invalid": error ? true : undefined })}
      {note && <p id={`${id}-note`} className={`mt-1 text-sm ${error ? "font-semibold text-alert" : "text-muted"}`}>{note}</p>}
    </div>
  );
}

export function SaveBar({ live, pending, message, failed, href }: { live: boolean; pending: boolean; message: string; failed: boolean; href?: string }) {
  const plain = "min-h-12 cursor-pointer rounded-lg border border-muted px-5 font-semibold disabled:opacity-60";
  const main = "min-h-12 cursor-pointer rounded-lg bg-pen px-6 font-bold text-white hover:bg-pen-deep disabled:opacity-60";
  return (
    <div className="sticky bottom-0 z-10 flex flex-wrap items-center gap-3 border-t border-line bg-white py-3">
      {live ? (
        <>
          <button value="save" disabled={pending} className={main}>Save changes</button>
          <button value="unpublish" disabled={pending} className={plain}>Unpublish</button>
        </>
      ) : (
        <>
          <button value="publish" disabled={pending} className={main}>Publish</button>
          <button value="save" disabled={pending} className={plain}>Save draft</button>
        </>
      )}
      {live && href && <a href={href} target="_blank" rel="noopener" className="font-semibold text-pen underline underline-offset-4">View page</a>}
      <p role="status" className={failed ? "font-semibold text-alert" : "text-muted"}>{pending ? "Saving…" : message}</p>
    </div>
  );
}
