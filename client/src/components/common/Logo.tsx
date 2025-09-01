'use client';

import React, { useEffect, useState } from 'react';

import Image from 'next/image';
import Link from 'next/link';

type Props = {
  type?: 'colors' | 'text-colors' | 'text-white';
};

const Logo: React.FC<Props> = ({ type = 'text-colors' }) => {
  const [src, setSrc] = useState('logo_text--colors.svg');
  const [width, setWidth] = useState(139);

  useEffect(() => {
    setSrc((prev) => {
      if (type === 'colors') return 'logo--colors.svg';
      if (type === 'text-colors') return 'logo_text--colors.svg';
      if (type === 'text-white') return 'logo_text--white.svg';

      return prev;
    });
  }, [type]);

  useEffect(() => {
    if (type === 'colors') setWidth(65);
    if (type === 'text-colors') setWidth(139);
    if (type === 'text-white') setWidth(139);
  }, [type]);

  return (
    <Link href="/dashboard">
      <Image width={width} height={48} alt="logo" src={`/logos/${src}`} className="ml-10 relative" />
    </Link>
  );
};

export default Logo;
