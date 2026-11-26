"use client";

import { ButtonLink } from "@/components/ui/Button";
import { useLibraryHref } from "@/hooks/useLibraryHref";

export function BackToLibraryLink() {
	const href = useLibraryHref();

	return (
		<ButtonLink href={href} intent="secondary" tone="dark" size="sm">
			Back to library
		</ButtonLink>
	);
}
