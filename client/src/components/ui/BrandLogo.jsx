import React from 'react';
import Image from 'next/image';

export default function BrandLogo({
  width = 72,
  height = 48,
  priority = false,
  className = '',
}) {
  return (
    <Image
      src="/assets/aistudio/image_7910f4bf.png"
      alt="AthleteX logo"
      width={width}
      height={height}
      priority={priority}
      className={`block object-contain bg-black ${className}`}
    />
  );
}
