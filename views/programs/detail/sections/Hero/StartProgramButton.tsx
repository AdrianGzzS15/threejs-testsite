"use client";

import { Button } from "@/components/ui/Button";
import { useEnroll } from "@/hooks/useEnroll";

export function StartProgramButton({ slug }: { slug: string }) {
	const { enroll, ready } = useEnroll();
	return (
		<Button tone="dark" size="lg" onClick={() => enroll(slug)} disabled={!ready}>
			Start program
		</Button>
	);
}
