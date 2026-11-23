export type ProjectControlInput = {
  status: string;
  containers: string[];
  pending?: boolean;
  selectedBranch?: string;
  currentBranch?: string;
  deleteConfirm?: string;
  slug?: string;
};

export function isLiveBusyStatus(status: string): boolean {
  return status === "cloning" || status === "building";
}

export function getProjectControlState(input: ProjectControlInput) {
  const {
    status,
    containers,
    pending = false,
    selectedBranch,
    currentBranch,
    deleteConfirm = "",
    slug = "",
  } = input;

  const busy = isLiveBusyStatus(status);
  const running = status === "running" || containers.length > 0;
  const canStop = busy || running;

  const deployLabel =
    status === "cloning"
      ? "拉取中…"
      : status === "building"
        ? "部署中…"
        : "拉取并部署";

  const stopLabel =
    status === "cloning"
      ? "停止克隆"
      : status === "building"
        ? "取消部署"
        : "停止";

  const stopTitle =
    status === "cloning"
      ? "停止克隆"
      : status === "building"
        ? "取消部署"
        : running
          ? "停止服务"
          : "当前没有运行中的服务或部署任务";

  return {
    busy,
    running,
    canStop,
    deployDisabled: busy || pending,
    deployLabel,
    stopDisabled: !canStop || pending,
    stopLabel,
    stopTitle,
    branchSelectDisabled: busy || pending,
    branchSaveDisabled:
      busy ||
      pending ||
      (selectedBranch !== undefined &&
        currentBranch !== undefined &&
        selectedBranch === currentBranch),
    envEditDisabled: busy || pending,
    deleteDisabled: busy || pending || deleteConfirm.trim() !== slug,
  };
}
