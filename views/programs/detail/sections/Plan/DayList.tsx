"use client";

import { startTransition, useOptimistic } from "react";
import { useRouter } from "next/navigation";
import { cx } from "class-variance-authority";
import type { DayPlan } from "@/lib/data/programDetails";

interface DayListProps {
	week: number;
	days: DayPlan[];
	day: number;
}

/** Day toggles; the value lives in ?day= and the server renders the session panel. */
export function DayList({ week, days, day }: DayListProps) {
	const router = useRouter();
	const [selectedDay, setSelectedDay] = useOptimistic(day);

	function selectDay(next: number) {
		const params = new URLSearchParams(window.location.search);

		params.set("day", String(next));
		startTransition(() => {
			setSelectedDay(next);
			router.replace(`${window.location.pathname}?${params}`, {
				scroll: false,
			});
		});
	}

	return (
		<ol
			aria-label={`Sessions in week ${week}`}
			className="flex flex-[1_1_360px] flex-col gap-2"
		>
			{days.map((item, index) => {
				const selected = index === selectedDay;
				return (
					<li key={item.day}>
						<button
							type="button"
							aria-pressed={selected}
							onClick={() => selectDay(index)}
							className={cx(
								"flex h-16 w-full items-center gap-3 rounded-2xl border px-5 text-left",
								selected
									? "border-ink-950 bg-ink-950 text-white"
									: "border-ink-200 bg-white text-ink-950 hover:border-ink-950",
							)}
						>
							<span
								className={cx(
									"w-11 shrink-0 font-mono text-xs",
									selected ? "text-ink-300" : "text-ink-500",
								)}
							>
								{item.day}
							</span>
							<span className="flex-1">{item.session}</span>
							<span
								className={cx(
									"font-mono text-xs",
									selected ? "text-ink-300" : "text-ink-500",
								)}
							>
								{item.duration}
							</span>
						</button>
					</li>
				);
			})}
		</ol>
	);
}
