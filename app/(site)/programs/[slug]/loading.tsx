/** Skeleton matching the hero and week grid, so the real page doesn't shift in. */
export default function Loading() {
	return (
		<div aria-busy="true">
			<p role="status" className="sr-only">
				Loading program
			</p>

			<div data-theme="dark" className="bg-ink-950">
				<div className="page-container flex animate-pulse flex-wrap gap-8 py-8">
					<div className="flex min-h-[620px] flex-[1_1_520px] flex-col justify-between gap-10">
						<div className="flex flex-col gap-6">
							<div className="h-3.5 w-48 rounded-full bg-ink-850" />
							<div className="h-[clamp(52px,9vw,144px)] w-4/5 rounded-2xl bg-ink-850" />
							<div className="h-24 max-w-[48ch] rounded-2xl bg-ink-850" />
						</div>
						<div className="h-[84px] rounded-2xl bg-ink-850" />
					</div>
					<div className="min-h-[620px] flex-[1_1_440px] rounded-[28px] bg-ink-850" />
				</div>
			</div>

			<div className="page-container flex animate-pulse flex-col gap-10 pb-24 pt-[120px]">
				<div className="h-[clamp(88px,11vw,160px)] w-3/5 rounded-2xl bg-ink-100" />
				<div className="overflow-x-auto">
					<div className="grid min-w-[740px] grid-cols-12 gap-1 p-2">
						{Array.from({ length: 12 }, (_, index) => (
							<div key={index} className="h-[126px] rounded-xl bg-ink-100" />
						))}
					</div>
				</div>
			</div>
		</div>
	);
}
