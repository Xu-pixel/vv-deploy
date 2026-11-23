"use server";

import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAdmin, requireAdmin } from "@/lib/auth";
import { getCredential } from "@/lib/db/credentials";
import {
  deleteProjectRow,
  getProject,
  getProjectByGitUrl,
  getProjectBySlug,
  insertProject,
  setProjectStatus,
  syncReposFromDisk,
  updateProject,
} from "@/lib/db/projects";
import { beginJob, cancelJob, isBusy, jobAlive, observedRuntime, runClone, runDeploy, runStop } from "@/lib/deploy";
import { composeDestroy } from "@/lib/docker";
import { setProgressLine } from "@/lib/progress";
import { listRemoteBranches, parseBranch } from "@/lib/git";
import { newProjectId } from "@/lib/id";
import { activeEnvPath, parseDotenv, stringifyEnvJson, writeProjectEnvFile } from "@/lib/env";
import { basename } from "node:path";
import { existsSync, rmSync } from "node:fs";
import { removeProjectDeployLogs } from "@/lib/deploy-log";
import { repoDir, repoExists } from "@/lib/paths";
import { parseGitUrl, slugifyRepo } from "@/lib/slug";

async function requireProjectAccess(id: string) {
  const project = getProject(id);
  if (!project) throw new Error("项目不存在");
  return project;
}

function uniqueSlug(base: string): string {
  let slug = base;
  let i = 2;
  while (getProjectBySlug(slug) || repoExists(slug)) {
    slug = `${base}-${i}`;
    i += 1;
  }
  return slug;
}

export async function createProjectAction(
  formData: FormData,
): Promise<{ error?: string }> {
  await requireAdmin();
  syncReposFromDisk();
  const git_url = String(formData.get("git_url") ?? "").trim();
  const credential_id = String(formData.get("credential_id") ?? "").trim();
  const cred = getCredential(credential_id);
  if (!git_url) return { error: "请填写 SSH 仓库地址" };
  if (!credential_id || !cred) {
    return { error: "请选择 Git 凭证" };
  }
  const branchRaw = String(formData.get("branch") ?? "").trim();
  let branch = branchRaw ? parseBranch(branchRaw) : null;
  if (branchRaw && !branch) return { error: "分支名不合法" };
  if (!branch) {
    try {
      const remote = await listRemoteBranches({
        url: git_url,
        privateKeyPath: cred.private_key_path,
      });
      branch = remote.defaultBranch ?? remote.branches[0] ?? "main";
    } catch (err) {
      return { error: err instanceof Error ? err.message : "检索远程分支失败" };
    }
  }
  const parsed = parseGitUrl(git_url);
  if (!parsed) return { error: "无法解析仓库地址，请使用 SSH URL" };
  const existing = getProjectByGitUrl(git_url, branch);
  if (existing) {
    if (isBusy(existing.status)) return { error: "该仓库正在拉取或部署" };
    after(() => runClone(existing.id));
    redirect(`/app/${existing.id}`);
  }
  const slugHint = slugifyRepo(parsed.repo);
  const bySlug = getProjectBySlug(slugHint);
  if (bySlug && repoExists(slugHint)) {
    if (isBusy(bySlug.status)) return { error: "该仓库正在拉取或部署" };
    after(() => runClone(bySlug.id));
    redirect(`/app/${bySlug.id}`);
  }
  const id = newProjectId();
  const slug = uniqueSlug(slugHint);
  insertProject({
    id,
    name: parsed.repo,
    slug,
    git_url,
    branch,
    credential_id,
    status: "cloning",
    last_commit_sha: null,
    last_commit_message: null,
    last_commit_author: null,
    last_commit_at: null,
    expose_service: null,
    expose_port: null,
    domain_suffix: null,
    env_vars: "{}",
    last_deployed_at: null,
    last_error: null,
  });
  after(() => runClone(id));
  redirect(`/app/${id}`);
}

export async function deployProjectAction(
  formData: FormData,
): Promise<{ error?: string; ok?: string }> {
  const id = String(formData.get("id") ?? "");
  const project = await requireProjectAccess(id);
  if (isBusy(project.status) || jobAlive(id)) return { error: "正在拉取或部署" };
  const controller = beginJob(id);
  if (!controller) return { error: "正在拉取或部署" };
  setProjectStatus(id, "building", { last_error: null });
  setProgressLine(id, "开始部署…", 2);
  after(() => runDeploy(id, controller));
  return { ok: "开始部署" };
}

export async function stopProjectAction(
  formData: FormData,
): Promise<{ error?: string; ok?: string }> {
  const id = String(formData.get("id") ?? "");
  const project = await requireProjectAccess(id);
  try {
    if (isBusy(project.status) || jobAlive(id)) {
      cancelJob(id);
      revalidatePath(`/app/${id}`);
      revalidatePath("/");
      return {
        ok: project.status === "cloning" ? "已停止克隆" : "已取消部署",
      };
    }
    const live = await observedRuntime(project);
    if (live.status !== "running" && live.containers.length === 0) {
      return { error: "当前没有运行中的服务或部署任务" };
    }
    await runStop(id);
    revalidatePath(`/app/${id}`);
    revalidatePath("/");
    return { ok: "已停止" };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "停止失败" };
  }
}

export async function peekRemoteBranchesAction(
  gitUrl: string,
  credentialId: string,
): Promise<{ branches: string[]; defaultBranch: string | null; error?: string }> {
  await requireAdmin();
  const cred = getCredential(credentialId);
  if (!cred) return { branches: [], defaultBranch: null, error: "请选择 Git 凭证" };
  const url = gitUrl.trim();
  if (!url) return { branches: [], defaultBranch: null, error: "请填写 SSH 仓库地址" };
  try {
    return await listRemoteBranches({
      url,
      privateKeyPath: cred.private_key_path,
    });
  } catch (err) {
    return {
      branches: [],
      defaultBranch: null,
      error: err instanceof Error ? err.message : "检索远程分支失败",
    };
  }
}

export async function saveProjectSettingsAction(
  formData: FormData,
): Promise<{ error?: string; ok?: string }> {
  const id = String(formData.get("id") ?? "");
  const project = await requireProjectAccess(id);
  if (isBusy(project.status)) return { error: "正在拉取或部署，稍后再改设置" };
  const branch = parseBranch(String(formData.get("branch") ?? project.branch));
  if (!branch) return { error: "分支名不合法" };
  updateProject(id, { branch });
  revalidatePath(`/app/${id}`);
  revalidatePath("/");
  return { ok: `已切换分支为 ${branch}` };
}

export async function saveProjectEnvAction(
  formData: FormData,
): Promise<{ error?: string; ok?: string }> {
  const id = String(formData.get("id") ?? "");
  const project = await requireProjectAccess(id);
  if (isBusy(project.status)) return { error: "正在拉取或部署，稍后再改环境变量" };
  const parsed = parseDotenv(String(formData.get("env_text") ?? ""));
  if ("error" in parsed) return parsed;
  writeProjectEnvFile(project.slug, parsed.ok);
  updateProject(id, { env_vars: stringifyEnvJson(parsed.ok) });
  revalidatePath(`/app/${id}`);
  return { ok: `已写入 ${basename(activeEnvPath(project.slug))}，重新部署后生效` };
}

export async function deleteProjectAction(
  formData: FormData,
): Promise<{ error?: string }> {
  const id = String(formData.get("id") ?? "");
  const confirm = String(formData.get("confirm") ?? "").trim();
  const project = await requireProjectAccess(id);
  if (confirm !== project.slug) {
    return { error: "确认名与仓库名不一致" };
  }
  const admin = await isAdmin();
  cancelJob(id);
  try {
    await composeDestroy(project.slug);
  } catch (err) {
    return { error: err instanceof Error ? err.message : "删除容器和数据卷失败" };
  }
  const dest = repoDir(project.slug);
  try {
    rmSync(dest, { recursive: true, force: true });
  } catch (err) {
    return {
      error: err instanceof Error ? `仓库目录没有删掉：${err.message}` : "仓库目录没有删掉",
    };
  }
  if (existsSync(dest)) {
    return { error: "仓库目录还在，项目没有从列表移除" };
  }
  deleteProjectRow(id);
  removeProjectDeployLogs(id);
  revalidatePath("/");
  if (admin) redirect("/");
  redirect("/login");
}
