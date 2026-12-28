import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function AlawiAIAnnouncement() {
  return (
    <Link
      href="/diagnostic"
      aria-label="Start adaptive diagnostic"
      className="nb-btn inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-lg bg-[var(--warm)] text-[#0D120F] font-mono text-[11px] font-extrabold uppercase tracking-wider"
    >
      <span>[ NEW ]</span>
      <span>12-Q Adaptive Diagnostic</span>
      <ArrowRight className="w-3.5 h-3.5" />
    </Link>
  );
}
