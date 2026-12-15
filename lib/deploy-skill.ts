import { readFileSync } from "node:fs";
import { join } from "node:path";

export function readDeployDoc(): string {
  const docPath = join(process.cwd(), "docs", "docker-compose.deploy.md");
  return readFileSync(docPath, "utf8");
}

export function buildDeploySkillMarkdown(docMarkdown = readDeployDoc()): string {
  const body = docMarkdown.trim();
  return [
    "---",
    "name: vv-deploy-compose",
    "description: 为 vv-deploy 平台编写、检查或改造项目的 docker-compose.deploy.yml 与环境变量配置（代码必须托管在组内 Gitee，统一域名 xxx.app.shennong.cc、HTTPS/Let's Encrypt、dokploy-network）。",
    "---",
    "",
    "# vv-deploy 项目部署配置 Skill",
    "",
    "当用户要求把项目部署到 **vv-deploy**，或要求编写/检查 `docker-compose.deploy.yml` / `.yaml` 时，请严格按以下流程执行：",
    "",
    "## 执行步骤",
    "",
    "1. **确认仓库托管在组内 Gitee（必须）**：检查 `git remote -v`，确认代码仓库已托管在**组内 Gitee** 上。如果当前在 GitHub、个人账号或仅在本地，必须先提醒用户将仓库迁移/推送到组内 Gitee（其他平台无法直接通过面板拉取部署）。",
    "2. **检查仓库现状**：查看仓库根目录是否已有 `Dockerfile`、`docker-compose.deploy.yml`（或 `.yaml`）及 `.env.example` / `.env.local`，确认服务组成（单 Web 服务，或 Web + 数据库 + 后台进程）以及容器内实际监听端口。",
    "3. **确定子域名与路由名**：对外服务域名必须遵循 `xxx.app.shennong.cc` 格式（如 `myapp.app.shennong.cc`）；若用户未指定子域名，先根据项目名给出建议并向用户确认。Traefik 路由名（`traefik.http.routers.<name>`）在同台服务器上必须全局唯一。",
    "4. **编写或改造 `docker-compose.deploy.yml`**：",
    "   - 对外服务加入外部网络 `dokploy-network`，声明 `expose` 端口（不要写 `ports:` 映射宿主机端口）。",
    "   - 必须同时配置 HTTPS（`entrypoints=websecure`、`tls=true`、`tls.certresolver=letsencrypt`）以及 HTTP 到 HTTPS 重定向。",
    "   - 数据库、Worker 等不对外的服务显式声明 `traefik.enable=false`，只加入 `default` 网络。",
    "5. **梳理环境变量**：切勿把密钥或密码硬编码进 YAML 或提交到 Git。明确列出用户上线前需要在 `vv-deploy` 面板环境变量区填写的键名与示例值。",
    "6. **上线前自检与交付**：逐项核对文末的「上线前核对」清单，确认无误后提醒用户将代码推送到**组内 Gitee**。若是首次部署，需把组内 Gitee 的 SSH 地址发给管理员接入面板获取 `/app/<id>` 维护链接；已有维护链接则直接到面板填入 `.env` 并点击 **「拉取并部署」**。",
    "",
    "---",
    "",
    body,
    "",
  ].join("\n");
}
