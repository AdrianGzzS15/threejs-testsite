"use client";

import Link from "next/link";
import { type ReactNode, createContext, useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon";

const DISMISS_MS = 4000;

export interface ToastInput {
	message: string;
	action?: { label: string; href: string };
}

interface ActiveToast extends ToastInput {
	id: number;
}

export const ToastContext = createContext<((toast: ToastInput) => void) | null>(
	null,
);

export function ToastProvider({ children }: { children: ReactNode }) {
	const [toast, setToast] = useState<ActiveToast | null>(null);
	const [paused, setPaused] = useState(false);

	function showToast(input: ToastInput) {
		setPaused(false);
		setToast((previous) => ({ ...input, id: (previous?.id ?? 0) + 1 }));
	}

	function dismiss() {
		setPaused(false);
		setToast(null);
	}

	useEffect(() => {
		if (!toast || paused) return;
		const timer = setTimeout(() => setToast(null), DISMISS_MS);
		return () => clearTimeout(timer);
	}, [toast, paused]);

	return (
		<ToastContext value={showToast}>
			{children}
			<div
				role="status"
				data-theme="dark"
				className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4"
			>
				{toast && (
					<div
						key={toast.id}
						className="pointer-events-auto flex items-center gap-2 rounded-2xl bg-ink-950 px-[18px] py-[14px] text-sm text-white"
					>
						<p>{toast.message}</p>
						{toast.action && (
							<>
								<span aria-hidden="true">·</span>
								<Link
									href={toast.action.href}
									onClick={dismiss}
									className="-my-3 inline-flex min-h-11 items-center font-semibold underline"
								>
									{toast.action.label}
								</Link>
							</>
						)}
						<button
							type="button"
							aria-label="Dismiss notification"
							onClick={dismiss}
							className="-my-3 -mr-2 inline-flex size-11 shrink-0 items-center justify-center rounded-full"
						>
							<Icon name="close" size={18} />
						</button>
					</div>
				)}
			</div>
		</ToastContext>
	);
}
