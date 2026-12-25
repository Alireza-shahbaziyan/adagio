import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-colors outline-none select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outer)] disabled:pointer-events-none disabled:cursor-not-allowed disabled:border-[var(--action-disabled-border)] disabled:bg-[var(--action-disabled-bg)] disabled:text-[var(--action-disabled-fg)] disabled:opacity-100 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "border-action bg-action text-action-foreground hover:border-[var(--action-hover-bg)] hover:bg-[var(--action-hover-bg)] hover:text-[var(--action-hover-fg)] active:border-[var(--action-active-bg)] active:bg-[var(--action-active-bg)] active:text-[var(--action-active-fg)]",
        outline:
          "border-line bg-transparent text-card-foreground hover:border-[var(--action-secondary-hover-border)] hover:bg-[var(--action-secondary-hover-bg)] hover:text-[var(--action-secondary-hover-fg)]",
        secondary:
          "border-line bg-transparent text-card-foreground hover:border-[var(--action-secondary-hover-border)] hover:bg-[var(--action-secondary-hover-bg)] hover:text-[var(--action-secondary-hover-fg)]",
        ghost:
          "text-ink hover:bg-[var(--action-hover-bg)] hover:text-[var(--action-hover-fg)]",
        destructive:
          "border-[var(--feedback-error-border)] bg-[var(--feedback-error-surface)] text-[var(--feedback-error-fg)] hover:opacity-90",
        link: "h-auto rounded-none border-transparent p-0 text-link underline-offset-4 hover:text-link-hover hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2 has-data-[icon=inline-end]:pe-3 has-data-[icon=inline-start]:ps-3",
        xs: "h-7 gap-1 px-2.5 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1 px-3 text-xs [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-11 px-6 text-sm",
        icon: "size-10",
        "icon-xs": "size-6 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-9 [&_svg:not([class*='size-'])]:size-4",
        "icon-lg": "size-11 [&_svg:not([class*='size-'])]:size-5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
