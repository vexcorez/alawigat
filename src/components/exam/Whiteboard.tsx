'use client';

import React from 'react';
import PortableWhiteboard from '@/components/whiteboard/PortableWhiteboard';

interface WhiteboardProps {
  isOpen: boolean;
  onClose: () => void;
  className?: string;
}

export default function Whiteboard({ isOpen, onClose }: WhiteboardProps) {
  return (
    <PortableWhiteboard
      isOpen={isOpen}
      onClose={onClose}
      storageKey="alawigat_practice_scratchpad_v2"
      title="Question Scratchpad"
    />
  );
}
