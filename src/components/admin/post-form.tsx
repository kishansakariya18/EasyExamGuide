"use client";
import { useState } from "react";
import { savePost } from "@/app/admin/posts/actions";
import type { Category, Post } from "@/generated/prisma/client";
import { type Intent, slugify } from "@/lib/admin-input";
import { Field, inputStyle, SaveBar } from "./fields";
import { MarkdownInput } from "./markdown-input";
import { useSave } from "./use-save";

export function PostForm({ post, categories, done }: { post: (Post & { category: Category | null }) | null; categories: string[]; done?: string }) {
  const { pending, errors, message, failed, run } = useSave("/admin/posts", post?.id ?? null, done);
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(!!post);
  const [body, setBody] = useState(post?.body ?? "");

  return (
    <form
      noValidate className="max-w-4xl space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        const intent = ((e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement).value as Intent;
        const data = new FormData(e.currentTarget);
        data.set("body", body);
        run(intent, () => savePost(post?.id ?? null, intent, data));
      }}
    >
      <h1 className="text-3xl font-extrabold">{post ? "Edit article" : "New article"}</h1>
      <Field label="Title" error={errors.title}>
        {(p) => <input {...p} name="title" defaultValue={post?.title} className={inputStyle} onChange={(e) => !slugEdited && setSlug(slugify(e.target.value))} />}
      </Field>
      <Field label="Page address" hint={`/blog/${slug}. If you change it after publishing, the old address still works.`} error={errors.slug}>
        {(p) => <input {...p} name="slug" value={slug} className={inputStyle} onChange={(e) => { setSlug(e.target.value); setSlugEdited(true); }} />}
      </Field>
      <Field label="Summary" hint="One or two sentences. Google and WhatsApp show this under the title." error={errors.excerpt}>
        {(p) => <textarea {...p} name="excerpt" rows={2} defaultValue={post?.excerpt} className={inputStyle} />}
      </Field>
      <Field label="Category" hint="Such as SSC, Banking or Railways. Type a new name to add one." error={errors.category}>
        {(p) => (
          <>
            <input {...p} name="category" list="categories" defaultValue={post?.category?.name} className={inputStyle} />
            <datalist id="categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
          </>
        )}
      </Field>
      <Field label="Article" error={errors.body}>
        {(p) => <MarkdownInput {...p} value={body} onChange={setBody} height={560} />}
      </Field>
      <details>
        <summary className="min-h-11 cursor-pointer font-semibold">Google search settings (optional)</summary>
        <div className="mt-3 space-y-6">
          <Field label="Title for Google" hint="Leave empty to use the title above" error={errors.seoTitle}>
            {(p) => <input {...p} name="seoTitle" defaultValue={post?.seoTitle ?? ""} className={inputStyle} />}
          </Field>
          <Field label="Description for Google" hint="Leave empty to use the summary" error={errors.seoDescription}>
            {(p) => <input {...p} name="seoDescription" defaultValue={post?.seoDescription ?? ""} className={inputStyle} />}
          </Field>
        </div>
      </details>
      <SaveBar live={post?.status === "PUBLISHED"} pending={pending} message={message} failed={failed} href={`/blog/${post?.slug}`} />
    </form>
  );
}
