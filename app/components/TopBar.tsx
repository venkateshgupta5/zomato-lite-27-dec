import Link from "next/link";

export default function TopBar() {
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-card/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-5">
        <Link href="/" className="flex items-baseline gap-0.5">
          <span className="text-2xl font-extrabold tracking-tight text-brand">
            zomato
          </span>
          <span className="text-sm font-semibold text-muted">lite</span>
        </Link>
        <span className="text-xs text-faint">Sector 32, Ludhiana</span>
      </div>
    </header>
  );
}
