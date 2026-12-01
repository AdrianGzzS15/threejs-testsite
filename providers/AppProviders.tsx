"use client";

import type { ReactNode } from "react";
import { ProfileProvider } from "./ProfileProvider";
import { SessionLogProvider } from "./SessionLogProvider";
import { ToastProvider } from "./ToastProvider";
import { WorkoutsProvider } from "./WorkoutsProvider";

/** Every app-wide provider, so the root layout stays a server component with one wrapper. */
export function AppProviders({ children }: { children: ReactNode }) {
	return (
		<ProfileProvider>
			<WorkoutsProvider>
				<SessionLogProvider>
					<ToastProvider>{children}</ToastProvider>
				</SessionLogProvider>
			</WorkoutsProvider>
		</ProfileProvider>
	);
}
