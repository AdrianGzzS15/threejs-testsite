"use client";

import Link from "next/link";
import {
	type ReactNode,
	createContext,
	useEffect,
	useRef,
	useState,
} from "react";
import { Icon } from "@/components/ui/Icon";
import { cx } from "class-variance-authority";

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
	const [leaving, setLeaving] = useState(false);
	const [hovered, setHovered] = useState(false);
	const [focused, setFocused] = useState(false);

	const paused = hovered || focused;

	const returnFocus = useRef<HTMLElement | null>(null);

	function showToast(input: ToastInput) {
		setLeaving(false);
		setToast((previous) => ({ ...input, id: (previous?.id ?? 0) + 1 }));
	}

	function dismiss() {
		setLeaving(true);
	}

	function close() {
		if (returnFocus.current?.isConnected) returnFocus.current.focus();
		returnFocus.current = null;
		dismiss();
	}

	function remove() {
		setToast(null);
		setLeaving(false);
		setHovered(false);
		setFocused(false);
		returnFocus.current = null;
	}

	useEffect(() => {
		if (!toast || paused || leaving) return;
		const timer = setTimeout(() => setLeaving(true), DISMISS_MS);
		return () => clearTimeout(timer);
	}, [toast, paused, leaving]);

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
						onPointerEnter={() => setHovered(true)}
						onPointerLeave={() => setHovered(false)}
						onFocus={(event) => {
							const from = event.relatedTarget;
							if (
								from instanceof HTMLElement &&
								!event.currentTarget.contains(from)
							)
								returnFocus.current = from;
							setFocused(true);
						}}
						onBlur={(event) => {
							if (!event.currentTarget.contains(event.relatedTarget))
								setFocused(false);
						}}
						onAnimationEnd={(event) => {
							if (leaving && event.target === event.currentTarget) remove();
						}}
						className={cx(
							"pointer-events-auto flex items-center gap-2 rounded-2xl bg-ink-950 px-[18px] py-[14px] text-sm text-white",
							leaving ? "toast-exit" : "toast-enter",
						)}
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
							onClick={close}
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
