"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { cx } from "class-variance-authority";
import { ButtonLink } from "@/components/ui/Button";
import { useProfile } from "@/hooks/useProfile";
import { accountLinks, authLinks } from "@/lib/data/site";
import { initialsOf } from "@/lib/profile/initials";

export const tones = {
	dark: {
		link: "text-[#A3A3A3] hover:text-white",
		avatar: "bg-white text-ink-950",
		panel: "border-ink-800 bg-ink-900 text-white",
		item: "hover:bg-ink-850",
	},
	light: {
		link: "text-ink-450 hover:text-ink-950",
		avatar: "bg-ink-950 text-white",
		panel: "border-ink-150 bg-white text-ink-950",
		item: "hover:bg-ink-100",
	},
};

export type Tone = keyof typeof tones; // "dark" | "light", derived so it can't drift

export function SignedOutLinks({
	tone,
	hidden = false,
}: {
	tone: Tone;
	hidden?: boolean;
}) {
	return (
		<div
			className={cx("hidden items-center gap-2 lg:flex", hidden && "invisible")}
		>
			<Link
				href={authLinks.signIn.href}
				className={cx(
					"inline-flex h-11 items-center px-3 text-sm font-medium transition-colors duration-200",
					tones[tone].link,
				)}
			>
				{authLinks.signIn.label}
			</Link>
			<ButtonLink
				href={authLinks.startFree.href}
				intent="primary"
				tone={tone}
				size="nav"
			>
				{authLinks.startFree.label}
			</ButtonLink>
		</div>
	);
}

export function AccountMenu({ tone }: { tone: Tone }) {
	const { profile, ready, dispatch } = useProfile();
	const [open, setOpen] = useState(false);
	const containerRef = useRef<HTMLDivElement>(null); // the outside-click check
	const buttonRef = useRef<HTMLButtonElement>(null); // to return focus after Esc
	const panelId = useId(); // a unique id that links the button to the panel
	const t = tones[tone];

	useEffect(() => {
		if (!open) return; // only listen while the panel is open
		const onDown = (e: PointerEvent) => {
			if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
		};
		document.addEventListener("pointerdown", onDown);
		return () => document.removeEventListener("pointerdown", onDown); // runs when open → false
	}, [open]);

	if (!ready) return <SignedOutLinks tone={tone} hidden />;
	if (!profile.signedIn) return <SignedOutLinks tone={tone} />;

	const close = () => setOpen(false);

	return (
		<div
			ref={containerRef}
			className="relative hidden lg:block" // relative: the panel is positioned against this
			onKeyDown={(e) => {
				if (e.key === "Escape" && open) {
					close();
					buttonRef.current?.focus(); // keyboard users stay where they were
				}
			}}
		>
			<button
				ref={buttonRef}
				type="button"
				aria-label={`Account, ${profile.name}`} // "AR" alone means nothing to a screen reader
				aria-expanded={open} // announces "expanded" or "collapsed"
				aria-controls={panelId}
				onClick={() => setOpen((o) => !o)}
				className={cx(
					"inline-flex size-11 items-center justify-center rounded-full font-mono text-sm font-medium",
					t.avatar,
				)}
			>
				{initialsOf(profile.name)}
			</button>

			<ul
				id={panelId}
				hidden={!open}
				className={cx(
					"absolute right-0 top-full mt-2 w-56 rounded-2xl border p-2 shadow-lg",
					t.panel,
				)}
			>
				

				{accountLinks.map((link) => (
					<li key={link.href}>
						<Link
							href={link.href}
							onClick={() => close()}
							className={cx(
								"flex min-h-11 items-center rounded-xl px-3 text-sm font-medium",
								t.item,
							)}
						>
							{link.label}
						</Link>
					</li>
				))}
				

				<li className="mt-1 border-t pt-1">
					<button
						type="button"
						onClick={() => {
							dispatch({ type: "SIGN_OUT" });
							close();
						}}
						className={cx(
							"flex min-h-11 w-full items-center rounded-xl px-3 text-left text-sm font-medium",
							t.item,
						)}
					>
						Sign out
					</button>
				</li>
			</ul>
		</div>
	);
}
