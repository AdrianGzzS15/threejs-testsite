/** "Ana Ruiz" → "AR", "cher" → "C", "Mary Jane van Dyke" → "MD". Empty → "?". */
export function initialsOf(name: string | undefined): string {
	const words = (name ?? "").trim().split(/\s+/).filter(Boolean);
	if (words.length === 0) return "?";
	const first = words[0];
	const last = words.length > 1 ? words[words.length - 1] : "";
	// Array.from keeps accented and astral letters whole.
	return (Array.from(first)[0] + (Array.from(last)[0] ?? "")).toUpperCase();
}
