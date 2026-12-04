import { Logo } from "@/components/brand/Logo";

export function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-8 sm:flex-row sm:items-center sm:px-6">
        <Logo />
        <p className="text-sm text-text-muted">
          CSE 3250 · Group 05 · Shahjalal University of Science and Technology
        </p>
      </div>
    </footer>
  );
}
