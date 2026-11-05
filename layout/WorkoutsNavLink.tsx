"use client";

import Link from "next/link";
import { cx } from "class-variance-authority";
import { Icon } from "@/components/ui/Icon";
import { workoutsLink } from "@/lib/data/site";
import { useWorkouts } from "@/hooks/useWorkouts";

const tones = {
	dark: {
		link: "text-white hover:bg-ink-850",
		active: "bg-ink-850",
		badge: "bg-white text-ink-950",
	},
	light: {
		link: "text-ink-950 hover:bg-ink-100",
		active: "bg-ink-100",
		badge: "bg-ink-950 text-white",
	},
};

interface WorkoutsNavLinkProps {
	tone: "dark" | "light";
	active: boolean;
}

export function WorkoutsNavLink({ tone, active }: WorkoutsNavLinkProps) {
	const { workouts } = useWorkouts();
	const count = workouts.draft.items.length;
	const t = tones[tone];

	const label =
		count === 0
			? workoutsLink.label
			: `${workoutsLink.label}, ${count} ${count === 1 ? "exercise" : "exercises"} in draft`;

	return (
		<Link
			href={workoutsLink.href}
			aria-label={label}
			aria-current={active ? "page" : undefined}
			className={cx(
				"relative hidden size-11 items-center justify-center rounded-full transition-colors duration-200 lg:inline-flex",
				t.link,
				active && t.active,
			)}
		>
			<Icon name="dumbbell" size={20} />
			{count > 0 && (
				<span
					aria-hidden="true"
					className={cx(
						"absolute right-0 top-0 flex size-[18px] items-center justify-center rounded-full font-mono text-[11px] leading-none",
						t.badge,
					)}
				>
					{count > 9 ? "9+" : count}
				</span>
			)}
		</Link>
	);
}
