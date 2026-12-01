import { vi } from "vitest";

/** Stubs `window.localStorage` with an in-memory Map. Undo with `vi.unstubAllGlobals()`. */
export function stubStorage(initial: Record<string, string> = {}) {
	const store = new Map(Object.entries(initial));
	const localStorage = {
		getItem: (key: string) => store.get(key) ?? null,
		setItem: (key: string, value: string) => void store.set(key, value),
		removeItem: (key: string) => void store.delete(key),
	};
	vi.stubGlobal("window", { localStorage });
	vi.stubGlobal("localStorage", localStorage);
	return store;
}

/** Stubs storage whose every call throws, like a blocked or full store. */
export function stubThrowingStorage() {
	const fail = () => {
		throw new Error("blocked");
	};
	const localStorage = { getItem: fail, setItem: fail, removeItem: fail };
	vi.stubGlobal("window", { localStorage });
	vi.stubGlobal("localStorage", localStorage);
}
