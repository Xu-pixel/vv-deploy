import { TaskSteps } from "./interior/task-steps";
function Bar({ className = "" }: { className?: string }) { return <div className={`rounded bg-muted ${className}`} />; }
export function PageLoading() {
  return <div className="flex flex-1 flex-col" aria-busy="true" aria-label="正在加载项目详情">
    <div className="project-intro bg-background">
      <header className="project-header flex items-center justify-between gap-6 px-6 md:px-10"><span className="text-sm text-muted-foreground">项目详情</span><Bar className="h-3 w-16" /></header>
      <section className="project-overview mx-auto w-full px-6 pb-4 md:px-10">
        <div className="card overflow-hidden rounded-lg">
          <div className="p-5">
            <div className="repo-heading"><div className="flex h-10 items-center gap-3"><Bar className="size-10" /><Bar className="h-6 w-48" /></div><div className="flex h-8 gap-2"><Bar className="h-8 w-28" /><Bar className="size-8" /><Bar className="size-8" /></div></div>
            <div className="mt-3 flex h-5 items-center"><Bar className="h-3 w-52" /></div>
            <div className="mt-1 flex h-4 items-center"><Bar className="h-3 w-64 max-w-full" /></div>
            <div className="mt-4 flex h-[22px] items-center gap-2"><Bar className="h-5 w-14" /><Bar className="h-3 w-16" /><Bar className="h-3 w-40" /></div>
            <div className="mt-2 flex h-4 items-center"><Bar className="h-3 w-32" /></div>
            <div className="mt-6 h-16"><p className="mb-1 text-xs text-muted-foreground">分支</p><Bar className="h-8 w-full" /></div>
          </div>
          <section className="deployment-steps"><div className="mb-3 flex items-center justify-between"><h2 className="text-xs font-medium">部署步骤</h2><Bar className="h-3 w-12" /></div><TaskSteps steps={[{id:"sync",label:"同步仓库"},{id:"config",label:"准备环境配置"},{id:"compose",label:"构建镜像并启动服务"}]} current={-1} label="等待部署状态" /><div className="mt-3 flex h-4 items-center"><Bar className="h-3 w-64 max-w-full" /></div></section>
        </div>
      </section>
    </div>
    <main className="project-details mx-auto w-full flex-1 px-6 pt-4 pb-10 md:px-10">
      <div className="project-column"><section><h2 className="text-sm">部署记录</h2><div className="mt-3 overflow-hidden rounded-lg border border-border">{Array.from({length:5},(_,i)=><div key={i} className="flex h-10 items-center justify-between border-b border-border px-4 last:border-0"><Bar className="h-3 w-32" /><Bar className="h-3 w-16" /></div>)}</div></section></div>
      <div className="project-column"><section><h2 className="text-sm">环境变量</h2><p className="mt-1 font-mono text-xs text-muted-foreground">.env</p><div className="mt-3 h-60 rounded-lg border border-border p-3"><Bar className="mb-3 h-3 w-3/4" /><Bar className="h-3 w-1/2" /></div></section><section><h2 className="text-sm">容器日志</h2><Bar className="mt-3 h-32 w-full" /></section></div>
    </main>
  </div>;
}
