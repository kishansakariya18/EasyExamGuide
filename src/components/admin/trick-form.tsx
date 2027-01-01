"use client";
import { useState } from "react";
import { saveTrick } from "@/app/admin/tricks/actions";
import { type Intent, slugify, type TrickForm } from "@/lib/admin-input";
import { Field, inputStyle, SaveBar } from "./fields";
import { MarkdownInput } from "./markdown-input";
import { useSave } from "./use-save";

type Step = TrickForm["steps"][number] & { key: number };
type Question = TrickForm["questions"][number] & { key: number };

let lastKey = 0;
const withKey = <T extends object>(item: T) => ({ ...item, key: ++lastKey });
const addButton = "min-h-12 cursor-pointer rounded-lg border border-pen px-5 font-semibold text-pen";
const removeButton = "min-h-11 cursor-pointer font-semibold text-alert underline underline-offset-4";

export function TrickEditor({ id, status, initial, done }: { id: string | null; status: string; initial: TrickForm; done?: string }) {
  const { pending, errors, message, failed, run } = useSave("/admin/tricks", id, done);
  const [form, setForm] = useState(initial);
  const [steps, setSteps] = useState<Step[]>(() => initial.steps.map(withKey));
  const [questions, setQuestions] = useState<Question[]>(() => initial.questions.map(withKey));
  const [slugEdited, setSlugEdited] = useState(!!id);

  const set = (patch: Partial<TrickForm>) => setForm((f) => ({ ...f, ...patch }));
  const editStep = (key: number, patch: Partial<Step>) => setSteps((all) => all.map((s) => (s.key === key ? { ...s, ...patch } : s)));
  const editQuestion = (key: number, patch: Partial<Question>) => setQuestions((all) => all.map((q) => (q.key === key ? { ...q, ...patch } : q)));

  const text = (name: "summary" | "topic" | "videoUrl" | "seoTitle" | "seoDescription", label: string, hint?: string) => (
    <Field label={label} hint={hint} error={errors[name]}>
      {(p) => <input {...p} value={form[name]} onChange={(e) => set({ [name]: e.target.value })} className={inputStyle} />}
    </Field>
  );

  return (
    <form
      noValidate className="max-w-4xl space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        const intent = ((e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement).value as Intent;
        const payload: TrickForm = {
          ...form,
          steps: steps.map(({ title, body }) => ({ title, body })),
          questions: questions.map(({ prompt, options, answerIndex, explanation }) => ({ prompt, options, answerIndex, explanation })),
        };
        run(intent, () => saveTrick(id, intent, payload));
      }}
    >
      <h1 className="text-3xl font-extrabold">{id ? "Edit trick" : "New trick"}</h1>
      <Field label="Title" error={errors.title}>
        {(p) => <input {...p} value={form.title} className={inputStyle} onChange={(e) => set({ title: e.target.value, ...(slugEdited ? {} : { slug: slugify(e.target.value) }) })} />}
      </Field>
      <Field label="Page address" hint={`/tricks/${form.slug}. If you change it after publishing, the old address still works.`} error={errors.slug}>
        {(p) => <input {...p} value={form.slug} className={inputStyle} onChange={(e) => { set({ slug: e.target.value }); setSlugEdited(true); }} />}
      </Field>
      {text("summary", "Summary", "One or two sentences. Google and WhatsApp show this under the title.")}
      <div className="grid gap-6 sm:grid-cols-3">
        <Field label="Subject">
          {(p) => (
            <select {...p} value={form.subject} onChange={(e) => set({ subject: e.target.value as TrickForm["subject"] })} className={inputStyle}>
              <option value="MATH">Math</option><option value="REASONING">Reasoning</option>
            </select>
          )}
        </Field>
        {text("topic", "Topic", "Such as Percentage")}
        <Field label="Difficulty">
          {(p) => (
            <select {...p} value={form.difficulty} onChange={(e) => set({ difficulty: e.target.value as TrickForm["difficulty"] })} className={inputStyle}>
              <option value="EASY">Easy</option><option value="MEDIUM">Medium</option><option value="HARD">Hard</option>
            </select>
          )}
        </Field>
      </div>

      <section aria-labelledby="steps" className="space-y-6">
        <div>
          <h2 id="steps" className="text-2xl font-bold">Steps</h2>
          <p className="text-muted">Put math between dollar signs, such as $65^2 = 4225$.</p>
          {errors.steps && <p className="font-semibold text-alert">{errors.steps}</p>}
        </div>
        {steps.map((s, i) => (
          <fieldset key={s.key} className="space-y-4 rounded-lg border border-line p-4">
            <legend className="px-1 font-bold">Step {i + 1}</legend>
            {errors[`steps.${i}`] && <p className="font-semibold text-alert">{errors[`steps.${i}`]}</p>}
            <Field label="Heading">{(p) => <input {...p} value={s.title} onChange={(e) => editStep(s.key, { title: e.target.value })} className={inputStyle} />}</Field>
            <Field label="Explanation">{(p) => <MarkdownInput {...p} value={s.body} onChange={(body) => editStep(s.key, { body })} />}</Field>
            <button type="button" className={removeButton} onClick={() => setSteps((all) => all.filter((x) => x.key !== s.key))}>Remove step {i + 1}</button>
          </fieldset>
        ))}
        <button type="button" className={addButton} onClick={() => setSteps((all) => [...all, withKey({ title: "", body: "" })])}>Add step</button>
      </section>

      <section aria-labelledby="questions" className="space-y-6">
        <h2 id="questions" className="text-2xl font-bold">Practice questions</h2>
        {questions.map((q, i) => (
          <fieldset key={q.key} className="space-y-4 rounded-lg border border-line p-4">
            <legend className="px-1 font-bold">Question {i + 1}</legend>
            {errors[`questions.${i}`] && <p className="font-semibold text-alert">{errors[`questions.${i}`]}</p>}
            <Field label="Question">{(p) => <input {...p} value={q.prompt} onChange={(e) => editQuestion(q.key, { prompt: e.target.value })} className={inputStyle} />}</Field>
            <fieldset>
              <legend className="mb-1 font-semibold">Options (select the correct one)</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {q.options.map((option, n) => (
                  <div key={n} className="flex items-center gap-3">
                    <input type="radio" name={`answer-${q.key}`} checked={q.answerIndex === n} onChange={() => editQuestion(q.key, { answerIndex: n })} aria-label={`Option ${"ABCD"[n]} is correct`} className="size-6 shrink-0 accent-correct" />
                    <input value={option} aria-label={`Option ${"ABCD"[n]}`} onChange={(e) => editQuestion(q.key, { options: q.options.map((o, x) => (x === n ? e.target.value : o)) })} className={inputStyle} />
                  </div>
                ))}
              </div>
            </fieldset>
            <Field label="Why this is the answer">{(p) => <input {...p} value={q.explanation} onChange={(e) => editQuestion(q.key, { explanation: e.target.value })} className={inputStyle} />}</Field>
            <button type="button" className={removeButton} onClick={() => setQuestions((all) => all.filter((x) => x.key !== q.key))}>Remove question {i + 1}</button>
          </fieldset>
        ))}
        <button type="button" className={addButton} onClick={() => setQuestions((all) => [...all, withKey({ prompt: "", options: ["", "", "", ""], answerIndex: 0, explanation: "" })])}>Add question</button>
      </section>

      {text("videoUrl", "Instagram or Facebook reel link (optional)")}
      <details>
        <summary className="min-h-11 cursor-pointer font-semibold">Google search settings (optional)</summary>
        <div className="mt-3 space-y-6">
          {text("seoTitle", "Title for Google", "Leave empty to use the title above")}
          {text("seoDescription", "Description for Google", "Leave empty to use the summary")}
        </div>
      </details>
      <SaveBar live={status === "PUBLISHED"} pending={pending} message={message} failed={failed} href={`/tricks/${initial.slug}`} />
    </form>
  );
}
