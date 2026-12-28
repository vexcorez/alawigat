'use client';

import React from 'react';
import AppShell from '@/components/layout/AppShell';
import SettingsModal from '@/components/settings/SettingsModal';
import { useRouter } from 'next/navigation';

export default function SettingsPage() {
  const router = useRouter();

  return (
    <AppShell>
      <div className="flex-1 flex items-center justify-center p-4 min-h-[70vh]">
        <SettingsModal
          isOpen={true}
          onClose={() => router.back()}
        />
      </div>
    </AppShell>
  );
}
