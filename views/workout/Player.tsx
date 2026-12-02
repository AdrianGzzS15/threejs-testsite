"use client";

import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { useExitTransition } from "@/hooks/useExitTransition";
import { usePlayer } from "@/hooks/usePlayer";
import { useProfile } from "@/hooks/useProfile";
import { formatClock, formatTarget, upNext } from "@/lib/player/display";
import { elapsed, itemsOf, progress, setKey } from "@/lib/player/machine";
import { backHref } from "@/lib/sessions/params";
import type { Session } from "@/lib/types/session";
import { AbandonedScreen } from "./components/AbandonedScreen";
import { CompletionSummary } from "./components/CompletionSummary";
import { DemoPanel } from "./components/DemoPanel";
import { ReadyScreen } from "./components/ReadyScreen";
import { RestTimer } from "./components/RestTimer";
import { SessionBar } from "./components/SessionBar";
import { SetTable } from "./components/SetTable";
import { UpNext } from "./components/UpNext";

export function Player({ session: initialSession }: { session: Session }) {
	const {
		state,
		session,
		now,
		item,
		set,
		last,
		resting,
		restSec,
		announcement,
		resumable,
		summary,
		run,
		completeSet,
		start,
		resume,
		startOver,
		savePartial,
		saveNotes,
	} = usePlayer(initialSession);
	const { profile } = useProfile();

	// §L: the outgoing exercise stays on screen for its 120 ms fade; a new set or a rest keeps the same id, so nothing replays.
	const exercise = useExitTransition(item, (i) => i?.id);
	// The rest panel keeps rendering while it collapses.
	const restPanel = useExitTransition(resting && state.restEndsAt !== undefined);

	if (state.status === "ready") {
		return <ReadyScreen session={session} resumable={resumable} onStart={start} onResume={resume} onStartOver={startOver} />;
	}

	if (summary) {
		return <CompletionSummary log={summary.log} name={profile.name} records={summary.records} onNotes={saveNotes} />;
	}

	if (state.status === "abandoned") {
		return (
			<AbandonedScreen sets={state.sets.length} href={backHref(session.source)} onSave={savePartial} onDiscard={() => {}} />
		);
	}

	const p = progress(state);
	const items = itemsOf(session);

	const itemSets = item ? state.sets.filter((s) => s.itemId === item.id) : [];
	const nextItem = items[state.itemIndex + 1];
	// The exercise on screen; it trails `item` by one fade-out when the exercise changes.
	const shown = exercise.shown ?? item;
	const exerciseMotion = {
		className: exercise.exiting ? "exercise-out" : "exercise-in",
		// The leaving copy is a picture of the old exercise: hidden from AT and not interactive.
		"aria-hidden": exercise.exiting || undefined,
		inert: exercise.exiting || undefined,
	};

	return (
		<>
			<SessionBar
				eyebrow={session.subtitle}
				title={session.title}
				blocks={p.blocks}
				elapsedMs={elapsed(state, now)}
				onEnd={() => run({ type: "ABANDON", now: Date.now() })}
			/>
			<p aria-live="polite" className="sr-only">
				{announcement}
			</p>

			{item && shown && (
				<>
					<div className="page-container flex flex-wrap gap-8 py-10 max-sm:pb-28">
						{/* key = exercise id: a new exercise remounts (and replays exercise-in); sets and rests don't. */}
						<div
							key={shown.id}
							{...exerciseMotion}
							className={`${exerciseMotion.className} flex flex-[1_1_420px]`}
						>
							<DemoPanel item={shown} className="flex-1" />
						</div>
						<section
							aria-labelledby="exercise-name"
							className="flex min-w-0 flex-[1_1_420px] flex-col gap-6"
						>
							<div
								key={`heading-${shown.id}`}
								{...exerciseMotion}
								onAnimationEnd={exercise.onAnimationEnd}
								className={`${exerciseMotion.className} flex flex-col gap-3`}
							>
								<p className="eyebrow text-ink-400">
									{shown.block} · Exercise{" "}
									{items.findIndex((i) => i.id === shown.id) + 1} of{" "}
									{p.itemCount}
								</p>
								<h2
									id={exercise.exiting ? undefined : "exercise-name"}
									className="font-display text-[clamp(48px,5vw,72px)] font-extrabold leading-[0.95] tracking-[-0.04em]"
								>
									{shown.name}
								</h2>
								<p className="font-mono text-sm uppercase text-ink-300">
									Target {formatTarget(shown.dose)}
								</p>
							</div>

							{restPanel.shown && (
								<div
									className={restPanel.exiting ? "panel-close" : "panel-open"}
									onAnimationEnd={restPanel.onAnimationEnd}
									aria-hidden={restPanel.exiting || undefined}
									inert={restPanel.exiting || undefined}
								>
								<RestTimer
									// Once rest is over the closing panel reads 0:00.
									endsAt={state.restEndsAt ?? now}
									total={state.restTotalSec ?? 0}
									now={now}
									next={`set ${state.setIndex + 1} · ${formatTarget(item.dose)}`}
									rpe={
										state.sets.length
											? state.rpe[
													setKey(
														state.sets.at(-1)!.itemId,
														state.sets.at(-1)!.setIndex,
													)
												]
											: undefined
									}
									onRpe={(value) => run({ type: "SET_RPE", value })}
									onSkip={() => run({ type: "SKIP_REST" })}
									onAdd15={() => run({ type: "ADD_REST", sec: 15 })}
								/>
								</div>
							)}

							{/* The new exercise's sets wait out the fade, then rise in with its name. */}
							<div
								key={`sets-${item.id}`}
								className={
									exercise.exiting
										? "invisible overflow-x-auto"
										: "exercise-in overflow-x-auto"
								}
							>
								<SetTable
									key={item.id}
									item={item}
									state={state}
									current={set}
									last={last}
									onChange={(setIndex, field, value) =>
										run({
											type: "UPDATE_INPUT",
											itemId: item.id,
											setIndex,
											field,
											value,
										})
									}
									onComplete={completeSet}
								/>
							</div>

							{set === null && (
								<div className="flex flex-wrap items-center gap-4 rounded-2xl bg-ink-900 p-5">
									<p className="flex-1">
										Exercise complete. {itemSets.length} sets ·{" "}
										{itemSets.reduce((sum, s) => sum + (s.reps ?? 0), 0)} reps
									</p>
									{nextItem && (
										<Button
											tone="dark"
											size="sm"
											onClick={() =>
												run({ type: "GOTO_ITEM", index: state.itemIndex + 1 })
											}
										>
											Next: {nextItem.name}
										</Button>
									)}
								</div>
							)}

							<nav
								aria-label="Exercises"
								className="flex flex-wrap items-end gap-3"
							>
								<Button
									intent="secondary"
									tone="dark"
									size="sm"
									disabled={state.itemIndex === 0}
									onClick={() =>
										run({ type: "GOTO_ITEM", index: state.itemIndex - 1 })
									}
								>
									Previous exercise
								</Button>
								<Button
									intent="secondary"
									tone="dark"
									size="sm"
									disabled={!nextItem}
									onClick={() =>
										run({ type: "GOTO_ITEM", index: state.itemIndex + 1 })
									}
								>
									Next exercise
								</Button>
								<Select
									id="jump-to-block"
									label="Jump to block"
									labelClassName="text-sm text-ink-400"
									fieldSize="sm"
									value={String(p.blockIndex)}
									onChange={(e) => {
										const label = session.blocks[Number(e.target.value)].label;
										run({
											type: "GOTO_ITEM",
											index: items.findIndex((i) => i.block === label),
										});
									}}
									options={session.blocks.map((b, i) => ({
										value: String(i),
										label: `Block ${b.label}`,
									}))}
									className="ml-auto w-40"
								/>
							</nav>
						</section>
					</div>
					<UpNext items={upNext(state)} />

					{/* §24: on phones the main action sits in a sticky bottom bar; the in-table button hides under sm. */}
					{(resting || set !== null) && (
						<div className="fixed inset-x-0 bottom-0 z-20 border-t border-ink-800 bg-ink-950 px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] sm:hidden">
							{resting ? (
								<div className="flex items-center gap-3">
									<p className="flex-1 font-mono text-sm uppercase text-ink-400">
										Rest{" "}
										<span aria-hidden="true" className="font-display text-2xl font-extrabold text-white normal-case">
											{formatClock(restSec * 1000)}
										</span>
									</p>
									<Button intent="secondary" tone="dark" size="sm" onClick={() => run({ type: "ADD_REST", sec: 15 })}>
										+15 s
									</Button>
									<Button tone="dark" size="sm" onClick={() => run({ type: "SKIP_REST" })}>
										Skip rest
									</Button>
								</div>
							) : (
								<Button tone="dark" fullWidth onClick={completeSet}>
									Complete set
								</Button>
							)}
						</div>
					)}
				</>
			)}
		</>
	);
}
