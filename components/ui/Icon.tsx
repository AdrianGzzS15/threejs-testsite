import type { SVGProps } from "react";

export type IconName =
	| "arrow-right"
	| "arrow-up-right"
	| "chevron-down"
	| "chevron-right"
	| "search"
	| "dumbbell"
	| "play"
	| "menu"
	| "close"
	| "bookmark"
	| "plus"
	| "check"
	| "alert"
	| "spinner";

const paths: Record<IconName, React.ReactNode> = {
	"arrow-right": <path d="M5 12h14M13 6l6 6-6 6" />,
	"arrow-up-right": <path d="M7 17 17 7M8 7h9v9" />,
	"chevron-down": <path d="m6 9 6 6 6-6" />,
	"chevron-right": <path d="M9 6l6 6l-6 6" />,
	search: (
		<>
			<circle cx="11" cy="11" r="6.5" />
			<path d="m16 16 4 4" />
		</>
	),
	dumbbell: <path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11" />,
	play: <path d="M8 5.5v13l10.5-6.5L8 5.5Z" fill="currentColor" />,
	bookmark: <path d="M7 4h10v16l-5-3.5L7 20V4Z" />,
	plus: <path d="M12 5v14M5 12h14" />,
	check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
	alert: (
		<>
			<circle cx="12" cy="12" r="9" />
			<path d="M12 7.5v5.5M12 16.5v.01" />
		</>
	),
	menu: <path d="M4 8h16M4 16h16" />,
	close: <path d="M6 6l12 12M18 6 6 18" />,
	spinner: <path d="M12 3a9 9 0 1 0 9 9" />,
};

interface IconProps extends Omit<SVGProps<SVGSVGElement>, "name"> {
	name: IconName;
	size?: number;
}

/** Inline stroke icon. Always decorative: label the parent control instead. */
export function Icon({ name, size = 20, className, ...rest }: IconProps) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth={1.85}
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
			focusable="false"
			className={className}
			{...rest}
		>
			{paths[name]}
		</svg>
	);
}
