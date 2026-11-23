import Link from "next/link";

export function NewProjectIntro() {
  return <>
    <h1 className="text-2xl font-medium">接入仓库</h1>
    <p className="mt-2 text-sm leading-7 text-[var(--mute)]">
      使用 SSH 地址接入，仓库需包含 <span className="font-mono">docker-compose.deploy.yaml</span>（
      <Link href="/sample" className="underline underline-offset-4 hover:text-[var(--ink)]">查看模板与规范</Link>
      ）。接入后可复制维护链接，交给项目开发者。
    </p>
  </>;
}
