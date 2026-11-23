import { describe, expect, test } from "bun:test";
import { getProjectControlState } from "./project-controls";

describe("getProjectControlState", () => {
  test("idle project disables stop and enables deploy", () => {
    const state = getProjectControlState({
      status: "idle",
      containers: [],
      selectedBranch: "main",
      currentBranch: "main",
      deleteConfirm: "",
      slug: "demo",
    });
    expect(state.busy).toBe(false);
    expect(state.deployDisabled).toBe(false);
    expect(state.deployLabel).toBe("拉取并部署");
    expect(state.stopDisabled).toBe(true);
    expect(state.branchSaveDisabled).toBe(true);
    expect(state.envEditDisabled).toBe(false);
    expect(state.deleteDisabled).toBe(true);
  });

  test("building project disables deploy/env/branch/delete and enables cancel stop", () => {
    const state = getProjectControlState({
      status: "building",
      containers: [],
      selectedBranch: "dev",
      currentBranch: "main",
      deleteConfirm: "demo",
      slug: "demo",
    });
    expect(state.busy).toBe(true);
    expect(state.deployDisabled).toBe(true);
    expect(state.deployLabel).toBe("部署中…");
    expect(state.stopDisabled).toBe(false);
    expect(state.stopLabel).toBe("取消部署");
    expect(state.branchSelectDisabled).toBe(true);
    expect(state.branchSaveDisabled).toBe(true);
    expect(state.envEditDisabled).toBe(true);
    expect(state.deleteDisabled).toBe(true);
  });

  test("cloning project enables stop with 停止克隆", () => {
    const state = getProjectControlState({
      status: "cloning",
      containers: [],
    });
    expect(state.busy).toBe(true);
    expect(state.deployLabel).toBe("拉取中…");
    expect(state.stopDisabled).toBe(false);
    expect(state.stopLabel).toBe("停止克隆");
  });

  test("running project enables both deploy and stop", () => {
    const state = getProjectControlState({
      status: "running",
      containers: ["web"],
      selectedBranch: "dev",
      currentBranch: "main",
      deleteConfirm: "demo",
      slug: "demo",
    });
    expect(state.busy).toBe(false);
    expect(state.deployDisabled).toBe(false);
    expect(state.stopDisabled).toBe(false);
    expect(state.stopLabel).toBe("停止");
    expect(state.branchSaveDisabled).toBe(false);
    expect(state.deleteDisabled).toBe(false);
  });

  test("stopped or error project without containers disables stop", () => {
    for (const status of ["stopped", "error"]) {
      const state = getProjectControlState({ status, containers: [] });
      expect(state.stopDisabled).toBe(true);
      expect(state.deployDisabled).toBe(false);
    }
  });
});
