"use client";

import { useState } from "react";
import { cx } from "class-variance-authority";
import {
	BODY_VIEW_BOX,
	bodyGround,
	bodyMap,
	type BodyShape,
} from "@/lib/data/body-map";
import {
	allMuscles,
	muscleGroups,
	muscleLabel,
	type MuscleFilter,
} from "@/lib/data/taxonomy";
import type { BodyView, MuscleGroupId } from "@/lib/types/exercise";

export interface BodyMapProps {
	value: MuscleFilter;
	view: BodyView;
	onSelect: (muscle: MuscleFilter) => void;
	onViewChange: (view: BodyView) => void;
}

/** §G region states, using token colours only. */
const regionStyles = {
	default: "fill-white stroke-ink-500 stroke-1",
	hover: "fill-ink-100 stroke-ink-950 stroke-[1.5]",
	selected: "fill-ink-950 stroke-ink-500 stroke-1",
} as const;

const contourStyles = {
	default: "fill-none stroke-ink-200",
	selected: "fill-none stroke-ink-450",
} as const;

const neutralStyle = "fill-none stroke-ink-400";
const groundStyle = "fill-none stroke-ink-200";

/** Where each group's label sits, in viewBox units (x 0–200, y 0–350). */
const labelAnchors: Record<MuscleGroupId, { x: number; y: number }> = {
	chest: { x: 100, y: 92 },
	core: { x: 100, y: 146 },
	quads: { x: 100, y: 234 },
	back: { x: 100, y: 118 },
	glutes: { x: 100, y: 190 },
};

const views: { id: BodyView; label: string }[] = [
	{ id: "front", label: "Front" },
	{ id: "back", label: "Back" },
];

export function BodyMap({ value, view, onSelect, onViewChange }: BodyMapProps) {
	const [activeGroup, setActiveGroup] = useState<MuscleGroupId | null>(null);

	const mapLabel = `Body map, ${muscleLabel(value)} highlighted`;
	// Only label a group whose region is drawn on the current view.
	const labelGroup = muscleGroups.find(
		(group) => group.id === activeGroup && group.view === view,
	);

	function regionStyle(id: MuscleGroupId) {
		if (id === value) return regionStyles.selected;
		if (id === activeGroup) return regionStyles.hover;
		return regionStyles.default;
	}

	function selectFromList(id: MuscleFilter) {
		onSelect(id);
		const group = muscleGroups.find((item) => item.id === id);
		if (group && group.view !== view) onViewChange(group.view);
	}

	return (
		<div>
			<div className="flex items-center justify-between">
				<p className="eyebrow text-ink-500">Muscle group</p>
				<div
					role="group"
					aria-label="Body view"
					className="flex rounded-full border border-ink-300 p-0.5"
				>
					{views.map((side) => (
						<button
							key={side.id}
							type="button"
							aria-pressed={view === side.id}
							onClick={() => onViewChange(side.id)}
							className={cx(
								"relative h-7 rounded-full px-3 text-xs font-semibold before:absolute before:inset-x-0 before:-inset-y-2 before:content-['']",
								view === side.id
									? "bg-ink-950 text-white"
									: "text-ink-950 hover:bg-ink-100",
							)}
						>
							{side.label}
						</button>
					))}
				</div>
			</div>

			<div className="relative mx-auto mt-4 h-[263px] w-[150px] lg:h-[315px] lg:w-[180px] rounded-[20px] bg-ink-50">
				<svg
					viewBox={BODY_VIEW_BOX}
					strokeLinejoin="round"
					role="img"
					aria-label={mapLabel}
					className="size-full"
				>
					<Shape shape={bodyGround} className={groundStyle} />
					{bodyMap[view].neutral.map((shape, index) => (
						<Shape key={index} shape={shape} className={neutralStyle} />
					))}
					<g aria-hidden="true">
						{bodyMap[view].regions.map((region) => (
							<g
								key={region.id}
								onClick={() => onSelect(region.id)}
								onPointerEnter={() => setActiveGroup(region.id)}
								onPointerLeave={() => setActiveGroup(null)}
								className="cursor-pointer"
							>
								{region.shapes.map((shape, index) => (
									<Shape
										key={index}
										shape={shape}
										className={cx("transition-[fill,stroke,stroke-width] duration-150 ease-out-expo", regionStyle(region.id))}
									/>
								))}
								{region.contours && (
									<path
										d={region.contours}
										className={cx(
											"pointer-events-none",
											region.id === value
												? contourStyles.selected
												: contourStyles.default,
										)}
									/>
								)}
							</g>
						))}
					</g>
				</svg>

				{labelGroup && (
					<span
						aria-hidden="true"
						className="fade-in pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-ink-950 px-2 py-1 font-mono text-[11px] text-white"
						key={labelGroup.id}
						style={{
							left: `${(labelAnchors[labelGroup.id].x / 200) * 100}%`,
							top: `${(labelAnchors[labelGroup.id].y / 350) * 100}%`,
						}}
					>
						{labelGroup.label}
					</span>
				)}
			</div>

			<ul className="mt-4 flex flex-wrap gap-2">
				{[allMuscles, ...muscleGroups].map((group) => (
					<li key={group.id}>
						<button
							type="button"
							aria-pressed={value === group.id}
							onClick={() => selectFromList(group.id)}
							onFocus={() =>
								setActiveGroup(group.id === "all" ? null : group.id)
							}
							onBlur={() => setActiveGroup(null)}
							onPointerEnter={() =>
								setActiveGroup(group.id === "all" ? null : group.id)
							}
							onPointerLeave={() => setActiveGroup(null)}
							className={cx(
								"relative h-9 rounded-full border px-4 text-[13px] font-medium before:absolute before:inset-x-0 before:-inset-y-1 before:content-['']",
								value === group.id
									? "border-ink-950 bg-ink-950 text-white"
									: "border-ink-300 bg-white text-ink-950 hover:border-ink-950",
							)}
						>
							{group.label}
						</button>
					</li>
				))}
			</ul>
		</div>
	);
}

function Shape({ shape, className }: { shape: BodyShape; className?: string }) {
	switch (shape.kind) {
		case "path":
			return <path d={shape.d} className={className} />;
		case "circle":
			return (
				<circle cx={shape.cx} cy={shape.cy} r={shape.r} className={className} />
			);
		case "ellipse":
			return (
				<ellipse
					cx={shape.cx}
					cy={shape.cy}
					rx={shape.rx}
					ry={shape.ry}
					className={className}
				/>
			);
	}
}
