"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { PlayIcon, SquareIcon } from "lucide-react";
import { deployProjectAction, stopProjectAction } from "@/app/actions/projects";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { CopyLink } from "@/components/copy-link";
import { isLiveBusy, useProjectProgress } from "@/components/project-progress";
import { getProjectControlState } from "@/lib/project-controls";

export function ProjectActions({ id, href }: { id: string; href: string }) {
  const router = useRouter();
  const snap = useProjectProgress();
  const prevStatus = useRef(snap.status);

  useEffect(() => {
    const was = prevStatus.current;
    prevStatus.current = snap.status;
    if (isLiveBusy(was) && !isLiveBusy(snap.status)) {
      router.refresh();
    }
  }, [snap.status, router]);

  const controls = getProjectControlState({
    status: snap.status,
    containers: snap.containers,
  });

  return (
    <div className="flex shrink-0 flex-wrap items-center gap-2">
      <ActionForm action={deployProjectAction}>
        <input type="hidden" name="id" value={id} />
        <SubmitButton disabled={controls.deployDisabled}>
          <PlayIcon data-icon="inline-start" />
          {controls.deployLabel}
        </SubmitButton>
      </ActionForm>
      <ActionForm action={stopProjectAction}>
        <input type="hidden" name="id" value={id} />
        <SubmitButton
          variant="outline"
          disabled={controls.stopDisabled}
          title={controls.stopTitle}
          aria-label={controls.stopTitle}
        >
          <SquareIcon data-icon="inline-start" />
          {controls.stopLabel}
        </SubmitButton>
      </ActionForm>
      <CopyLink path={href} label="复制维护链接" icon />
    </div>
  );
}
