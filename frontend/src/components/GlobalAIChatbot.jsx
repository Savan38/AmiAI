'use client';

import { useEffect, useState } from 'react';

import { CampusChatbot } from '@/components/CampusChatbot';

export default function GlobalAIChatbot() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return <CampusChatbot />;
}