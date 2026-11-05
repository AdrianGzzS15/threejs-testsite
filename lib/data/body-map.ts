import type { BodyView, MuscleGroupId } from "@/lib/types/exercise";

export type BodyShape =
	| { kind: "path"; d: string }
	| { kind: "circle"; cx: number; cy: number; r: number }
	| { kind: "ellipse"; cx: number; cy: number; rx: number; ry: number };

export interface BodyRegion {
	id: MuscleGroupId;
	shapes: BodyShape[];
	/** Detail lines drawn on top of the region; they don't take clicks. */
	contours?: string;
}

export interface BodyViewGeometry {
	/** Non-interactive outlines, `fill="none"`, ink-400. */
	neutral: BodyShape[];
	regions: BodyRegion[];
}

export const BODY_VIEW_BOX = "0 0 200 350";

/** Drawn in ink-200 underneath both views. */
export const bodyGround: BodyShape = {
	kind: "ellipse",
	cx: 100,
	cy: 342,
	rx: 56,
	ry: 5,
};

const sharedNeutral: BodyShape[] = [
	{ kind: "ellipse", cx: 100, cy: 34, rx: 17, ry: 21 }, // head
	{ kind: "path", d: "M92 55 L92 66 M108 55 L108 66" }, // neck
	{
		kind: "path", // shins
		d: "M80 274 L94 274 L92 336 L82 336 Z M106 274 L120 274 L118 336 L108 336 Z",
	},
	{
		kind: "path", // arms
		d: "M46 96 L60 98 L57 150 L45 148 Z M44 154 L56 156 L53 204 L43 202 Z M140 98 L154 96 L155 148 L143 150 Z M144 156 L156 154 L157 202 L147 204 Z",
	},
];

const shoulderCaps: BodyShape[] = [
	{ kind: "circle", cx: 58, cy: 82, r: 11 },
	{ kind: "circle", cx: 142, cy: 82, r: 11 },
];

export const bodyMap: Record<BodyView, BodyViewGeometry> = {
	front: {
		neutral: [
			...sharedNeutral,
			{ kind: "path", d: "M74 172 Q100 180 126 172 L128 196 L72 196 Z" }, // pelvis
		],
		regions: [
			{
				id: "chest",
				shapes: [
					{ kind: "path", d: "M64 74 Q100 64 136 74 L132 112 Q100 120 68 112 Z" },
					...shoulderCaps,
				],
			},
			{
				id: "core",
				shapes: [
					{ kind: "path", d: "M70 116 Q100 124 130 116 L126 168 Q100 176 74 168 Z" },
				],
				contours: "M100 120 V172 M74 134 Q100 140 126 134 M75 152 Q100 158 125 152",
			},
			{
				id: "quads",
				shapes: [
					{ kind: "path", d: "M74 200 L98 200 L94 268 L78 268 Z" },
					{ kind: "path", d: "M102 200 L126 200 L122 268 L106 268 Z" },
				],
			},
		],
	},
	back: {
		// The shoulder caps belong to "chest", so they turn neutral from behind.
		neutral: [...sharedNeutral, ...shoulderCaps],
		regions: [
			{
				id: "back",
				shapes: [
					{ kind: "path", d: "M64 74 Q100 64 136 74 L128 160 Q100 168 72 160 Z" },
				],
				contours: "M100 70 V164 M70 96 Q100 104 130 96 M74 128 Q100 136 126 128",
			},
			{
				id: "glutes",
				shapes: [
					{ kind: "path", d: "M72 174 Q100 166 128 174 L128 204 Q100 212 72 204 Z" },
					{ kind: "path", d: "M74 210 L98 210 L94 268 L78 268 Z" }, // hamstring
					{ kind: "path", d: "M102 210 L126 210 L122 268 L106 268 Z" }, // hamstring
				],
			},
		],
	},
};
