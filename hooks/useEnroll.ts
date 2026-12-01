"use client";

import { useRouter } from "next/navigation";
import { useProfile } from "@/hooks/useProfile";
import { dayKey } from "@/lib/progress/dates";
import { currentEnrollment } from "@/lib/progress/selectors";
import { playerHref } from "@/lib/sessions/params";

/** Enrolls from today and opens the first session due; programs without a day plan open their page instead. */
export function useEnroll() {
	const router = useRouter();
	const { profile, ready, dispatch } = useProfile();

	function enroll(slug: string) {
		const now = Date.now();
		const startDate = dayKey(now);
		dispatch({ type: "ENROLL", slug, startDate });
		const next = currentEnrollment({ ...profile, enrollment: { programSlug: slug, startDate } }, now)?.next;
		router.push(next ? playerHref(next.source) : `/programs/${slug}`);
	}

	return { enroll, ready };
}
