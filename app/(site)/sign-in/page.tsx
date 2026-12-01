import type { Metadata } from "next";
import { safeNext } from "@/lib/profile/next";
import SignInView from "@/views/sign-in";

// Block on searchParams, like the other URL-driven pages, instead of streaming behind <Suspense>.
export const instant = false;

export const metadata: Metadata = {
	title: "Sign in — KINETIC",
	robots: { index: false },
};

export default async function Page({ searchParams }: PageProps<"/sign-in">) {
	const { next } = await searchParams;
	return <SignInView next={safeNext(next)} />;
}
