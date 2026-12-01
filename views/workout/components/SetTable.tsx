"use client";

import { cx } from "class-variance-authority";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { type InputField, type PlayerState, type SetInput, setKey } from "@/lib/player/machine";
import { fieldsFor, isBodyweight } from "@/lib/player/summary";
import type { SetLog } from "@/lib/types/log";
import type { SessionItem } from "@/lib/types/session";

const LABEL: Record<InputField, string> = { weightKg: "Kg", reps: "Reps", seconds: "Sec", meters: "M" };

/** Weight comes from last time; reps, seconds and metres from the dose. */
export function prefill(item: SessionItem, setIndex: number, last: SetLog[]): SetInput {
	const { dose } = item;
	return {
		weightKg: (last[setIndex] ?? last.at(-1))?.weightKg,
		reps: dose.reps,
		seconds: dose.seconds || undefined,
		meters: dose.meters,
	};
}

const describeSet = (set: SetLog | SetInput | undefined) => {
	if (!set) return "—";
	if (set.reps !== undefined) return set.weightKg ? `${set.weightKg} × ${set.reps}` : `${set.reps} reps`;
	if (set.meters !== undefined) return `${set.meters} m`;
	return set.seconds !== undefined ? `${set.seconds} s` : "—";
};

interface SetTableProps {
	item: SessionItem;
	state: PlayerState;
	/** `null` when every set of this item is done. */
	current: number | null;
	last: SetLog[];
	onChange: (setIndex: number, field: InputField, value: number | undefined) => void;
	onComplete: () => void;
}

/** §H.2 set table: done rows show what was logged, the current row has Complete set, upcoming rows are dimmed. */
export function SetTable({ item, state, current, last, onChange, onComplete }: SetTableProps) {
	const fields = fieldsFor(item);
	const bodyweight = isBodyweight(item);
	const rows = Array.from({ length: item.dose.sets }, (_, s) => s);

	return (
		<table className="w-full border-collapse text-left">
			<caption className="sr-only">Sets for {item.name}</caption>
			<thead>
				<tr className="font-mono text-[11px] uppercase text-ink-400">
					<th scope="col" className="py-2 pr-3 font-normal">Set</th>
					<th scope="col" className="py-2 pr-3 font-normal">Last time</th>
					{fields.map((f) => (
						<th key={f} scope="col" className="py-2 pr-3 font-normal">
							{f === "weightKg" && bodyweight ? "+Kg" : LABEL[f]}
						</th>
					))}
					<th scope="col" className="py-2 font-normal">
						<span className="sr-only">Done</span>
					</th>
				</tr>
			</thead>
			<tbody>
				{rows.map((s) => {
					const key = setKey(item.id, s);
					const done = state.done[key];
					const isCurrent = s === current && state.status === "active";
					const logged = done ? state.sets.find((set) => set.itemId === item.id && set.setIndex === s) : undefined;
					const values = { ...prefill(item, s, last), ...state.inputs[key] };
					return (
						<tr key={key} className={cx("border-t border-ink-800", !done && !isCurrent && "opacity-55")}>
							<th scope="row" className="py-3 pr-3 font-mono text-[17px] font-normal">{s + 1}</th>
							<td className="py-3 pr-3 font-mono text-sm text-ink-400">{describeSet(last[s])}</td>
							{fields.map((f) => (
								<td key={f} className="py-3 pr-3">
									{logged ? (
										<span className="font-mono text-[17px]">{logged[f] ?? "—"}</span>
									) : (
										<label>
											<span className="sr-only">{`${LABEL[f]}, set ${s + 1}`}</span>
											<input
												type="number"
												inputMode="decimal"
												min={0}
												step={f === "weightKg" ? 0.5 : 1}
												defaultValue={values[f]}
												onChange={(e) => onChange(s, f, e.target.value === "" ? undefined : Number(e.target.value))}
												// Enter completes the set only from the field that has focus, not a page-wide key listener.
												onKeyDown={(e) => isCurrent && e.key === "Enter" && onComplete()}
												className="h-12 w-20 rounded-xl border border-ink-500 bg-ink-900 px-3 font-mono text-[17px]"
											/>
										</label>
									)}
								</td>
							))}
							<td className="py-3">
								{done ? (
									<span className="inline-flex size-9 items-center justify-center rounded-full bg-white text-ink-950">
										<Icon name="check" size={18} />
										<span className="sr-only">Done</span>
									</span>
								) : isCurrent ? (
									<Button tone="dark" size="sm" onClick={onComplete}>
										Complete set
									</Button>
								) : (
									<span aria-hidden="true" className="inline-block size-9 rounded-full border border-dashed border-ink-500" />
								)}
							</td>
						</tr>
					);
				})}
			</tbody>
		</table>
	);
}
