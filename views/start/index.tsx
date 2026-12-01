"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cx } from "class-variance-authority";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { useEnroll } from "@/hooks/useEnroll";
import { useExitTransition } from "@/hooks/useExitTransition";
import { useProfile } from "@/hooks/useProfile";
import type { Option } from "@/lib/data/explore";
import { type DaysPerWeek, type Experience, type MainGoal, daysOptions, experienceOptions, goalOptions } from "@/lib/data/programs";
import { matchProgram } from "@/lib/programs/match";
import type { Step } from "@/lib/profile/step";
import type { EquipmentAnswer, OnboardingAnswers } from "@/lib/types/profile";
import { ProgramCard } from "@/views/programs/components/ProgramCard";

const equipmentOptions: Option<EquipmentAnswer>[] = [
	{ value: "gym", label: "Full gym" },
	{ value: "dumbbells", label: "Dumbbells" },
	{ value: "kettlebell", label: "Kettlebell" },
	{ value: "none", label: "No equipment" },
];

const GOAL_WHY: Record<MainGoal, string> = { stronger: "get stronger", run: "run further", move: "move better" };
const EXPERIENCE_WHY: Record<Experience, string> = {
	"just-starting": "are just starting out",
	"6-24-months": "have trained for 6–24 months",
	"2-plus-years": "have trained for 2+ years",
};

interface Draft {
	goal?: MainGoal;
	days?: DaysPerWeek;
	experience?: Experience;
	equipment: EquipmentAnswer[];
}

const stepValid = (d: Draft, step: Step) =>
	step === 1 ? !!d.goal : step === 2 ? !!d.days && !!d.experience : step === 3 ? d.equipment.length > 0 : true;

const complete = (d: Draft): OnboardingAnswers | null =>
	d.goal && d.days && d.experience && d.equipment.length > 0
		? { goal: d.goal, days: d.days, experience: d.experience, equipment: d.equipment }
		: null;

/** A large radio or checkbox card (§J). The native input stays in the tab order, just visually hidden. */
function OptionCard({ type, name, label, checked, onChange }: { type: "radio" | "checkbox"; name: string; label: string; checked: boolean; onChange: () => void }) {
	return (
		<label
			className={cx(
				"flex h-16 cursor-pointer items-center justify-between gap-3 rounded-2xl px-5 text-[17px] has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-[var(--focus)]",
				checked ? "border-2 border-ink-950 font-semibold" : "border border-ink-300 hover:border-ink-950",
			)}
		>
			<input type={type} name={name} checked={checked} onChange={onChange} className="sr-only" />
			{label}
			{checked && <Icon name="check" size={20} />}
		</label>
	);
}

function Choices<T extends string>({ legend, name, options, value, onPick }: { legend: string; name: string; options: Option<T>[]; value?: T; onPick: (v: T) => void }) {
	return (
		<fieldset className="flex flex-col gap-4">
			<legend className="mb-4 text-xl font-medium">{legend}</legend>
			<div className="grid gap-3 sm:grid-cols-3">
				{options.map((o) => (
					<OptionCard key={o.value} type="radio" name={name} label={o.label} checked={value === o.value} onChange={() => onPick(o.value)} />
				))}
			</div>
		</fieldset>
	);
}

/** §J. The step lives in `?step=`; answers live in state, which survives the step change because the page stays mounted. */
export default function StartView({ step }: { step: Step }) {
	const router = useRouter();
	const { profile, ready, dispatch } = useProfile();
	const { enroll } = useEnroll();
	const [draft, setDraft] = useState<Draft>({ equipment: [] });
	const headingRef = useRef<HTMLHeadingElement>(null);
	const firstRender = useRef(true);

	// After a reload the answers are gone, so a deep link to step 3 shows the first unanswered step instead.
	// The result also works from the answers saved in the profile.
	const answers = complete(draft) ?? profile.onboarding ?? null;
	const shown: Step = step === 4 && answers ? 4 : (([1, 2, 3] as const).find((s) => s < step && !stepValid(draft, s)) ?? step);

	// §L: forward steps slide out left and in from the right; Back mirrors it.
	const [dir, setDir] = useState<{ from: Step; sign: 1 | -1 }>({ from: shown, sign: 1 });
	if (dir.from !== shown) setDir({ from: shown, sign: shown > dir.from ? 1 : -1 });
	const transition = useExitTransition(shown);
	const visible = transition.shown;
	const motion = {
		className: transition.exiting ? "step-out" : "step-in",
		style: { "--step-dir": dir.sign } as React.CSSProperties,
		onAnimationEnd: transition.onAnimationEnd,
		inert: transition.exiting || undefined,
	};

	// Focus follows the step that is on screen, once it has slid in.
	useEffect(() => {
		if (firstRender.current) {
			firstRender.current = false;
			return;
		}
		headingRef.current?.focus();
	}, [visible]);

	const go = (to: Step) => router.push(`/start?step=${to}`, { scroll: false });
	const update = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));

	function onSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (!stepValid(draft, shown)) return;
		if (shown === 3) {
			const done = complete(draft);
			if (done) dispatch({ type: "COMPLETE_ONBOARDING", answers: done });
		}
		go((shown + 1) as Step);
	}

	// Wait for the saved profile before deciding whether a reloaded result page has answers.
	if (step === 4 && !ready) return <div className="min-h-[70vh]" aria-busy="true" />;

	if (visible === 4 && answers) {
		const program = matchProgram(answers);
		return (
			<section
				key={visible}
				aria-labelledby="start-title"
				{...motion}
				className={cx(motion.className, "mx-auto flex w-full max-w-[720px] flex-col gap-8 px-4 pb-24 pt-20 sm:px-8")}
			>
				<p className="eyebrow text-ink-500">Your match</p>
				<h1 id="start-title" ref={headingRef} tabIndex={-1} className="font-display text-[clamp(40px,6vw,72px)] font-extrabold leading-[0.95] tracking-[-0.045em] focus:outline-none">
					We recommend {program.name}
				</h1>
				<p className="text-lg leading-[1.55] text-ink-500">
					Why this program: you want to {GOAL_WHY[answers.goal]}, can train {answers.days} days a week and {EXPERIENCE_WHY[answers.experience]}.
				</p>
				<div className="max-w-[420px]">
					<ProgramCard program={program} />
				</div>
				<div className="flex flex-wrap gap-3">
					<Button size="lg" onClick={() => enroll(program.slug)} disabled={!ready}>
						Enroll and start week 1
					</Button>
					<ButtonLink href="/programs" intent="secondary" size="lg">
						Browse all programs
					</ButtonLink>
				</div>
			</section>
		);
	}

	const titles: Record<Step, string> = { 1: "Your goal", 2: "Your schedule", 3: "Your equipment", 4: "Your match" };

	return (
		<section aria-labelledby="start-title" className="mx-auto flex w-full max-w-[720px] flex-col gap-4 overflow-x-clip px-4 pb-24 pt-20 sm:px-8">
			<p className="eyebrow text-ink-500">
				Step {Math.min(shown, 3)} of 3
			</p>
			<ol aria-hidden="true" className="grid grid-cols-3 gap-2">
				{[1, 2, 3].map((s) => (
					<li key={s} className={cx("h-1 rounded-full", s <= shown ? "bg-ink-950" : "bg-ink-150")} />
				))}
			</ol>

			{/* Heading and fields slide together; the progress bar above stays put. */}
			<div key={visible} {...motion} className={cx(motion.className, "flex flex-col gap-10")}>
				<h1 id="start-title" ref={headingRef} tabIndex={-1} className="font-display text-[clamp(40px,6vw,72px)] font-extrabold leading-[0.95] tracking-[-0.045em] focus:outline-none">
					{titles[visible]}
				</h1>

				<form onSubmit={onSubmit} className="flex flex-col gap-10">
					{visible === 1 && <Choices legend="What's your main goal?" name="goal" options={goalOptions} value={draft.goal} onPick={(goal) => update({ goal })} />}
					{visible === 2 && (
						<>
							<Choices
								legend="How many days a week can you train?"
								name="days"
								options={daysOptions}
								value={draft.days ? (String(draft.days) as `${DaysPerWeek}`) : undefined}
								onPick={(days) => update({ days: Number(days) as DaysPerWeek })}
							/>
							<Choices
								legend="How long have you been training consistently?"
								name="experience"
								options={experienceOptions}
								value={draft.experience}
								onPick={(experience) => update({ experience })}
							/>
						</>
					)}
					{visible === 3 && (
						<fieldset className="flex flex-col gap-4">
							<legend className="mb-4 text-xl font-medium">
								What equipment do you have? <span className="text-ink-500">Pick at least one.</span>
							</legend>
							<div className="grid gap-3 sm:grid-cols-2">
								{equipmentOptions.map((o) => {
									const on = draft.equipment.includes(o.value);
									return (
										<OptionCard
											key={o.value}
											type="checkbox"
											name="equipment"
											label={o.label}
											checked={on}
											onChange={() => update({ equipment: on ? draft.equipment.filter((e) => e !== o.value) : [...draft.equipment, o.value] })}
										/>
									);
								})}
							</div>
						</fieldset>
					)}

					<div className="flex items-center justify-between gap-4">
						{visible > 1 ? (
							<Button intent="ghost" onClick={() => go((visible - 1) as Step)}>
								Back
							</Button>
						) : (
							<span />
						)}
						<Button type="submit" size="lg" disabled={!stepValid(draft, visible) || (visible === 3 && !ready)}>
							Continue
						</Button>
					</div>
				</form>
			</div>
		</section>
	);
}
