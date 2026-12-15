"use client";

import { useEffect, useRef, useState } from "react";
import {
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  ExternalLinkIcon,
  FileCode2Icon,
  FileTextIcon,
  Link2Icon,
  SparklesIcon,
  TerminalIcon,
} from "lucide-react";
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
  initialOrigin,
  skillMarkdown,
  docMarkdown,
  snippets,
}: {
  initialOrigin: string;
  skillMarkdown: string;
  docMarkdown: string;
  snippets: ComposeSnippet[];
}) {
  const [tab, setTab] = useState<"skill" | "markdown" | "snippets">("skill");
  const [origin, setOrigin] = useState(initialOrigin);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.origin) {
      setOrigin(window.location.origin);
    }
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const skillUrl = origin ? `${origin}/skill.md` : "/skill.md";
  const aiPrompt = `请先阅读 ${skillUrl} ，严格按里面的 vv-deploy 规范为当前项目编写或检查 docker-compose.deploy.yml，并列出上线前需要在部署面板填写的环境变量。`;
  const installCmd = `mkdir -p .agents/skills/vv-deploy-compose && curl -fsSL ${skillUrl} -o .agents/skills/vv-deploy-compose/SKILL.md`;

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

  const handleDownload = (content: string, filename: string) => {
    const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const activeContent = tab === "markdown" ? docMarkdown : skillMarkdown;
  const activeFilename = tab === "markdown" ? "docker-compose.deploy.md" : "SKILL.md";
  const activeCopyId = tab === "markdown" ? "markdown" : "skill";
  const activeCopyLabel = tab === "markdown" ? "docker-compose.deploy.md" : "SKILL.md";

  return (
    <div className="mt-7 flex flex-col gap-6">
      <section className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] bg-[#f3f4f6] px-4 py-3">
          <div className="flex items-center gap-2">
            <SparklesIcon className="size-4 text-[var(--workspace-accent)]" aria-hidden="true" />
            <h2 className="text-sm font-medium text-[var(--ink)]">
              直接发给别人或 AI 助手（Skill 模式）
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="/skill.md"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--line)] bg-white px-2.5 py-1 text-xs font-medium text-[var(--ink)] transition-colors hover:bg-[#f9fafb]"
            >
              <ExternalLinkIcon className="size-3.5" aria-hidden="true" />
              打开原始 Skill
            </a>
            <Button
              type="button"
              size="sm"
              onClick={() => handleCopy("skill-url", skillUrl, "Skill 链接")}
            >
              {copiedId === "skill-url" ? (
                <CheckIcon data-icon="inline-start" />
              ) : (
                <Link2Icon data-icon="inline-start" />
              )}
              {copiedId === "skill-url" ? "已复制链接" : "复制 Skill 链接"}
            </Button>
          </div>
        </div>

        <div className="grid gap-4 bg-white p-4">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[var(--mute)]">
                1. Skill 直链（发给同事，或直接贴进 Cursor / Claude Code / Antigravity）
              </span>
              <button
                type="button"
                onClick={() => handleCopy("skill-url-inline", skillUrl, "Skill 链接")}
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink)] underline-offset-4 hover:underline"
              >
                {copiedId === "skill-url-inline" ? "已复制" : "复制"}
              </button>
            </div>
            <div className="overflow-x-auto rounded-md border border-[var(--line)] bg-[#f6f7f9] px-3 py-2 font-mono text-xs text-[var(--ink)]">
              {skillUrl}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[var(--mute)]">
                2. 一句话指令（发给 AI 助手，自动按规范改好配置）
              </span>
              <button
                type="button"
                onClick={() => handleCopy("ai-prompt", aiPrompt, "AI 指令")}
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink)] underline-offset-4 hover:underline"
              >
                {copiedId === "ai-prompt" ? "已复制" : "复制指令"}
              </button>
            </div>
            <div className="rounded-md border border-[var(--line)] bg-[#f6f7f9] px-3 py-2 text-xs leading-5 text-[var(--ink)]">
              {aiPrompt}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--mute)]">
                <TerminalIcon className="size-3.5" aria-hidden="true" />
                3. 安装为项目本地 Skill（在目标仓库根目录执行）
              </span>
              <button
                type="button"
                onClick={() => handleCopy("install-cmd", installCmd, "安装命令")}
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink)] underline-offset-4 hover:underline"
              >
                {copiedId === "install-cmd" ? "已复制" : "复制命令"}
              </button>
            </div>
            <pre className="overflow-x-auto rounded-md border border-[var(--line)] bg-[#f6f7f9] px-3 py-2 font-mono text-xs text-[var(--ink)]">
              {installCmd}
            </pre>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center rounded-lg border border-[var(--line)] bg-[#eceef2] p-1">
          <button
            type="button"
            onClick={() => setTab("skill")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all",
              tab === "skill"
                ? "bg-white text-[var(--ink)] shadow-xs ring-1 ring-black/10"
                : "text-[var(--mute)] hover:text-[var(--ink)]",
            )}
          >
            <SparklesIcon className="size-3.5" aria-hidden="true" />
            Agent Skill (SKILL.md)
          </button>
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
            部署规范 (.md)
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
            onClick={() => handleDownload(activeContent, activeFilename)}
          >
            <DownloadIcon data-icon="inline-start" />
            下载 {activeFilename}
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => handleCopy(activeCopyId, activeContent, activeCopyLabel)}
          >
            {copiedId === activeCopyId ? (
              <CheckIcon data-icon="inline-start" />
            ) : (
              <CopyIcon data-icon="inline-start" />
            )}
            {copiedId === activeCopyId
              ? `已复制 ${activeFilename}`
              : `复制完整 ${activeFilename}`}
          </Button>
        </div>
      </div>

      {tab !== "snippets" ? (
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-[var(--line)] bg-[#f3f4f6] px-4 py-2.5">
            <span className="font-mono text-xs font-medium text-[var(--ink)]">
              {tab === "skill" ? "/skill.md (vv-deploy-compose)" : "docs/docker-compose.deploy.md"}
            </span>
            <button
              type="button"
              onClick={() => handleCopy(activeCopyId, activeContent, activeCopyLabel)}
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--line)] bg-white px-2.5 py-1 text-xs font-medium text-[var(--ink)] transition-colors hover:bg-[#f9fafb]"
            >
              {copiedId === activeCopyId ? (
                <CheckIcon className="size-3.5 text-[var(--run)]" aria-hidden="true" />
              ) : (
                <CopyIcon className="size-3.5" aria-hidden="true" />
              )}
              {copiedId === activeCopyId ? "已复制" : "复制"}
            </button>
          </div>
          <pre className="overflow-x-auto bg-white p-5 font-mono text-[13px] leading-6 whitespace-pre-wrap break-words text-[var(--ink)]">
            {activeContent}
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
