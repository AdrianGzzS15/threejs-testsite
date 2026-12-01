"use client";

import { Button } from "@/components/ui/Button";
import { formatClock } from "@/lib/player/display";

const R = 66;
const CIRCUMFERENCE = 414.7; // 2π × 66
const RPE = [6, 7, 8, 9, 10];

interface RestTimerProps {
	/** Epoch ms when rest ends. */
	endsAt: number;
	/** Seconds of rest in total, including any +15 s. */
	total: number;
	now: number;
	/** "set 2 · 4 × 5", shown as "Rest. Next: …". */
	next: string;
	rpe: number | undefined;
	onRpe: (value: number) => void;
	onSkip: () => void;
	onAdd15: () => void;
}

/** §H.3. The countdown is `endsAt - now`, so it stays right after the tab sleeps. */
export function RestTimer({ endsAt, total, now, next, rpe, onRpe, onSkip, onAdd15 }: RestTimerProps) {
	// Clamped to the total: `now` can be up to one tick old when a rest starts.
	const remainingMs = Math.min(total * 1000, Math.max(0, endsAt - now));
	const fraction = total > 0 ? remainingMs / (total * 1000) : 0;

	return (
		<section aria-label="Rest" data-theme="light" className="flex flex-wrap items-center gap-7 rounded-3xl bg-white p-7 text-ink-950">
			<div className="relative size-[148px] shrink-0">
				<svg aria-hidden="true" width="148" height="148" viewBox="0 0 148 148" className="-rotate-90">
					<circle cx="74" cy="74" r={R} fill="none" strokeWidth="8" className="stroke-ink-150" />
					<circle
						cx="74"
						cy="74"
						r={R}
						fill="none"
						strokeWidth="8"
						strokeLinecap="round"
						strokeDasharray={CIRCUMFERENCE}
						strokeDashoffset={CIRCUMFERENCE * (1 - fraction)}
						className="stroke-ink-950"
					/>
				</svg>
				{/* Round up so "0:00" only shows when the rest is really over. */}
				<p role="timer" aria-live="off" className="absolute inset-0 flex items-center justify-center font-display text-[40px] font-extrabold">
					{formatClock(Math.ceil(remainingMs / 1000) * 1000)}
				</p>
			</div>

			<div className="flex flex-[1_1_240px] flex-col gap-5">
				<p className="text-lg font-semibold">Rest. Next: {next}</p>
				<fieldset className="flex flex-col gap-3">
					<legend className="mb-3 text-sm text-ink-500">How hard was that set? (RPE)</legend>
					<div className="flex gap-2">
						{RPE.map((value) => (
							<button
								key={value}
								type="button"
								aria-pressed={rpe === value}
								onClick={() => onRpe(value)}
								className="size-11 rounded-xl border border-ink-300 font-mono aria-pressed:border-ink-950 aria-pressed:bg-ink-950 aria-pressed:text-white"
							>
								{value}
							</button>
						))}
					</div>
				</fieldset>
				<div className="flex flex-wrap gap-3">
					<Button intent="secondary" tone="light" size="sm" onClick={onAdd15}>
						+15 s
					</Button>
					<Button tone="light" size="sm" onClick={onSkip}>
						Skip rest
					</Button>
				</div>
			</div>
		</section>
	);
}
