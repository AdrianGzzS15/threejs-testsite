import type { ComponentProps } from "react";
import { cx } from "class-variance-authority";

type ChipProps = Omit<ComponentProps<"button">, "aria-pressed"> & {
  pressed: boolean;
};

/** Toggle pill. Defaults to type="button"; pass type="submit" to work inside a GET form. */
export function Chip({ pressed, className, type = "button", children, ...rest }: ChipProps) {
  return (
    <button
      type={type}
      aria-pressed={pressed}
      className={cx(
        "inline-flex h-11 items-center rounded-full border px-5 text-[15px] font-medium transition-colors duration-150",
        "disabled:border-dashed disabled:border-ink-300 disabled:bg-white disabled:text-ink-450",
        pressed
          ? "border-ink-950 bg-ink-950 text-white"
          : "border-ink-300 bg-white text-ink-950 hover:border-ink-950",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
