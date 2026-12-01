/** Generic content-page skeleton: eyebrow, headline and a block of content, so the page doesn't jump in. */
export default function Loading() {
	return (
		<div aria-busy="true" className="page-container flex animate-pulse flex-col gap-8 pb-24 pt-24">
			<p role="status" className="sr-only">
				Loading
			</p>
			<div className="h-3.5 w-40 rounded-full bg-ink-100" />
			<div className="h-[clamp(48px,7vw,112px)] w-3/4 rounded-2xl bg-ink-100" />
			<div className="h-[360px] rounded-[28px] bg-ink-100" />
		</div>
	);
}
