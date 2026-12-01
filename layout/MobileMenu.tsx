"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { cx } from "class-variance-authority";
import { authLinks, type NavLink, workoutsLink } from "@/lib/data/site";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { useWorkouts } from "@/hooks/useWorkouts";
import { useProfile } from "@/hooks/useProfile";
import { initialsOf } from "@/lib/profile/initials";

interface MobileMenuProps {
	id: string;
	open: boolean;
	onClose: () => void;
	links: NavLink[];
	isActive: (href: string) => boolean;
}

/**
 * Full-screen sheet built on a modal <dialog>: the browser traps focus,
 * makes the page inert and closes on Esc. The trigger regains focus via onClose.
 */
export function MobileMenu({
	id,
	open,
	onClose,
	links,
	isActive,
}: MobileMenuProps) {
	const ref = useRef<HTMLDialogElement>(null);

	const { workouts } = useWorkouts();
	const count = workouts.draft.items.length;

	const { profile, ready, dispatch } = useProfile();

	useEffect(() => {
		const dialog = ref.current;
		if (!dialog) return;
		if (open && !dialog.open) dialog.showModal();
		if (!open && dialog.open) dialog.close();
	}, [open]);

	return (
		<dialog
			ref={ref}
			id={id}
			aria-label="Menu"
			data-theme="dark"
			onClose={onClose}
			className="m-0 h-dvh max-h-none w-full max-w-none bg-ink-950 p-0 text-white backdrop:bg-ink-950"
		>
			<div className="page-container flex min-h-full flex-col">
				<div className="flex h-16 items-center justify-between">
					<Link
						href="/"
						onClick={onClose}
						className="font-display text-[17px] font-extrabold tracking-[0.34em] text-white"
					>
						KINETIC
					</Link>
					<button
						type="button"
						onClick={onClose}
						aria-label="Close menu"
						className="-mr-2.5 inline-flex size-11 items-center justify-center rounded-full text-white"
					>
						<Icon name="close" size={22} />
					</button>
				</div>

				<nav aria-label="Primary" className="mt-6">
					<ul>
						{links.map((link) => {
							const active = isActive(link.href);
							return (
								<li key={link.href} className="border-b border-ink-800">
									<Link
										href={link.href}
										onClick={onClose}
										aria-current={active ? "page" : undefined}
										className={cx(
											"flex items-center justify-between py-4 font-display text-[40px] font-bold leading-tight tracking-[-0.03em]",
											active ? "text-white" : "text-ink-400",
										)}
									>
										{link.label}
										{active && (
											<span
												aria-hidden="true"
												className="size-2.5 rounded-full bg-white"
											/>
										)}
									</Link>
								</li>
							);
						})}
					</ul>
					<Link
						href={workoutsLink.href}
						onClick={onClose}
						aria-current={isActive(workoutsLink.href) ? "page" : undefined}
						className={cx(
							"flex items-center justify-between py-4 font-display text-2xl font-bold leading-tight tracking-[-0.03em]",
							isActive(workoutsLink.href) ? "text-white" : "text-ink-400",
						)}
					>
						{workoutsLink.label}
						{count > 0 && (
							<span className="font-mono text-sm">
								{count}
								<span className="sr-only"> in draft</span>
							</span>
						)}
					</Link>
				</nav>

				<div
					className={cx(
						"mt-auto flex flex-col gap-3 pb-8 pt-10",
						!ready && "invisible",
					)}
				>
					{profile.signedIn ? (
						<>
							<div className="flex items-center gap-3">
								<span
									aria-hidden="true"
									className="inline-flex size-11 items-center justify-center rounded-full bg-white font-mono text-sm font-medium text-ink-950"
								>
									{initialsOf(profile.name)}
								</span>
								<span className="font-medium">{profile.name}</span>
							</div>
							<Button
								intent="secondary"
								tone="dark"
								size="lg"
								fullWidth
								onClick={() => {
									dispatch({ type: "SIGN_OUT" });
									onClose();
								}}
							>
								Sign out
							</Button>
						</>
					) : (
						<>
							<ButtonLink
								href={authLinks.startFree.href}
								intent="primary"
								tone="dark"
								size="lg"
								fullWidth
								onClick={onClose}
							>
								{authLinks.startFree.label}
							</ButtonLink>
							<ButtonLink
								href={authLinks.signIn.href}
								intent="secondary"
								tone="dark"
								size="lg"
								fullWidth
								onClick={onClose}
							>
								{authLinks.signIn.label}
							</ButtonLink>
						</>
					)}
				</div>
			</div>
		</dialog>
	);
}
