"use client";

import { useEffect, useRef, useState } from "react";
import { CheckIcon, CopyIcon, DownloadIcon, FileCode2Icon, FileTextIcon } from "lucide-react";
import { copyText } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

export interface ComposeSnippet {
  title: string;
  description: string;
  code: string;
}

export function SampleComposeView({
  markdown,
  snippets,
}: {
  markdown: string;
  snippets: ComposeSnippet[];
}) {
  const [tab, setTab] = useState<"markdown" | "snippets">("markdown");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const handleCopy = async (id: string, text: string, label: string) => {
    try {
      await copyText(text);
    } catch {
      toast.add({ type: "error", title: "复制失败", description: "请检查浏览器剪贴板权限" });
      return;
    }
    setCopiedId(id);
    toast.add({ type: "success", title: `已复制 ${label}` });
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopiedId(null), 1500);
  };

  const handleDownload = () => {
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "docker-compose.deploy.md";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const isMarkdownCopied = copiedId === "markdown";

  return (
    <div className="mt-7 flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center rounded-lg border border-[var(--line)] bg-[#eceef2] p-1">
          <button
            type="button"
            onClick={() => setTab("markdown")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all",
              tab === "markdown"
                ? "bg-white text-[var(--ink)] shadow-xs ring-1 ring-black/10"
                : "text-[var(--mute)] hover:text-[var(--ink)]",
            )}
          >
            <FileTextIcon className="size-3.5" aria-hidden="true" />
            完整 Markdown
          </button>
          {snippets.length > 0 && (
            <button
              type="button"
              onClick={() => setTab("snippets")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all",
                tab === "snippets"
                  ? "bg-white text-[var(--ink)] shadow-xs ring-1 ring-black/10"
                  : "text-[var(--mute)] hover:text-[var(--ink)]",
              )}
            >
              <FileCode2Icon className="size-3.5" aria-hidden="true" />
              YAML 模板 ({snippets.length})
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="border-[var(--line)] bg-white hover:bg-[#f3f4f6]"
            onClick={handleDownload}
          >
            <DownloadIcon data-icon="inline-start" />
            下载 .md
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => handleCopy("markdown", markdown, "docker-compose.deploy.md")}
          >
            {isMarkdownCopied ? (
              <CheckIcon data-icon="inline-start" />
            ) : (
              <CopyIcon data-icon="inline-start" />
            )}
            {isMarkdownCopied ? "已复制 Markdown" : "复制完整 Markdown"}
          </Button>
        </div>
      </div>

      {tab === "markdown" ? (
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-[var(--line)] bg-[#f3f4f6] px-4 py-2.5">
            <span className="font-mono text-xs font-medium text-[var(--ink)]">
              docs/docker-compose.deploy.md
            </span>
            <button
              type="button"
              onClick={() => handleCopy("markdown", markdown, "docker-compose.deploy.md")}
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--line)] bg-white px-2.5 py-1 text-xs font-medium text-[var(--ink)] transition-colors hover:bg-[#f9fafb]"
            >
              {isMarkdownCopied ? (
                <CheckIcon className="size-3.5 text-[var(--run)]" aria-hidden="true" />
              ) : (
                <CopyIcon className="size-3.5" aria-hidden="true" />
              )}
              {isMarkdownCopied ? "已复制" : "复制"}
            </button>
          </div>
          <pre className="overflow-x-auto bg-white p-5 font-mono text-[13px] leading-6 whitespace-pre-wrap break-words text-[var(--ink)]">
            {markdown}
          </pre>
        </section>
      ) : (
        <div className="flex flex-col gap-5">
          {snippets.map((snippet, index) => {
            const id = `snippet-${index}`;
            const copied = copiedId === id;
            return (
              <section key={snippet.title} className="card overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] bg-[#f3f4f6] px-4 py-3">
                  <div>
                    <h2 className="text-sm font-medium text-[var(--ink)]">{snippet.title}</h2>
                    {snippet.description && (
                      <p className="mt-0.5 text-xs text-[var(--mute)]">
                        {snippet.description}
                      </p>
                    )}
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="border-[var(--line)] bg-white hover:bg-[#f9fafb]"
                    onClick={() => handleCopy(id, snippet.code, snippet.title)}
                  >
                    {copied ? (
                      <CheckIcon data-icon="inline-start" className="text-[var(--run)]" />
                    ) : (
                      <CopyIcon data-icon="inline-start" />
                    )}
                    {copied ? "已复制 YAML" : "复制 YAML"}
                  </Button>
                </div>
                <pre className="overflow-x-auto bg-white p-5 font-mono text-[13px] leading-6 text-[var(--ink)]">
                  {snippet.code}
                </pre>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
