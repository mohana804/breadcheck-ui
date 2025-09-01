'use client';

import { useEffect } from 'react';

import { useRouter } from 'next/navigation';

// import { mapSelectionObjs } from '@/utils/selection';

export default function App() {
  const router = useRouter();
  // mapSelectionObjs();
  useEffect(() => {
    router.push('/dashboard');
  }, []); //  eslint-disable-line

  return <></>;
}
