"use client";

import { startTransition, useOptimistic, useRef } from "react";
import { useRouter } from "next/navigation";
import { cx } from "class-variance-authority";
import { phaseSwatch, type Phase } from "@/lib/data/programDetails";

interface WeekSelectorProps {
	label: string;
	volume: number[];
	phases: Phase[];
	week: number;
}

/** Week toggles; the value lives in ?week= and the server renders the rest. */
export function WeekSelector({
	label,
	volume,
	phases,
	week,
}: WeekSelectorProps) {
	const router = useRouter();
	const groupRef = useRef<HTMLDivElement>(null);
	const [selectedWeek, setSelectedWeek] = useOptimistic(week);

	function selectWeek(next: number) {
		const params = new URLSearchParams(window.location.search);
		params.set("week", String(next));
		params.delete("day"); // A new week starts on its first day.

		startTransition(() => {
			setSelectedWeek(next);
			router.replace(`${window.location.pathname}?${params}`, {
				scroll: false,
			});
		});
	}

	function onKeyDown(
		event: React.KeyboardEvent<HTMLButtonElement>,
		current: number,
	) {
		const last = volume.length;
		let next: number;
		switch (event.key) {
			case "ArrowRight":
				next = current === last ? 1 : current + 1;
				break;
			case "ArrowLeft":
				next = current === 1 ? last : current - 1;
				break;
			default:
				return;
		}
		event.preventDefault();
        selectWeek(next);
        groupRef.current?.querySelectorAll("button")[next - 1]?.focus();
	}

	return (
		<div className="overflow-x-auto">
			{/* Padding keeps the selected ring and focus outline from being clipped by the scroll box. */}
			<div
				ref={groupRef}
				role="group"
				aria-label={label}
				className="grid min-w-[740px] grid-cols-12 gap-1 p-2"
			>
				{volume.map((value, index) => {
					const n = index + 1;
					const selected = n === selectedWeek;
					return (
						<button
							key={n}
							type="button"
							aria-pressed={selected}
							aria-label={`Week ${n}, ${phases[index]}`}
							onClick={() => selectWeek(n)}
							onKeyDown={(event) => onKeyDown(event, n)}
							className={cx(
								"flex min-h-[120px] flex-col justify-between gap-2 rounded-xl border-2 px-2 py-3 font-mono text-xs",
								selected
									? "border-ink-950 bg-white text-ink-950 shadow-[0_0_0_3px_#fff,0_0_0_5px_#0A0A0A]"
									: "border-transparent bg-ink-50 text-ink-600 hover:outline hover:outline-ink-950",
							)}
						>
							W{n}
							<span
								aria-hidden
								className={cx(
									"block w-full rounded-[4px]",
									phaseSwatch[phases[index]],
								)}
								style={{ height: Math.round(value * 0.8) }}
							/>
						</button>
					);
				})}
			</div>
		</div>
	);
}
