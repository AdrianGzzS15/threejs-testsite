"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/ui/Button";

/**
 * Catches errors below the root layout, including the route-group layouts,
 * so it renders without the navbar in case the navbar is what failed.
 */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
	useEffect(() => {
		console.error(error);
	}, [error]);

	return (
		<main id="main" className="page-container flex min-h-screen flex-col items-start justify-center gap-6 py-24">
			<p className="eyebrow text-ink-500">Error</p>
			<h1 className="font-display text-[clamp(48px,7vw,112px)] font-extrabold leading-[0.9] tracking-[-0.05em]">Something went wrong.</h1>
			<div className="flex flex-wrap items-center gap-6">
				<Button size="form" onClick={() => retry()}>
					Try again
				</Button>
				<Link href="/" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4 hover:no-underline">
					Home
				</Link>
			</div>
		</main>
	);
}
