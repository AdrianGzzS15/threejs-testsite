"use client";

import { Select } from "@/components/ui/Select";
import { useWorkouts } from "@/hooks/useWorkouts";
import type { Dose } from "@/lib/types/exercise";
import type { WorkoutItem } from "@/lib/types/workout";

type WorkKey = "reps" | "seconds" | "meters";

const work: Record<WorkKey, { label: string; unit: string; max: number }> = {
	reps: { label: "Reps", unit: "reps", max: 50 },
	seconds: { label: "Seconds", unit: "s", max: 600 },
	meters: { label: "Meters", unit: "m", max: 400 },
};

// The "Rest" label is visually hidden, so each option carries the word.
const restOptions = [0, 30, 45, 60, 90, 120, 150, 180].map((sec) => ({
	value: String(sec),
	label: `${sec} s rest`,
}));

const numberField =
	"h-11 w-[72px] rounded-sm border border-ink-300 bg-white px-3 text-[15px] text-ink-950 hover:border-ink-950";

function workKey(dose: Dose): WorkKey {
	if (dose.seconds !== undefined) return "seconds";
	if (dose.meters !== undefined) return "meters";
	return "reps";
}

export function DoseFields({
	item,
	name,
}: {
	item: WorkoutItem;
	name: string;
}) {
	const { dispatch } = useWorkouts();
	const { dose } = item;
	const key = workKey(dose);
	const id = `dose-${item.id}`;

	const update = (patch: Partial<Dose>) =>
		dispatch({ type: "UPDATE_DOSE", id: item.id, dose: patch });

	// Empty or out-of-range input is skipped, so the field keeps its last valid value.
	const updateNumber = (
		field: "sets" | WorkKey,
		value: number,
		max: number,
	) => {
		if (Number.isInteger(value) && value >= 1 && value <= max)
			update({ [field]: value });
	};

	return (
		<fieldset className="flex flex-wrap items-center gap-2">
			<legend className="sr-only">Dose for {name}</legend>

			<label htmlFor={`${id}-sets`} className="sr-only">
				Sets
			</label>
			<input
				id={`${id}-sets`}
				type="number"
				inputMode="numeric"
				min={1}
				max={20}
				value={dose.sets}
				onChange={(e) => updateNumber("sets", e.target.valueAsNumber, 20)}
				className={numberField}
			/>
			<span aria-hidden="true" className="text-ink-500">
				×
			</span>

			<label htmlFor={`${id}-work`} className="sr-only">
				{work[key].label}
			</label>
			<input
				id={`${id}-work`}
				type="number"
				inputMode="numeric"
				min={1}
				max={work[key].max}
				value={dose[key]}
				onChange={(e) =>
					updateNumber(key, e.target.valueAsNumber, work[key].max)
				}
				className={numberField}
			/>
			<span aria-hidden="true" className="pr-2 text-sm text-ink-500">
				{work[key].unit}
			</span>

			<Select
				id={`${id}-rest`}
				label="Rest"
				labelClassName="sr-only"
				options={restOptions}
				fieldSize="sm"
				value={String(dose.restSec)}
				onChange={(e) => update({ restSec: Number(e.target.value) })}
				className="w-[136px]"
			/>

			<label className="flex h-11 cursor-pointer items-center gap-2 px-2 text-[15px]">
				<input
					type="checkbox"
					checked={dose.perSide ?? false}
					onChange={(e) => update({ perSide: e.target.checked })}
					className="size-4 accent-ink-950"
				/>
				Per side
			</label>
		</fieldset>
	);
}
