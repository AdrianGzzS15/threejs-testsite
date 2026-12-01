"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { useProfile } from "@/hooks/useProfile";
import { isEmail } from "@/lib/profile/next";

type Errors = { name?: string; email?: string };

/**
 * §J mock sign-in. A real version would post to an auth provider (Auth.js or a hosted one)
 * and get a session cookie back; the profile would then load from the database instead of
 * localStorage, behind the same ProfileProvider.
 */
export default function SignInView({ next }: { next: string }) {
	const router = useRouter();
	const { ready, dispatch } = useProfile();
	const [errors, setErrors] = useState<Errors>({});

	function onSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const form = event.currentTarget;
		const data = new FormData(form);
		const name = String(data.get("name") ?? "").trim();
		const email = String(data.get("email") ?? "").trim();
		const found: Errors = {};
		if (!name) found.name = "Enter your name.";
		if (email && !isEmail(email)) found.email = "Enter an email like name@example.com.";
		setErrors(found);
		const first = found.name ? "name" : found.email ? "email" : null;
		if (first) {
			form.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
			return;
		}
		dispatch({ type: "SIGN_IN_MOCK", name, email: email || undefined });
		router.push(next);
	}

	const field = (key: keyof Errors, label: string, props: React.ComponentProps<"input">) => (
		<div className="flex flex-col gap-2">
			<label htmlFor={`signin-${key}`} className="font-medium">
				{label}
			</label>
			<input
				id={`signin-${key}`}
				name={key}
				aria-invalid={errors[key] ? true : undefined}
				aria-describedby={errors[key] ? `signin-${key}-error` : undefined}
				className="h-12 rounded-sm border border-ink-300 bg-white px-4 text-[15px] hover:border-ink-950 aria-invalid:border-2 aria-invalid:border-ink-950"
				{...props}
			/>
			{errors[key] && (
				<p id={`signin-${key}-error`} className="flex items-center gap-2 text-sm font-medium text-ink-950">
					<Icon name="alert" size={16} />
					{errors[key]}
				</p>
			)}
		</div>
	);

	return (
		<section className="page-container flex justify-center pb-24 pt-20">
			<div className="flex w-full max-w-[480px] flex-col gap-8 rounded-[28px] bg-ink-50 p-6 sm:p-10">
				<h1 className="font-display text-[48px] font-extrabold leading-none tracking-[-0.045em]">Sign in</h1>
				<form noValidate onSubmit={onSubmit} className="flex flex-col gap-5">
					{field("name", "Name", { autoComplete: "name", required: true })}
					{field("email", "Email (optional)", { type: "email", autoComplete: "email", inputMode: "email" })}
					<Button type="submit" size="form" fullWidth disabled={!ready}>
						Continue
					</Button>
				</form>
				<p className="text-[13px] text-ink-500">Demo only — no account is created and nothing leaves your browser.</p>
				<p className="text-[15px]">
					New here?{" "}
					<Link href="/start" className="font-semibold underline underline-offset-4 hover:no-underline">
						Start free
					</Link>
				</p>
			</div>
		</section>
	);
}
