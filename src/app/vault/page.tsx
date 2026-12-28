'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function VaultRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/analytics');
  }, [router]);

  return (
    <div className="p-12 text-center text-xs text-[var(--text-muted)] font-bold">
      Redirecting to Analytics Engine...
    </div>
  );
}
