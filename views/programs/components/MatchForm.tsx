"use client";

import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import {
	daysOptions,
	defaultMatchAnswers,
	experienceOptions,
	matchCopy,
	goalOptions,
} from "@/lib/data/programs";
import { type Program } from "@/lib/data/programs";
import { matchProgram, parseMatchAnswers } from "@/lib/programs/match";
import { ProgramCard } from "./ProgramCard";
import { useState, useRef } from "react";

/** Three-question matcher. Inputs are uncontrolled; answers are read from FormData on submit. */
export function MatchForm() {
	const [result, setResult] = useState<Program | null>(null);
	const formRef = useRef<HTMLFormElement>(null);

	function onSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setResult(
			matchProgram(parseMatchAnswers(new FormData(event.currentTarget))),
		);
	}

	function startOver() {
		const form = formRef.current;
		if (!form) return;
		form.reset();
		setResult(null);
		form
			.querySelector<HTMLInputElement>('input[name="experience"]:checked')
			?.focus();
	}

	return (
		<div className="flex flex-[999_1_560px] flex-col gap-8">
			<form
				onSubmit={onSubmit}
				className="flex flex-col gap-8 rounded-lg bg-white p-6 sm:p-10"
				ref={formRef}
			>
				<fieldset className="flex flex-col gap-4">
					<legend className="mb-4 text-lg font-medium">
						{matchCopy.experienceLegend}
					</legend>
					<div className="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-3">
						{experienceOptions.map((option) => (
							<label
								key={option.value}
								className="flex h-[52px] cursor-pointer items-center gap-3 rounded-[14px] border border-ink-300 px-4 has-checked:border-ink-950 has-checked:font-medium has-checked:shadow-[inset_0_0_0_1px_var(--color-ink-950)] has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-[var(--focus)]"
							>
								<input
									type="radio"
									name="experience"
									value={option.value}
									defaultChecked={
										option.value === defaultMatchAnswers.experience
									}
									className="size-[18px] accent-ink-950 focus-visible:outline-none"
								/>
								{option.label}
							</label>
						))}
					</div>
				</fieldset>


				<fieldset className="flex flex-col gap-4">
					<div className="grid gap-4 sm:grid-cols-2">
						<Select
							id="match-days"
							name="days"
							label={matchCopy.daysLabel}
							options={daysOptions}
							fieldSize="lg"
							defaultValue={String(defaultMatchAnswers.days)}
							labelClassName="font-medium"
						/>
						<Select
							id="match-goal"
							name="goal"
							label={matchCopy.goalLabel}
							options={goalOptions}
							fieldSize="lg"
							defaultValue={defaultMatchAnswers.goal}
							labelClassName="font-medium"
						/>
					</div>
				</fieldset>

				<Button type="submit" size="form" className="self-start">
					{matchCopy.submit}
				</Button>
			</form>
			<div aria-live="polite">
				{result && (
					<div className="flex max-w-[420px] flex-col gap-5">
						<p className="eyebrow text-ink-500">{matchCopy.resultHeading}</p>
						<ProgramCard program={result} />
						<Button intent="ghost" onClick={startOver} className="self-start">
							{matchCopy.reset}
						</Button>
					</div>
				)}
			</div>
		</div>
	);
}
