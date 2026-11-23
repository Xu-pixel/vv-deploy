"use client";

import { useState } from "react";
import { deleteProjectAction } from "@/app/actions/projects";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { useProjectProgress } from "@/components/project-progress";
import { Input } from "@/components/ui/input";
import { getProjectControlState } from "@/lib/project-controls";

export function DeleteProjectForm({ id, slug }: { id: string; slug: string }) {
  const snap = useProjectProgress();
  const [confirm, setConfirm] = useState("");
  const controls = getProjectControlState({
    status: snap.status,
    containers: snap.containers,
    deleteConfirm: confirm,
    slug,
  });

  return (
    <ActionForm action={deleteProjectAction} className="mt-3 flex gap-3">
      <input type="hidden" name="id" value={id} />
      <Input
        name="confirm"
        value={confirm}
        onChange={(e) => setConfirm(e.target.value)}
        placeholder={slug}
        disabled={controls.busy}
        required
      />
      <SubmitButton variant="destructive" disabled={controls.deleteDisabled}>
        删除
      </SubmitButton>
    </ActionForm>
  );
}
