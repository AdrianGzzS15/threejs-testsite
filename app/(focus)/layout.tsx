/** The player: no navbar or footer, full-screen dark (Appendix H). */
export default function FocusLayout({ children }: { children: React.ReactNode }) {
	return (
		<div data-theme="dark" className="min-h-dvh bg-ink-950 text-white">
			<main id="main" tabIndex={-1} className="focus:outline-none">
				{children}
			</main>
		</div>
	);
}