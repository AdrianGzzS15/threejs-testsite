import type { ComponentProps } from "react";
import { cx,cva, type VariantProps } from "class-variance-authority";
import { Icon } from "./Icon";



const fieldVariants = cva(
  "w-full appearance-none border border-ink-300 bg-white pl-4 pr-11 text-[15px] text-ink-950 transition-colors duration-150 hover:border-ink-950",
  {
    variants: {
      fieldSize: {
        sm: "h-11 rounded-sm",
        md: "h-12 rounded-sm",
        lg: "h-[52px] rounded-[14px]",
      },
    },
    defaultVariants: { fieldSize: "md" },
  },
);

type SelectProps = ComponentProps<"select"> & VariantProps<typeof fieldVariants> & {
  id: string;
  label: string;
  options: { value: string; label: string }[];
  labelClassName?: string;
};


/** Native select with a visible label. */
export function Select({ id, label, options, className, fieldSize, labelClassName, ...rest }: SelectProps) {
  return (
    <div className={cx("flex flex-col gap-2", className)}>
      <label htmlFor={id} className={labelClassName}>
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          className={fieldVariants({fieldSize})}
          {...rest}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <Icon
          name="chevron-down"
          size={18}
          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ink-950"
        />
      </div>
    </div>
  );
}
