import { useEffect } from 'react';
import { Coins, ListMusic, Lock, X } from 'lucide-react';
import { SONG_COST, formatTime, type MusicTrack } from '../data/jukeboxData';
import { TrackSigil } from './TrackSigil';

interface RequestConfirmModalProps {
  track: MusicTrack | null;
  queuedCount: number;
  tokens: number;
  onCancel: () => void;
  onConfirm: (track: MusicTrack) => void;
}

export function RequestConfirmModal({
  track,
  queuedCount,
  tokens,
  onCancel,
  onConfirm,
}: RequestConfirmModalProps) {
  useEffect(() => {
    if (!track) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [track, onCancel]);

  if (!track) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#05060A]/82 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="確認點歌"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="w-full max-w-md bg-[#161924] border border-[#E5A94C]/36 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#D4B886]/16 bg-[#12151E] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Coins className="w-5 h-5 text-[#E5A94C]" aria-hidden="true" />
            <h3 className="font-display text-lg font-bold text-[#F3EFE6]">確認點歌</h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="關閉確認視窗"
            className="w-9 h-9 rounded-lg bg-[#1C202E] hover:bg-[#262C3D] text-[#B8B2A6] hover:text-[#F3EFE6] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Primary Confirmation Prompt */}
          <div className="space-y-2">
            <p className="font-display text-lg font-bold text-[#F3EFE6] leading-snug">
              確定消費{' '}
              <span className="font-numeric text-[#E5A94C]">{SONG_COST}</span> 點券點「
              {track.title}」？
            </p>
            <p className="text-sm text-[#D8D3C8] flex items-center gap-2">
              <ListMusic className="w-4 h-4 text-[#E5A94C] shrink-0" aria-hidden="true" />
              <span>
                當前正在排隊歌曲{' '}
                <span className="font-numeric font-semibold text-[#F0C475]">
                  {queuedCount}
                </span>{' '}
                首
              </span>
            </p>
          </div>

          {/* Selected Song Summary Card (Icon + Title + Artist + Duration) */}
          <div className="bg-[#11141C] border border-[#D4B886]/20 rounded-xl p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <TrackSigil sigil={track.sigil} accentHex={track.accentHex} />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#F3EFE6] truncate">
                  {track.title}
                </div>
                <div className="mt-0.5 text-xs text-[#B8B2A6] truncate">
                  {track.artist}
                </div>
              </div>
            </div>
            <span className="font-numeric text-xs text-[#D8D3C8] shrink-0">
              {formatTime(track.duration)}
            </span>
          </div>

          {/* Balance & Rule Row */}
          <div className="flex items-center justify-between text-xs text-[#B8B2A6]">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-[#E5A94C]" aria-hidden="true" />
              依序播放，不允許切歌
            </span>
            <span className="font-numeric">
              當前餘額：
              <span
                className={`font-semibold ${
                  tokens < SONG_COST ? 'text-[#E05A4B]' : 'text-[#F3EFE6]'
                }`}
              >
                {tokens.toLocaleString()}
              </span>
            </span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-[#D4B886]/16 bg-[#12151E] flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="h-11 px-5 rounded-lg bg-[#1C202E] hover:bg-[#262C3D] border border-[#D4B886]/18 text-xs font-medium text-[#D8D3C8] transition-colors cursor-pointer whitespace-nowrap"
          >
            取消
          </button>
          <button
            type="button"
            onClick={() => onConfirm(track)}
            className="h-11 px-6 rounded-lg bg-[#E5A94C] hover:bg-[#F0C475] text-[#111318] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shadow-lg focus-visible:outline-2 focus-visible:outline-[#F0C475]"
          >
            確定
          </button>
        </div>
      </div>
    </div>
  );
}
