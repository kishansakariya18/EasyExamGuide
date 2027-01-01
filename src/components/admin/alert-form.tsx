"use client";
import { useState } from "react";
import { saveAlert } from "@/app/admin/alerts/actions";
import { TYPE_LABEL } from "@/components/alert-row";
import type { Category, ExamAlert } from "@/generated/prisma/client";
import { type Intent, slugify } from "@/lib/admin-input";
import { Field, inputStyle, SaveBar } from "./fields";
import { MarkdownInput } from "./markdown-input";
import { useSave } from "./use-save";

const day = (d?: Date | null) => d?.toISOString().slice(0, 10) ?? "";

export function AlertForm({ alert, categories, done }: { alert: (ExamAlert & { category: Category | null }) | null; categories: string[]; done?: string }) {
  const { pending, errors, message, failed, run } = useSave("/admin/alerts", alert?.id ?? null, done);
  const [slug, setSlug] = useState(alert?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(!!alert);
  const [body, setBody] = useState(alert?.body ?? "");

  const text = (name: keyof ExamAlert, label: string, opts: { hint?: string; type?: string; value?: string } = {}) => (
    <Field label={label} hint={opts.hint} error={errors[name]}>
      {(p) => <input {...p} name={name} type={opts.type ?? "text"} defaultValue={opts.value ?? String(alert?.[name] ?? "")} className={inputStyle} />}
    </Field>
  );

  return (
    <form
      noValidate className="max-w-4xl space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        const intent = ((e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement).value as Intent;
        const data = new FormData(e.currentTarget);
        data.set("body", body);
        run(intent, () => saveAlert(alert?.id ?? null, intent, data));
      }}
    >
      <h1 className="text-3xl font-extrabold">{alert ? "Edit alert" : "New alert"}</h1>
      <Field label="Title" error={errors.title}>
        {(p) => <input {...p} name="title" defaultValue={alert?.title} className={inputStyle} onChange={(e) => !slugEdited && setSlug(slugify(e.target.value))} />}
      </Field>
      <Field label="Page address" hint={`/exam-alerts/${slug}. If you change it after publishing, the old address still works.`} error={errors.slug}>
        {(p) => <input {...p} name="slug" value={slug} className={inputStyle} onChange={(e) => { setSlug(e.target.value); setSlugEdited(true); }} />}
      </Field>
      <Field label="Summary" hint="One or two sentences. Google and WhatsApp show this under the title." error={errors.summary}>
        {(p) => <textarea {...p} name="summary" rows={2} defaultValue={alert?.summary} className={inputStyle} />}
      </Field>
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Type" error={errors.type}>
          {(p) => (
            <select {...p} name="type" defaultValue={alert?.type ?? "NOTIFICATION"} className={inputStyle}>
              {Object.entries(TYPE_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          )}
        </Field>
        <Field label="Category" hint="Such as SSC, Banking or Railways. Type a new name to add one." error={errors.category}>
          {(p) => (
            <>
              <input {...p} name="category" list="categories" defaultValue={alert?.category?.name} className={inputStyle} />
              <datalist id="categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
            </>
          )}
        </Field>
        {text("organisation", "Organisation")}
        {text("vacancies", "Vacancies")}
        {text("applyStart", "Apply from", { type: "date", value: day(alert?.applyStart) })}
        {text("applyEnd", "Last date to apply", { type: "date", value: day(alert?.applyEnd) })}
        {text("examDate", "Exam date", { type: "date", value: day(alert?.examDate) })}
        {text("eligibility", "Eligibility", { hint: "Short, such as Graduate, age 18 to 32" })}
      </div>
      <Field label="Details" error={errors.body}>
        {(p) => <MarkdownInput {...p} value={body} onChange={setBody} height={400} />}
      </Field>
      <div className="grid gap-6 sm:grid-cols-2">
        {text("notificationUrl", "Official notification link", { type: "url" })}
        {text("applyUrl", "Apply link", { type: "url" })}
        {text("officialSite", "Official website", { type: "url" })}
      </div>
      <details>
        <summary className="min-h-11 cursor-pointer font-semibold">Google search settings (optional)</summary>
        <div className="mt-3 space-y-6">
          {text("seoTitle", "Title for Google", { hint: "Leave empty to use the title above" })}
          {text("seoDescription", "Description for Google", { hint: "Leave empty to use the summary" })}
        </div>
      </details>
      <SaveBar live={alert?.status === "PUBLISHED"} pending={pending} message={message} failed={failed} href={`/exam-alerts/${alert?.slug}`} />
    </form>
  );
}
