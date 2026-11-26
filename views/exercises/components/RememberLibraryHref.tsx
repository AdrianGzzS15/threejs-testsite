"use client";

import { useRememberLibraryHref } from "@/hooks/useLibraryHref";

export function RememberLibraryHref({ href }: { href: string }) {
	useRememberLibraryHref(href);
	return null;
}
