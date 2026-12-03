import type { MusicTrack } from '../data/jukeboxData';

interface TrackSigilProps {
  sigil: MusicTrack['sigil'];
  accentHex: string;
  size?: 'sm' | 'md';
}

export function TrackSigil({ sigil, accentHex, size = 'md' }: TrackSigilProps) {
  const dim = size === 'sm' ? 'w-10 h-10 rounded-lg' : 'w-11 h-11 rounded-lg';
  const iconDim = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';

  return (
    <div
      className={`${dim} relative shrink-0 flex items-center justify-center bg-[#12151D] border border-[#D4B886]/28 overflow-hidden shadow-inner`}
      style={{
        backgroundImage: `radial-gradient(circle at 30% 25%, ${accentHex}30 0%, rgba(18, 21, 29, 0.95) 72%)`,
      }}
      aria-hidden="true"
    >
      {/* Subtle vinyl disc grooves inside the song cover icon */}
      <svg className="absolute inset-0 w-full h-full opacity-40" viewBox="0 0 44 44" fill="none">
        <circle cx="22" cy="22" r="17" stroke={accentHex} strokeWidth="0.75" strokeOpacity="0.6" />
        <circle cx="22" cy="22" r="12.5" stroke="#D4B886" strokeWidth="0.5" strokeOpacity="0.35" />
      </svg>

      {/* Center thematic song icon */}
      <svg
        className={`${iconDim} relative z-10`}
        viewBox="0 0 24 24"
        fill="none"
        stroke={accentHex}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {sigil === 'moon' && (
          <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
        )}
        {sigil === 'fang' && (
          <>
            <path d="M5 7l3.5 11L12 10l3.5 8L19 7" />
            <path d="M4 7h16" />
          </>
        )}
        {sigil === 'lantern' && (
          <>
            <path d="M9 4h6" />
            <path d="M8 8h8l1 9H7l1-9Z" />
            <path d="M12 11v3" />
            <path d="M9 20h6" />
          </>
        )}
        {sigil === 'eye' && (
          <>
            <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
            <circle cx="12" cy="12" r="2.5" />
          </>
        )}
        {sigil === 'chalice' && (
          <>
            <path d="M7 4h10v4a5 5 0 0 1-10 0V4Z" />
            <path d="M12 13v6" />
            <path d="M8 19h8" />
          </>
        )}
        {sigil === 'shield' && (
          <>
            <path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3Z" />
            <path d="M12 8v6" />
          </>
        )}
        {sigil === 'flame' && (
          <path d="M12 3c2.5 3.2 5 5.5 5 9.2A5 5 0 1 1 7 12.2C7 9.5 8.8 7 10 5.5c.3 1.4 1.3 2.2 2 2.5 0-2-.4-3.3 0-5Z" />
        )}
        {sigil === 'vinyl' && (
          <>
            <circle cx="12" cy="12" r="7.5" />
            <circle cx="12" cy="12" r="2.2" />
          </>
        )}
      </svg>

      {/* Subtle corner music-note indicator */}
      <svg
        className="w-2.5 h-2.5 absolute bottom-1 right-1 opacity-75"
        viewBox="0 0 16 16"
        fill="none"
        stroke="#F0C475"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M6 12V4l7-1.5v8" />
        <circle cx="4.5" cy="12" r="1.5" />
        <circle cx="11.5" cy="10.5" r="1.5" />
      </svg>
    </div>
  );
}
