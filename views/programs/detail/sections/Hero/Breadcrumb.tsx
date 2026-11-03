import { Icon } from "@/components/ui/Icon";
import Link from "next/link";

export interface Crumb {
	label: string;
	href?: string;
}

/** Trail of links; the last crumb is the current page. */
export function Breadcrumb({ items }: { items: Crumb[] }) {
	return (
		<nav aria-label="Breadcrumb" className="text-sm">
			<ol className="flex flex-wrap items-center gap-2">
				{items.map((item, i) => {
					const isLast = i === items.length - 1;
					return (
						<li key={item.label} className="flex items-center gap-2">
							{isLast || !item.href ? (
								<span
									aria-current={isLast ? "page" : undefined}
									className="text-white"
								>
									{item.label}
								</span>
							) : (
								<Link
									href={item.href}
									className="inline-flex min-h-11 items-center text-ink-300 underline-offset-4 hover:text-white hover:underline"
								>
									{item.label}
								</Link>
							)}

							{!isLast && (
								<Icon name="chevron-right" size={14} className="text-ink-400" />
							)}
						</li>
					);
				})}
			</ol>
		</nav>
	);
}
