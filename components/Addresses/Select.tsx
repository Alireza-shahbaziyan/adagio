import { ChevronDown } from "lucide-react";

export default function Select({
  className,
  children,
  disabled,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select
        disabled={disabled}
        className={`field-input appearance-none pe-9 ${className ?? ""}`}
        {...props}
      >
        {children}
      </select>
      <span
        className={`pointer-events-none absolute inset-y-0 end-3 flex items-center text-ink-secondary ${
          disabled ? "opacity-50" : ""
        }`}
      >
        <ChevronDown size={15} aria-hidden="true" />
      </span>
    </div>
  );
}
