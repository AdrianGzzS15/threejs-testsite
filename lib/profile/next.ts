/**
 * `?next=` comes from the URL, so only same-site paths pass: "/progress" yes,
 * "//evil.com", "/\evil.com" and "https://…" fall back, which blocks open redirects.
 */
export function safeNext(value: string | string[] | undefined, fallback = "/progress"): string {
	const next = Array.isArray(value) ? value[0] : value;
	if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
	return next;
}

/** Format check only; real verification belongs to the auth provider. */
export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
