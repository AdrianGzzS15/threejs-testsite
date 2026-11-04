import { Icon } from "@/components/ui/Icon";
import {
	programDetailCopy,
	type ProgramWithDetail,
} from "@/lib/data/programDetails";

export function Faq({ detail }: { detail: ProgramWithDetail }) {
	return (
		<section
			aria-labelledby="faq-title"
			className="page-container flex flex-wrap gap-12 py-[120px]"
		>
			<h2
				id="faq-title"
				className="flex-[1_1_280px] font-display text-[56px] font-extrabold leading-none tracking-[-0.04em]"
			>
				{programDetailCopy.faqTitle}
			</h2>

			<div data-reveal="" className="min-w-0 flex-[2_1_560px]">
				{detail.faqs.map((faq) => (
					<details key={faq.q} className="group border-t border-ink-950">
						<summary className="flex min-h-[72px] cursor-pointer list-none items-center justify-between gap-6 py-4 text-[19px] font-semibold [&::-webkit-details-marker]:hidden">
							{faq.q}
							
							<Icon
								name="plus"
								size={22}
								className="shrink-0 transition-transform duration-200 ease-out-expo group-open:rotate-45 "
							/>
						</summary>
						<p className="max-w-[64ch] pb-6 leading-[1.6] text-ink-500">
							{faq.a}
						</p>
					</details>
				))}
			</div>
		</section>
	);
}
