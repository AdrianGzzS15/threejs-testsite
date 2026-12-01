"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { useProfile } from "@/hooks/useProfile";
import { useToast } from "@/hooks/useToast";
import { type CheckInErrors, type CheckInField, validateCheckIn } from "@/lib/profile/reducer";
import { dayKey } from "@/lib/progress/dates";

const FIELDS: { name: CheckInField; label: string; unit: string }[] = [
	{ name: "bodyweightKg", label: "Bodyweight", unit: "kg" },
	{ name: "sleepHours", label: "Average sleep", unit: "hours" },
];

const shortDate = (key: string) =>
	new Date(`${key}T00:00`).toLocaleDateString("en", { weekday: "short", month: "short", day: "numeric" });

/** §17. Validation lives in the profile reducer; this only shows its errors. */
export function CheckInForm() {
	const { profile, dispatch } = useProfile();
	const showToast = useToast();
	const [errors, setErrors] = useState<CheckInErrors>({});

	function onSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const form = event.currentTarget;
		const data = new FormData(form);
		const result = validateCheckIn(
			{ bodyweightKg: String(data.get("bodyweightKg") ?? ""), sleepHours: String(data.get("sleepHours") ?? "") },
			dayKey(Date.now()),
		);
		setErrors(result.errors);
		if (!result.checkIn) {
			const first = FIELDS.find((f) => result.errors[f.name]);
			form.querySelector<HTMLInputElement>(`[name="${first?.name}"]`)?.focus();
			return;
		}
		dispatch({ type: "ADD_CHECKIN", checkIn: result.checkIn });
		form.reset();
		showToast({ message: "Check-in saved" });
	}

	const recent = profile.checkIns.slice(-4).reverse();

	return (
		<section aria-labelledby="checkin-title" className="flex flex-col gap-6 rounded-[28px] bg-ink-50 p-6 sm:p-8">
			<div className="flex flex-col gap-1">
				<h2 id="checkin-title" className="font-display text-[28px] font-bold tracking-[-0.025em]">
					Weekly check-in
				</h2>
				<p className="text-[15px] text-ink-500">Two numbers, once a week.</p>
			</div>

			<form noValidate onSubmit={onSubmit} className="flex flex-col gap-5">
				{FIELDS.map((field) => {
					const id = `checkin-${field.name}`;
					const error = errors[field.name];
					return (
						<div key={field.name} className="flex flex-col gap-2">
							<label htmlFor={id} className="font-medium">
								{field.label} <span className="text-ink-500">({field.unit})</span>
							</label>
							<input
								id={id}
								name={field.name}
								inputMode="decimal"
								autoComplete="off"
								aria-invalid={error ? true : undefined}
								aria-describedby={error ? `${id}-error` : undefined}
								className="h-12 rounded-sm border border-ink-300 bg-white px-4 font-mono text-[15px] hover:border-ink-950 aria-invalid:border-2 aria-invalid:border-ink-950"
							/>
							{error && (
								<p id={`${id}-error`} className="flex items-center gap-2 text-sm font-medium text-ink-950">
									<Icon name="alert" size={16} />
									{error}
								</p>
							)}
						</div>
					);
				})}
				<Button type="submit" size="form" className="self-start">
					Save check-in
				</Button>
			</form>

			{recent.length > 0 && (
				<div className="flex flex-col gap-2">
					<h3 className="eyebrow text-ink-500">Recent</h3>
					<ul className="flex flex-col">
						{recent.map((c) => (
							<li key={c.date} className="flex justify-between gap-4 border-t border-ink-200 py-3 text-[15px]">
								<span>{shortDate(c.date)}</span>
								<span className="font-mono text-ink-600">
									{c.bodyweightKg} kg · {c.sleepHours} h
								</span>
							</li>
						))}
					</ul>
				</div>
			)}
		</section>
	);
}
