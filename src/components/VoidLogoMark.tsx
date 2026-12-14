import { useId } from 'react';

interface VoidLogoMarkProps {
  size?: number;
  className?: string;
}

/**
 * Exact 2D vector projection of the 3D chrome V emblem from VoidPhoneModel.ts
 * (createChromeVLogoMesh), preserving the exact 11-vertex silhouette, inner hollow
 * triangle, top-center split notch, and mirror-chrome specular bevel gradient.
 */
export function VoidLogoMark({ size = 24, className = '' }: VoidLogoMarkProps) {
  const uid = useId();
  const fillId = `${uid}-fill`;
  const rimId = `${uid}-rim`;
  const glossId = `${uid}-gloss`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={fillId} x1="16%" y1="6%" x2="84%" y2="96%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="30%" stopColor="#e4e9ef" />
          <stop offset="50%" stopColor="#8c949f" />
          <stop offset="68%" stopColor="#2e343d" />
          <stop offset="86%" stopColor="#9fa7b2" />
          <stop offset="100%" stopColor="#eef2f6" />
        </linearGradient>
        <linearGradient id={rimId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="52%" stopColor="#9aa2ad" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.85" />
        </linearGradient>
        <linearGradient id={glossId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="48%" stopColor="#ffffff" stopOpacity="0.0" />
        </linearGradient>
      </defs>

      <path
        d="M 8.7 11.4 L 49.2 11.4 L 56.85 27.6 L 36.6 27.6 L 60 71.7 L 83.4 27.6 L 63.15 27.6 L 70.8 11.4 L 111.3 11.4 L 62.03 108.6 L 57.97 108.6 Z"
        fill={`url(#${fillId})`}
        stroke={`url(#${rimId})`}
        strokeWidth="2.1"
        strokeLinejoin="miter"
      />
      <path
        d="M 11.8 13.4 L 47.9 13.4 L 53.7 25.6 L 33.4 25.6 L 60 75.8 L 86.6 25.6 L 66.3 25.6 L 72.1 13.4 L 108.2 13.4 L 60 104.2 Z"
        fill={`url(#${glossId})`}
      />
    </svg>
  );
}
