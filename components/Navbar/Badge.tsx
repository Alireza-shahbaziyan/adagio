export function Badge({ count }: { count: number }) {
  if (!count || count <= 0) return null;
  return (
    <span
      aria-hidden="true"
      className="absolute -end-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-action px-1 text-[10px] font-bold leading-none text-action-foreground"
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}
