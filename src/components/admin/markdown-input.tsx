"use client";
import "@uiw/react-md-editor/markdown-editor.css";
import "katex/dist/katex.min.css";
import dynamic from "next/dynamic";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";

const MDEditor = dynamic(() => import("@uiw/react-md-editor"), {
  ssr: false,
  loading: () => <div className="grid h-60 place-items-center rounded-lg border border-line text-muted">Loading editor…</div>,
});

/** Toolbar and live preview. $x^2$ previews as real math, as on the public page. */
export function MarkdownInput({ id, value, onChange, height = 240, ...aria }: {
  id: string; value: string; onChange: (v: string) => void; height?: number;
  "aria-describedby"?: string; "aria-invalid"?: boolean;
}) {
  return (
    <div data-color-mode="light">
      <MDEditor
        value={value} onChange={(v) => onChange(v ?? "")} height={height}
        textareaProps={{ id, ...aria }}
        previewOptions={{ skipHtml: true, remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex] }}
      />
    </div>
  );
}
