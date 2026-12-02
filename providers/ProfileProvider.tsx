"use client";

import { type Dispatch, type ReactNode, createContext, useEffect, useMemo, useReducer } from "react";
import {
	PROFILE_KEY,
	PROFILE_VERSION,
	type ProfileAction,
	createInitialProfile,
	isProfile,
	profileReducer,
} from "@/lib/profile/reducer";
import { loadState, saveState } from "@/lib/storage/persisted";
import type { Profile } from "@/lib/types/profile";

interface ProviderState {
	profile: Profile;
	ready: boolean;
}

function providerReducer(state: ProviderState, action: ProfileAction): ProviderState {
	const profile = profileReducer(state.profile, action);
	const ready = state.ready || action.type === "HYDRATE";
	return profile === state.profile && ready === state.ready ? state : { profile, ready };
}

export interface ProfileContextValue extends ProviderState {
	dispatch: Dispatch<ProfileAction>;
}

export const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
	const [{ profile, ready }, dispatch] = useReducer(providerReducer, undefined, () => ({
		profile: createInitialProfile(),
		ready: false,
	}));

	// Reload when another tab writes, so this tab never saves a stale copy over its changes.
	useEffect(() => {
		const hydrate = () =>
			dispatch({ type: "HYDRATE", profile: loadState(PROFILE_KEY, PROFILE_VERSION, createInitialProfile, isProfile) });
		hydrate();
		window.addEventListener("storage", hydrate);
		return () => window.removeEventListener("storage", hydrate);
	}, []);

	useEffect(() => {
		if (ready) saveState(PROFILE_KEY, PROFILE_VERSION, profile);
	}, [ready, profile]);

	const value = useMemo(() => ({ profile, ready, dispatch }), [profile, ready]);
	return <ProfileContext value={value}>{children}</ProfileContext>;
}
