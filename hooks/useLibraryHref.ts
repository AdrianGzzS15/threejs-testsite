"use client";

import { useEffect, useSyncExternalStore } from "react";

const KEY = "kinetic.libraryHref";
const FALLBACK = "/exercises";

function read(): string {
	try {
		const href = sessionStorage.getItem(KEY);
		// Only library URLs, so an edited value can't send people somewhere else.
		return href?.startsWith("/exercises?") ? href : FALLBACK;
	} catch {
		return FALLBACK; // storage blocked, e.g. some private windows
	}
}

// Nothing to listen to: the value only changes on library pages, never while you're here.
const subscribe = () => () => {};

/** Saves the library URL this tab is on, for "Back to library" links. */
export function useRememberLibraryHref(href: string) {
	useEffect(() => {
		try {
			sessionStorage.setItem(KEY, href);
		} catch {
			// storage blocked: Back to library falls back to /exercises
		}
	}, [href]);
}

/** The last library URL this tab visited; /exercises on the server and on a first visit. */
export function useLibraryHref(): string {
	return useSyncExternalStore(subscribe, read, () => FALLBACK);
}
