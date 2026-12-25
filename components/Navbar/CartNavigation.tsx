export default function CartNavigation({
  items,
}: {
  items: Array<{ label: string; href: string }>;
}) {
  return (
    <nav className="page-container mb-4 flex flex-wrap gap-2 border-b border-line-subtle pb-4">
      {items.map((item) => (
        <a
          key={item.href}
          href={item.href}
          className="inline-flex items-center gap-2 rounded-full border border-line-subtle bg-card px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-line"
        >
          {item.label}
        </a>
      ))}
    </nav>
  );
}
