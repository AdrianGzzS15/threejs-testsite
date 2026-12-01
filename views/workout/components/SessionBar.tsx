"use client";

import { useId, useRef, useState } from "react";
import type { Progress } from "@/lib/player/machine";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { formatClock, segmentLabel } from "@/lib/player/display";

interface SessionBarProps {
	eyebrow: string; // session.subtitle
	title: string;
	blocks: Progress["blocks"];
	elapsedMs: number; // Player passes 0 until Step 13
	onEnd: () => void; // Player dispatches ABANDON with Date.now()
}

export function SessionBar({
	eyebrow,
	title,
	blocks,
	elapsedMs,
	onEnd,
}: SessionBarProps) {
	const [confirming, setConfirming] = useState(false);
	const panelId = useId();

	const endRef = useRef<HTMLButtonElement>(null);
	const close = () => {
		setConfirming(false);
		endRef.current?.focus();
	};

	return (
		<header
			className="border-b border-ink-800"
			onKeyDown={(e) => e.key === "Escape" && confirming && close()}
		>
			<div className=" page-container flex flex-wrap items-center gap-x-8 gap-y-4 py-5">
				<Button
					ref={endRef}
					intent="secondary"
					tone="dark"
					size="sm"
					aria-expanded={confirming}
					aria-controls={panelId}
					className="border-ink-700"
					onClick={() => setConfirming((c) => !c)}
				>
					<Icon name="close" /> End session
				</Button>
				<div
					id={panelId}
					hidden={!confirming}
					className="flex flex-wrap basis-full items-center gap-3"
				>
					<p>End this session?</p>
					<Button intent="secondary" tone="dark" size="sm" onClick={close}>
						Keep going
					</Button>
					<Button tone="dark" size="sm" onClick={onEnd}>
						Yes, end session
					</Button>
				</div>
				<div>
					<p className="eyebrow text-ink-400">{eyebrow}</p>
					<h1 className="text-[17px] font-semibold">{title}</h1>
				</div>
				<ol aria-label="Blocks" className="flex flex-[1_1_320px] gap-2">
					{blocks.map((block) => (
						<li key={block.label} className="flex flex-1 flex-col gap-2">
							<span className="h-1 overflow-hidden rounded-full bg-ink-700">
								<span
									className="block h-full bg-white"
									style={{
										width: `${(block.doneSets / block.totalSets) * 100}%`,
									}}
								/>
							</span>
							<span
								aria-hidden="true"
								className="font-mono text-[11px] text-ink-400"
							>
								{segmentLabel(block)}
							</span>
							<span className="sr-only">
								Block {block.label}, {block.doneSets} of {block.totalSets} sets
								done
							</span>
						</li>
					))}
				</ol>
				<p
					role="timer"
					aria-label="Elapsed time"
					className="font-mono text-[22px]"
				>
					{formatClock(elapsedMs)}
				</p>
			</div>
		</header>
	);
}
