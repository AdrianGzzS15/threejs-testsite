/** `/start?step=`: 1–3 are questions, 4 is the result. Anything else starts over. */
export type Step = 1 | 2 | 3 | 4;

export function parseStep(value: string | string[] | undefined): Step {
	const n = Number(Array.isArray(value) ? value[0] : value);
	return n === 2 || n === 3 || n === 4 ? n : 1;
}
