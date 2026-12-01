/**
 * Versioned localStorage helpers. Every value is stored as `{ version, data }`
 * so a schema change can be detected instead of crashing on old data.
 * All three functions are safe to call on the server, where they do nothing.
 */

interface Envelope<T> {
	version: number;
	data: T;
}

function getStorage(): Storage | null {
	if (typeof window === "undefined") return null;
	try {
		return window.localStorage;
	} catch {
		// Some browsers throw on access when site data is blocked.
		return null;
	}
}

function isEnvelope(value: unknown): value is Envelope<unknown> {
	return (
		typeof value === "object" &&
		value !== null &&
		"version" in value &&
		"data" in value &&
		typeof value.version === "number"
	);
}

/**
 * Returns the stored data, or `fallback` when there's no storage, nothing stored,
 * corrupt JSON, a different version, or data that fails `isValid`.
 * Pass a factory as `fallback` when callers might mutate the result.
 */
export function loadState<T>(
	key: string,
	version: number,
	fallback: T | (() => T),
	isValid?: (data: unknown) => data is T,
): T {
	const fallbackValue = () =>
		typeof fallback === "function" ? (fallback as () => T)() : fallback;
	const storage = getStorage();
	if (!storage) return fallbackValue();
	try {
		const raw = storage.getItem(key);
		if (raw === null) return fallbackValue();
		const parsed: unknown = JSON.parse(raw);
		if (!isEnvelope(parsed) || parsed.version !== version) return fallbackValue();
		if (isValid && !isValid(parsed.data)) return fallbackValue();
		return parsed.data as T;
	} catch {
		return fallbackValue();
	}
}

/** Storage can be blocked or full. The app keeps working, it just won't persist. */
export function saveState<T>(key: string, version: number, data: T): void {
	const storage = getStorage();
	if (!storage) return;
	try {
		const envelope: Envelope<T> = { version, data };
		storage.setItem(key, JSON.stringify(envelope));
	} catch {
		// Nothing useful to do; state stays in memory.
	}
}

export function clearState(key: string): void {
	const storage = getStorage();
	if (!storage) return;
	try {
		storage.removeItem(key);
	} catch {
		// Ignore: same reasons as saveState.
	}
}
