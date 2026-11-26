"use client";

import { Button, ButtonLink } from "@/components/ui/Button";
import { useToast } from "@/hooks/useToast";
import { useWorkouts } from "@/hooks/useWorkouts";
import { DRAFT_ID, estimateMinutes } from "@/lib/workouts/reducer";

export function DraftFooter() {
	const { workouts, dispatch, saveDraft } = useWorkouts();
	const showToast = useToast();
	const { draft } = workouts;
	const count = draft.items.length;
	const editing = draft.id !== DRAFT_ID;

	function onSave() {
		saveDraft();
		showToast({ message: editing ? "Changes saved" : "Saved to your workouts" });
	}

	return (
		<div className="flex flex-wrap items-center justify-between gap-4 border-t border-ink-150 pt-6">
			<p className="font-mono text-sm text-ink-500">
				≈ {estimateMinutes(draft)} min · {count} {count === 1 ? "exercise" : "exercises"}
			</p>
			<div className="flex flex-wrap items-center gap-3">
				<ButtonLink href="/workout?draft=1" size="sm">
					Start now
				</ButtonLink>
				<Button intent="secondary" size="sm" onClick={onSave}>
					{editing ? "Save changes" : "Save workout"}
				</Button>
				<Button intent="ghost" size="sm" onClick={() => dispatch({type: "CLEAR_DRAFT"})} className="underline underline-offset-4">
                    Clear
                </Button>
			</div>
		</div>
	);
}
