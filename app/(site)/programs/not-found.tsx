import type { Metadata } from "next";
import { programDetailCopy } from "@/lib/data/programDetails";
import { ButtonLink } from "@/components/ui/Button";

const copy = programDetailCopy.notFound;

export const metadata: Metadata = { title: copy.metaTitle };

export default function NotFound() {
	return (
		<section
			data-theme="dark"
			aria-labelledby="not-found-title"
			className="bg-ink-950 text-white"
		>
			<div className="page-container flex min-h-[60vh] flex-col items-start justify-center gap-6 py-24">
				<p className="font-mono text-[13px] tracking-[0.12em] text-ink-400">
					{copy.eyebrow}
				</p>
				<h1
					id="not-found-title"
					className="font-display text-[clamp(52px,9vw,144px)] font-extrabold leading-[0.86] tracking-[-0.055em]"
				>
					{copy.title}
				</h1>
				<p className="max-w-[48ch] text-[19px] leading-[1.55] text-ink-300">
					{copy.body}
				</p>
				{/* Your turn: dark primary ButtonLink to /programs, labelled copy.action */}
				<ButtonLink href="/programs" tone="dark">
					{copy.action}
				</ButtonLink>
			</div>
		</section>
	);
}
