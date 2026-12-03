import { useEffect } from 'react';
import { CheckCircle2, Coins, ListMusic, Lock, Music, X } from 'lucide-react';
import { SONG_COST, formatWaitEstimate } from '../data/jukeboxData';

export interface RequestSuccessInfo {
  queueId: string;
  songTitle: string;
  rank: number; // 0 means started playing immediately; 1+ means upcoming queue position
  estimatedWaitSeconds: number;
  remainingTokens: number;
}

interface RequestSuccessModalProps {
  info: RequestSuccessInfo | null;
  onClose: () => void;
  onViewQueue: () => void;
  onContinuePicking: () => void;
}

export function RequestSuccessModal({
  info,
  onClose,
  onViewQueue,
  onContinuePicking,
}: RequestSuccessModalProps) {
  useEffect(() => {
    if (!info) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [info, onClose]);

  if (!info) return null;

  const isImmediate = info.rank === 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#05060A]/82 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="點歌成功提示"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-[#161924] border border-[#E5A94C]/38 rounded-2xl shadow-2xl overflow-hidden">
        {/* Top Accent Header */}
        <div className="px-6 py-4 border-b border-[#D4B886]/16 bg-[#12151E] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-[#34B37A]" aria-hidden="true" />
            <h3 className="font-display text-lg font-bold text-[#F3EFE6]">點歌成功</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉成功提示"
            className="w-9 h-9 rounded-lg bg-[#1C202E] hover:bg-[#262C3D] text-[#B8B2A6] hover:text-[#F3EFE6] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {/* Song Title & Queue Rank Spotlight */}
          <div className="bg-[#11141C] border border-[#D4B886]/22 rounded-xl p-5 space-y-4">
            <div>
              <div className="text-xs text-[#B8B2A6]">已點播曲目</div>
              <div className="mt-1 font-display text-xl font-bold text-[#F3EFE6]">
                《{info.songTitle}》
              </div>
            </div>

            <div className="pt-3.5 border-t border-[#D4B886]/14 grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs text-[#B8B2A6]">當前排位</div>
                <div className="mt-1 font-numeric text-xl font-bold text-[#E5A94C]">
                  {isImmediate ? '正在播放' : `第 ${info.rank} 位`}
                </div>
                <div className="mt-0.5 text-[11px] text-[#8E897F] font-numeric">
                  {isImmediate ? '已立即開始播送' : formatWaitEstimate(info.estimatedWaitSeconds)}
                </div>
              </div>

              <div>
                <div className="text-xs text-[#B8B2A6]">代幣扣款</div>
                <div className="mt-1 font-numeric text-xl font-bold text-[#F3EFE6] flex items-center gap-1.5">
                  <Coins className="w-4 h-4 text-[#E5A94C]" aria-hidden="true" />
                  <span>-{SONG_COST}</span>
                </div>
                <div className="mt-0.5 text-[11px] text-[#8E897F] font-numeric">
                  剩餘 {info.remainingTokens.toLocaleString()} 代幣
                </div>
              </div>
            </div>
          </div>

          {/* Non-skippable rule clarity */}
          <div className="flex items-center gap-2 text-xs text-[#B8B2A6]">
            <Lock className="w-3.5 h-3.5 text-[#E5A94C] shrink-0" aria-hidden="true" />
            <span>點歌清單將依排隊順序自動播送，播放期間不允許切歌。</span>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#D4B886]/16 bg-[#12151E] flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onContinuePicking}
            className="h-11 px-4 rounded-lg bg-[#1C202E] hover:bg-[#262C3D] border border-[#D4B886]/18 text-xs font-medium text-[#D8D3C8] flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Music className="w-3.5 h-3.5" />
            <span>繼續點歌</span>
          </button>

          <button
            type="button"
            onClick={onViewQueue}
            className="h-11 px-5 rounded-lg bg-[#E5A94C] hover:bg-[#F0C475] text-[#111318] text-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <ListMusic className="w-4 h-4" />
            <span>查看當前排隊</span>
          </button>
        </div>
      </div>
    </div>
  );
}
