import { headers } from "next/headers";
import Link from "next/link";
import { AdminBar } from "@/components/admin-bar";
import { Brand } from "@/components/brand";
import { SampleComposeView, type ComposeSnippet } from "@/components/sample-compose-view";
import { isAdmin } from "@/lib/auth";
import { buildDeploySkillMarkdown, readDeployDoc } from "@/lib/deploy-skill";

export const dynamic = "force-dynamic";

function extractComposeSnippets(markdown: string): ComposeSnippet[] {
  const sections = markdown.split(/^## /m).slice(1);
  const snippets: ComposeSnippet[] = [];

  for (const section of sections) {
    const firstNewline = section.indexOf("\n");
    if (firstNewline === -1) continue;
    const title = section.slice(0, firstNewline).trim();
    const body = section.slice(firstNewline + 1);
    const match = body.match(/```yaml\r?\n([\s\S]*?)```/);
    if (!match) continue;
    const code = match[1].trim();
    if (!code.includes("services:")) continue;

    const beforeBlock = body.slice(0, match.index).trim();
    const description = beforeBlock
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith("#"))
      .join(" ");

    snippets.push({ title, description, code });
  }

  return snippets;
}

async function resolveOrigin(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host")?.split(",")[0]?.trim() || h.get("host")?.trim();
  const proto = h.get("x-forwarded-proto")?.split(",")[0]?.trim() || "http";
  return host ? `${proto}://${host}` : "";
}

export default async function SampleComposePage() {
  const [admin, origin] = await Promise.all([isAdmin(), resolveOrigin()]);
  const docMarkdown = readDeployDoc();
  const skillMarkdown = buildDeploySkillMarkdown(docMarkdown);
  const snippets = extractComposeSnippets(docMarkdown);

  return (
    <div className="flex flex-1 flex-col">
      {admin ? (
        <AdminBar />
      ) : (
        <header className="fixed top-0 inset-x-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[var(--line)] bg-white px-7">
          <div className="flex items-center gap-6">
            <Link href="/" className="brand" aria-label="vvDeploy 首页">
              <Brand />
            </Link>
            <span className="header-caption">部署规范与 Agent Skill</span>
          </div>
          <nav className="flex items-center gap-4" aria-label="快捷操作">
            <Link
              href="/login"
              className="rounded-md border border-[var(--line)] bg-white px-3 py-1.5 text-xs font-medium text-[var(--ink)] transition-colors hover:bg-[#f3f4f6]"
            >
              管理员登录
            </Link>
          </nav>
        </header>
      )}

      <main
        className={
          admin
            ? "mx-auto w-full max-w-4xl px-6 pb-20 md:px-10"
            : "mx-auto w-full max-w-4xl px-6 pt-24 pb-20 md:px-10"
        }
      >
        <div className={admin ? "mt-2" : "mt-4"}>
          <h1 className="text-2xl font-medium tracking-tight text-[var(--ink)]">
            Compose 部署规范与 Agent Skill
          </h1>
          <p className="mt-2 text-sm leading-7 text-[var(--mute)]">
            直接把 <span className="font-mono text-[var(--ink)]">/skill.md</span> 链接发给项目开发者或 AI 编程助手，代码仓库需先放到<span className="font-medium text-[var(--ink)]">组内 Gitee</span>，即可按{" "}
            <span className="font-mono text-[var(--ink)]">xxx.app.shennong.cc</span> 规范自动编写并核对{" "}
            <span className="font-mono text-[var(--ink)]">docker-compose.deploy.yml</span>。
          </p>
        </div>

        <SampleComposeView
          initialOrigin={origin}
          skillMarkdown={skillMarkdown}
          docMarkdown={docMarkdown}
          snippets={snippets}
        />
      </main>
    </div>
  );
}
