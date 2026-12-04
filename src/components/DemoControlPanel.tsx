import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Clock,
  Coins,
  FastForward,
  RotateCcw,
  SlidersHorizontal,
  UserPlus,
} from 'lucide-react';

interface DemoControlPanelProps {
  tokens: number;
  speedMultiplier: number;
  hasCurrentTrack: boolean;
  playedCount: number;
  onSetTokens: (amount: number) => void;
  onSetSpeed: (speed: number) => void;
  onJumpNearTrackEnd: () => void;
  onAdvancePlayedAge: (hours: number) => void;
  onSimulateOtherRequest: () => void;
  onResetDemo: () => void;
}

export function DemoControlPanel({
  tokens,
  speedMultiplier,
  hasCurrentTrack,
  playedCount,
  onSetTokens,
  onSetSpeed,
  onJumpNearTrackEnd,
  onAdvancePlayedAge,
  onSimulateOtherRequest,
  onResetDemo,
}: DemoControlPanelProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <aside
      aria-label="UE 演示控制台"
      className="fixed bottom-4 left-4 z-50 w-fit max-w-[310px]"
    >
      {!expanded ? (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="h-10 px-3.5 rounded-lg bg-[#141720]/94 hover:bg-[#1E2331] backdrop-blur-md border border-[#D4B886]/32 text-xs font-medium text-[#D4B886] flex items-center gap-2 shadow-xl transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#E5A94C]"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#E5A94C]" />
          <span>UE 演示面板</span>
          <ChevronUp className="w-3.5 h-3.5" />
        </button>
      ) : (
        <div className="w-[300px] bg-[#141720]/96 backdrop-blur-md border border-[#D4B886]/35 rounded-xl shadow-2xl overflow-hidden">
          {/* Header */}
          <button
            type="button"
            onClick={() => setExpanded(false)}
            className="w-full px-4 py-3 border-b border-[#D4B886]/16 bg-[#10131B] flex items-center justify-between text-left cursor-pointer hover:bg-[#181C28] transition-colors"
          >
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#E5A94C]" />
              <div>
                <div className="text-xs font-semibold text-[#F3EFE6]">UE 演示控制台</div>
                <div className="text-[10px] text-[#8E897F]">僅供簡報測試，非玩家操作區</div>
              </div>
            </div>
            <ChevronDown className="w-4 h-4 text-[#B8B2A6]" />
          </button>

          <div className="p-4 space-y-4">
            {/* Quick Token Presets */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] text-[#B8B2A6]">
                <span className="flex items-center gap-1.5">
                  <Coins className="w-3.5 h-3.5 text-[#E5A94C]" />
                  測試代幣餘額
                </span>
                <span className="font-numeric text-[#F3EFE6]">{tokens}</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { amount: 30, label: '30 (不足)' },
                  { amount: 120, label: '120 (標準)' },
                  { amount: 600, label: '600 (充裕)' },
                ].map((preset) => (
                  <button
                    key={preset.amount}
                    type="button"
                    onClick={() => onSetTokens(preset.amount)}
                    className={`h-8 px-2 rounded-md text-[11px] font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                      tokens === preset.amount
                        ? 'bg-[#E5A94C] text-[#111318] border-[#E5A94C] font-semibold'
                        : 'bg-[#1B202C] hover:bg-[#242A3A] text-[#D8D3C8] border-[#D4B886]/18'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Playback Speed & End-of-Track Test */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] text-[#B8B2A6]">
                <span className="flex items-center gap-1.5">
                  <FastForward className="w-3.5 h-3.5 text-[#E5A94C]" />
                  自動連播進度測試
                </span>
                <span className="font-numeric text-[#E5A94C]">{speedMultiplier}x</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {[1, 5].map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => onSetSpeed(spd)}
                    className={`h-8 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                      speedMultiplier === spd
                        ? 'bg-[#262C3D] text-[#F0C475] border-[#E5A94C]/60'
                        : 'bg-[#1B202C] hover:bg-[#242A3A] text-[#B8B2A6] border-[#D4B886]/18'
                    }`}
                  >
                    {spd === 1 ? '1x 正常速度' : '5x 加速播放'}
                  </button>
                ))}
              </div>
              <button
                type="button"
                disabled={!hasCurrentTrack}
                onClick={onJumpNearTrackEnd}
                className="w-full h-9 px-3 rounded-md bg-[#1D2332] hover:bg-[#272F42] disabled:opacity-40 disabled:cursor-not-allowed border border-[#D4B886]/22 text-xs text-[#F3EFE6] transition-colors cursor-pointer"
              >
                跳至本首結尾（餘 3 秒自動換下一首）
              </button>
            </div>

            {/* 72h Played History Expiration Test */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] text-[#B8B2A6]">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#E5A94C]" />
                  已播紀錄 72h 過期演示
                </span>
                <span className="font-numeric text-[#F3EFE6]">{playedCount} 首</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {[24, 72].map((hours) => (
                  <button
                    key={hours}
                    type="button"
                    disabled={playedCount === 0}
                    onClick={() => onAdvancePlayedAge(hours)}
                    className="h-8 px-2 rounded-md bg-[#1B202C] hover:bg-[#242A3A] disabled:opacity-40 disabled:cursor-not-allowed text-[#D8D3C8] border border-[#D4B886]/18 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap"
                  >
                    快進 +{hours} 小時
                  </button>
                ))}
              </div>
            </div>

            {/* Room Simulation & Reset */}
            <div className="pt-2 border-t border-[#D4B886]/14 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onSimulateOtherRequest}
                className="h-9 px-2.5 rounded-md bg-[#1B202C] hover:bg-[#242A3A] border border-[#D4B886]/18 text-[11px] text-[#D8D3C8] flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <UserPlus className="w-3.5 h-3.5 text-[#E5A94C]" />
                <span>模擬他位點歌</span>
              </button>

              <button
                type="button"
                onClick={onResetDemo}
                className="h-9 px-2.5 rounded-md bg-[#1B202C] hover:bg-[#242A3A] border border-[#D4B886]/18 text-[11px] text-[#D8D3C8] flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#B8B2A6]" />
                <span>重置演示</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
