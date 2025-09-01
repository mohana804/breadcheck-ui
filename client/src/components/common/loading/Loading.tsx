/* eslint-disable @next/next/no-img-element */
import React from 'react';

export default function Loading() {
  return (
    <div className="fixed top-0 left-0 right-0 bottom-0 flex items-center justify-center z-[10000] backdrop-brightness-90 select-none">
      <img src="/spinner.gif" alt="loading..." />
    </div>
  );
}
