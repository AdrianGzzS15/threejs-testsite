"use client";

import { cx } from "class-variance-authority";
import { useEffect, useRef } from "react";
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

/** Touch screens skip the focus move: focusing an input there pops the keyboard over the rest timer. */
const coarsePointer = () => typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;

/**
 * §H.2 set table: done rows show what was logged, the current row has Complete set, upcoming rows are dimmed.
 * Under `sm` each row is a card (explicit roles keep the table semantics once `display` changes), and
 * Complete set moves to the player's sticky bottom bar.
 */
export function SetTable({ item, state, current, last, onChange, onComplete }: SetTableProps) {
	const fields = fieldsFor(item);
	const bodyweight = isBodyweight(item);
	const rows = Array.from({ length: item.dose.sets }, (_, s) => s);
	const tableRef = useRef<HTMLTableElement>(null);
	const seen = useRef<{ current: number | null; status: PlayerState["status"] } | null>(null);

	// §25: after a set completes, or a rest ends with focus lost (its panel unmounted), focus the next set's reps.
	useEffect(() => {
		const was = seen.current;
		seen.current = { current, status: state.status };
		const lost = document.activeElement === document.body || !document.activeElement;
		const trigger = was
			? was.current !== current || (was.status === "resting" && state.status === "active" && lost)
			: // A fresh table mid-session (the last set auto-advanced to this exercise) and nothing has focus.
				state.sets.length > 0 && lost;
		if (current === null || !trigger || coarsePointer()) return;
		const row = tableRef.current?.querySelector(`[data-set="${current}"]`);
		(row?.querySelector<HTMLInputElement>('input[data-field="reps"]') ?? row?.querySelector("input"))?.focus();
	}, [current, state.status, state.sets.length]);

	return (
		<table ref={tableRef} role="table" className="w-full border-collapse text-left max-sm:block">
			<caption className="sr-only">Sets for {item.name}</caption>
			<thead role="rowgroup" className="max-sm:sr-only">
				<tr role="row" className="font-mono text-[11px] uppercase text-ink-400">
					<th role="columnheader" scope="col" className="py-2 pr-3 font-normal">
						Set
					</th>
					<th role="columnheader" scope="col" className="py-2 pr-3 font-normal">
						Last time
					</th>
					{fields.map((f) => (
						<th role="columnheader" key={f} scope="col" className="py-2 pr-3 font-normal">
							{f === "weightKg" && bodyweight ? "+Kg" : LABEL[f]}
						</th>
					))}
					<th role="columnheader" scope="col" className="py-2 font-normal">
						<span className="sr-only">Done</span>
					</th>
				</tr>
			</thead>
			<tbody role="rowgroup" className="max-sm:flex max-sm:flex-col max-sm:gap-2">
				{rows.map((s) => {
					const key = setKey(item.id, s);
					const done = state.done[key];
					const isCurrent = s === current && state.status === "active";
					const logged = done ? state.sets.find((set) => set.itemId === item.id && set.setIndex === s) : undefined;
					const values = { ...prefill(item, s, last), ...state.inputs[key] };
					return (
						<tr
							key={key}
							role="row"
							data-set={s}
							className={cx(
								"border-t border-ink-800",
								// Phone card: "Set N" and the done mark on top, the inputs below, last time underneath.
								"max-sm:grid max-sm:grid-cols-2 max-sm:items-center max-sm:gap-x-3 max-sm:gap-y-3 max-sm:rounded-2xl max-sm:border max-sm:p-4",
								isCurrent && "max-sm:border-ink-500",
								!done && !isCurrent && "opacity-55",
							)}
						>
							<th role="rowheader" scope="row" className="py-3 pr-3 font-mono text-[17px] font-normal max-sm:col-start-1 max-sm:row-start-1 max-sm:p-0">
								<span className="sm:hidden">Set </span>
								{s + 1}
							</th>
							<td role="cell" className={cx("py-3 pr-3 font-mono text-sm text-ink-400 max-sm:col-span-2 max-sm:row-start-3 max-sm:p-0", !last[s] && "max-sm:hidden")}>
								<span className="sm:hidden">Last time: </span>
								{describeSet(last[s])}
							</td>
							{fields.map((f) => (
								<td role="cell" key={f} className={cx("py-3 pr-3 max-sm:min-w-0 max-sm:p-0", fields.length === 1 && "max-sm:col-span-2")}>
									{logged ? (
										<span className="font-mono text-[17px]">
											<span className="font-mono text-[11px] uppercase text-ink-400 sm:hidden">{LABEL[f]} </span>
											{logged[f] ?? "—"}
										</span>
									) : (
										<div className="flex flex-col gap-1">
											{/* Phone-only caption; the column header does this job on wider screens. */}
											<span aria-hidden="true" className="font-mono text-[11px] uppercase text-ink-400 sm:hidden">
												{f === "weightKg" && bodyweight ? "+Kg" : LABEL[f]}
											</span>
											<label>
												<span className="sr-only">{`${LABEL[f]}, set ${s + 1}`}</span>
												<input
													type="number"
													inputMode="decimal"
													min={0}
													step={f === "weightKg" ? 0.5 : 1}
													data-field={f}
													defaultValue={values[f]}
													onChange={(e) => onChange(s, f, e.target.value === "" ? undefined : Number(e.target.value))}
													// Enter completes the set only from the field that has focus, not a page-wide key listener.
													onKeyDown={(e) => isCurrent && e.key === "Enter" && onComplete()}
													className="h-12 w-20 rounded-xl border border-ink-500 bg-ink-900 px-3 font-mono text-[17px] max-sm:w-full"
												/>
											</label>
										</div>
									)}
								</td>
							))}
							<td role="cell" className="py-3 max-sm:col-start-2 max-sm:row-start-1 max-sm:justify-self-end max-sm:p-0">
								{done ? (
									// §L: the circle pops 0.6→1 and the tick draws itself (stroke-dashoffset 24→0).
									<span className="check-pop inline-flex size-9 items-center justify-center rounded-full bg-white text-ink-950">
										<Icon name="check" size={18} className="check-draw" />
										<span className="sr-only">Done</span>
									</span>
								) : isCurrent ? (
									<Button tone="dark" size="sm" onClick={onComplete} className="max-sm:hidden">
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
