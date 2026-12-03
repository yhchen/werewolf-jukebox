import { useState } from 'react';
import {
  Coins,
  Disc3,
  Lock,
  Music2,
  Plus,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  HERO_BG_IMAGE,
  formatTime,
  type QueueItem,
} from '../data/jukeboxData';

interface LobbyRoomProps {
  tokens: number;
  currentTrack: QueueItem | null;
  upcomingCount: number;
  elapsedSeconds: number;
  isMuted: boolean;
  audioUnlocked: boolean;
  onOpenJukebox: () => void;
  onOpenRecharge: () => void;
  onToggleMute: () => void;
}

export function LobbyRoom({
  tokens,
  currentTrack,
  upcomingCount,
  elapsedSeconds,
  isMuted,
  audioUnlocked,
  onOpenJukebox,
  onOpenRecharge,
  onToggleMute,
}: LobbyRoomProps) {
  const [bgFailed, setBgFailed] = useState(false);

  const progressPct =
    currentTrack && currentTrack.track.duration > 0
      ? Math.min(100, (elapsedSeconds / currentTrack.track.duration) * 100)
      : 0;

  return (
    <div className="relative w-full h-screen min-h-[540px] overflow-hidden bg-[#0A0C12] select-none flex items-center justify-center">
      {/* Aspect-locked stage (1922 x 1204) matching the real game lobby screenshot so interactive overlays stay pixel-aligned */}
      <div
        className="relative w-full max-w-[min(100vw,calc(100vh*1922/1204))] shadow-2xl overflow-hidden bg-[#0D0F14]"
        style={{ aspectRatio: '1922 / 1204' }}
      >
        {/* Updated Game Lobby Screenshot */}
        {!bgFailed ? (
          <img
            src={HERO_BG_IMAGE}
            alt="黎洛X遊戲大廳畫面"
            referrerPolicy="no-referrer"
            onError={() => setBgFailed(true)}
            className="w-full h-full object-fill block"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-b from-[#1A1D29] via-[#12151E] to-[#0B0D12]" />
        )}

        {/* LIVE TOKEN OVERLAY — Replaces the static gold coin value in the screenshot's top-left HUD bar */}
        <div
          className="absolute z-20 flex items-center justify-between gap-1 px-1.5 rounded bg-[#1B2030] border border-[#475272]/50"
          style={{
            left: '20.2%',
            top: '0.45%',
            width: '8.4%',
            height: '3.65%',
          }}
        >
          <div className="flex items-center gap-1 min-w-0">
            <Coins className="w-3.5 h-3.5 text-[#E5A94C] shrink-0" aria-hidden="true" />
            <span className="font-numeric text-[clamp(10px,1.05vw,15px)] font-bold text-[#F3EFE6] truncate">
              {tokens.toLocaleString()}
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenRecharge}
            aria-label="充值遊戲代幣"
            title="充值遊戲代幣"
            className="w-[clamp(16px,1.5vw,22px)] h-[clamp(16px,1.5vw,22px)] rounded-full bg-[#3A4462] hover:bg-[#E5A94C] text-[#F3EFE6] hover:text-[#111318] flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[#E5A94C]"
          >
            <Plus className="w-3 h-3" />
          </button>
        </div>

        {/* REAL 「音乐」 BUTTON HOTSPOT — Anchored directly over the screenshot's right-rail Music button */}
        <button
          type="button"
          onClick={onOpenJukebox}
          aria-label="開啟點歌系統"
          title="點擊進入點歌系統"
          className="group absolute z-20 rounded-xl flex flex-col items-center justify-center cursor-pointer transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A94C]"
          style={{
            left: '91.7%',
            top: '18.6%',
            width: '5.3%',
            height: '8.9%',
          }}
        >
          {/* Crisp interactive gold highlight ring around the real 「音乐」 icon */}
          <span
            className="absolute inset-0 rounded-xl border-2 border-[#E5A94C]/85 group-hover:border-[#F0C475] bg-[#E5A94C]/10 group-hover:bg-[#E5A94C]/20 shadow-[0_0_18px_rgba(229,169,76,0.42)] transition-all"
            aria-hidden="true"
          />
          <span className="sr-only">進入點歌界面</span>
        </button>

        {/* COMPACT NOW-PLAYING PANEL — Positioned in the clean top-left dark wall zone above Seat 12 (zero overlap with seats or character) */}
        <div
          className="absolute z-20 flex flex-col gap-1.5"
          style={{
            left: '1.2%',
            top: '5.8%',
            width: '15.4%',
            minWidth: '172px',
          }}
        >
          <div className="bg-[#12151E]/88 backdrop-blur-md border border-[#D4B886]/28 rounded-xl p-2.5 shadow-xl space-y-2">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={onOpenJukebox}
                className="flex items-center gap-1.5 min-w-0 text-left cursor-pointer group"
              >
                <Disc3
                  className={`w-4 h-4 text-[#E5A94C] shrink-0 ${
                    currentTrack ? 'animate-vinyl-spin' : ''
                  }`}
                />
                <span className="text-[11px] font-semibold text-[#E5A94C] group-hover:text-[#F0C475] whitespace-nowrap">
                  點歌播放中
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleMute}
                aria-label={isMuted || !audioUnlocked ? '開啟聲音' : '靜音'}
                title={isMuted || !audioUnlocked ? '開啟房間配樂' : '靜音'}
                className="w-7 h-7 rounded-md bg-[#1C212E] hover:bg-[#272E40] border border-[#D4B886]/20 text-[#F3EFE6] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                {isMuted || !audioUnlocked ? (
                  <VolumeX className="w-3.5 h-3.5 text-[#B8B2A6]" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-[#E5A94C]" />
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenJukebox}
              className="w-full text-left space-y-1.5 cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#E5A94C] rounded"
            >
              <div className="text-xs font-semibold text-[#F3EFE6] group-hover:text-[#F0C475] truncate transition-colors">
                {currentTrack ? currentTrack.track.title : '目前無播放歌曲'}
              </div>

              <div className="flex items-center justify-between gap-1 text-[10px] text-[#B8B2A6]">
                <span className="truncate">
                  {currentTrack
                    ? `${currentTrack.requesterSeat}號位 · ${currentTrack.requesterName}`
                    : '點擊選擇歌曲'}
                </span>
                {currentTrack && (
                  <span className="font-numeric shrink-0">
                    {formatTime(elapsedSeconds)}
                  </span>
                )}
              </div>

              <div className="h-1 w-full bg-[#242938] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#E5A94C] transition-[width] duration-300 ease-linear"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <div className="pt-0.5 flex items-center justify-between text-[10px] text-[#B8B2A6]">
                <span className="inline-flex items-center gap-1 text-[#D4B886] whitespace-nowrap">
                  <Lock className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                  不可切歌
                </span>
                <span className="text-[#E5A94C] font-medium whitespace-nowrap inline-flex items-center gap-1">
                  <Music2 className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                  點歌 ({upcomingCount} 待播)
                </span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
