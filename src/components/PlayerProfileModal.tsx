import { useEffect } from 'react';
import {
  Award,
  Crown,
  Disc3,
  History,
  ListMusic,
  Shield,
  Sparkles,
  Trophy,
  User,
  X,
} from 'lucide-react';
import { type PlayerProfile, type QueueItem } from '../data/jukeboxData';
import { formatPlayedAgo, type PlayedTrackItem } from '../data/playedHistory';
import { TrackSigil } from './TrackSigil';

interface PlayerProfileModalProps {
  profile: PlayerProfile | null;
  currentTrack: QueueItem | null;
  upcomingQueue: QueueItem[];
  playedHistory: PlayedTrackItem[];
  nowTimestamp: number;
  onClose: () => void;
}

export function PlayerProfileModal({
  profile,
  currentTrack,
  upcomingQueue,
  playedHistory,
  nowTimestamp,
  onClose,
}: PlayerProfileModalProps) {
  useEffect(() => {
    if (!profile) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [profile, onClose]);

  if (!profile) return null;

  const isCurrentlyPlaying =
    currentTrack !== null && currentTrack.requesterSeat === profile.seatNumber;

  const playerQueued = upcomingQueue
    .map((item, idx) => ({ item, rank: idx + 1 }))
    .filter(({ item }) => item.requesterSeat === profile.seatNumber);

  const playerPlayed = playedHistory.filter(
    (item) => item.requesterSeat === profile.seatNumber
  );

  const totalActivityCount =
    (isCurrentlyPlaying ? 1 : 0) + playerQueued.length + playerPlayed.length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#05060A]/82 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`${profile.name} 角色詳情頁`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg max-h-[86vh] bg-[#161924] border border-[#E5A94C]/38 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#D4B886]/16 bg-[#12151E] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <User className="w-5 h-5 text-[#E5A94C]" aria-hidden="true" />
            <h3 className="font-display text-lg font-bold text-[#F3EFE6]">
              角色詳情頁
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉角色詳情頁"
            className="w-9 h-9 rounded-lg bg-[#1C202E] hover:bg-[#262C3D] text-[#B8B2A6] hover:text-[#F3EFE6] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Identity Hero */}
          <div className="bg-[#11141C] border border-[#D4B886]/20 rounded-xl p-5 flex items-center gap-4">
            <div
              className="relative w-16 h-16 rounded-full flex items-center justify-center font-display text-2xl font-bold text-[#F3EFE6] border-2 border-[#E5A94C]/60 shadow-xl shrink-0"
              style={{ backgroundColor: profile.avatarTone }}
            >
              <span>{profile.initial}</span>
              <span className="absolute -right-1 -bottom-1 min-w-[24px] h-6 px-1.5 rounded-full bg-[#141720] border border-[#E5A94C] text-[#F0C475] font-numeric text-xs font-bold flex items-center justify-center">
                {profile.seatNumber}
              </span>
            </div>

            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="font-display text-xl font-bold text-[#F3EFE6] truncate">
                  {profile.name}
                </h4>
                {profile.isHost && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#E5A94C]/18 border border-[#E5A94C]/40 text-[11px] font-semibold text-[#F0C475]">
                    <Crown className="w-3 h-3" aria-hidden="true" />
                    房主
                  </span>
                )}
                {profile.isCurrentUser && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#34B37A]/16 border border-[#34B37A]/40 text-[11px] font-semibold text-[#6EE7B7]">
                    本人
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-[#B8B2A6]">
                <span className="font-numeric text-[#D4B886]">
                  {profile.seatNumber}號位
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-numeric">ID {profile.playerCode}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-[#E5A94C]">
                  <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                  {profile.rankTitle}
                </span>
              </div>
            </div>
          </div>

          {/* Stats Strip */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-[#11141C] border border-[#D4B886]/16 rounded-xl p-3.5 text-center">
              <div className="text-[11px] text-[#8E897F]">總場次</div>
              <div className="mt-1 font-numeric text-lg font-bold text-[#F3EFE6]">
                {profile.totalGames}
              </div>
            </div>
            <div className="bg-[#11141C] border border-[#D4B886]/16 rounded-xl p-3.5 text-center">
              <div className="text-[11px] text-[#8E897F] flex items-center justify-center gap-1">
                <Trophy className="w-3 h-3 text-[#E5A94C]" aria-hidden="true" />
                總勝率
              </div>
              <div className="mt-1 font-numeric text-lg font-bold text-[#E5A94C]">
                {profile.winRate}%
              </div>
            </div>
            <div className="bg-[#11141C] border border-[#D4B886]/16 rounded-xl p-3.5 text-center">
              <div className="text-[11px] text-[#8E897F] flex items-center justify-center gap-1">
                <Award className="w-3 h-3 text-[#D4B886]" aria-hidden="true" />
                MVP 次數
              </div>
              <div className="mt-1 font-numeric text-lg font-bold text-[#F3EFE6]">
                {profile.mvpCount}
              </div>
            </div>
          </div>

          {/* Favorite Roles & Bio */}
          <div className="bg-[#11141C] border border-[#D4B886]/16 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-[#8E897F] inline-flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-[#E5A94C]" aria-hidden="true" />
                拿手身分：
              </span>
              {profile.favoriteRoles.map((role) => (
                <span
                  key={role}
                  className="px-2.5 py-0.5 rounded-md bg-[#1C212F] border border-[#D4B886]/22 text-xs text-[#F3EFE6]"
                >
                  {role}
                </span>
              ))}
            </div>
            <p className="text-xs text-[#D8D3C8] leading-relaxed border-t border-[#D4B886]/12 pt-2.5">
              「{profile.bio}」
            </p>
          </div>

          {/* Current Room Song Activity */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h5 className="text-xs font-semibold text-[#D4B886] tracking-wide">
                本房點歌動態
              </h5>
              <span className="text-[11px] font-numeric text-[#8E897F]">
                共 {totalActivityCount} 筆紀錄
              </span>
            </div>

            {totalActivityCount === 0 ? (
              <div className="bg-[#11141C] border border-[#D4B886]/14 rounded-xl py-5 px-4 text-center text-xs text-[#8E897F]">
                此玩家目前在 72 小時內尚無點歌紀錄
              </div>
            ) : (
              <div className="bg-[#11141C] border border-[#D4B886]/16 rounded-xl divide-y divide-[#D4B886]/10 overflow-hidden">
                {isCurrentlyPlaying && currentTrack && (
                  <div className="px-3.5 py-2.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <TrackSigil
                        sigil={currentTrack.track.sigil}
                        accentHex={currentTrack.track.accentHex}
                        size="sm"
                      />
                      <span className="text-xs font-medium text-[#F3EFE6] truncate">
                        {currentTrack.track.title}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#E5A94C]/18 text-[#F0C475] text-[11px] font-medium shrink-0">
                      <Disc3 className="w-3 h-3 animate-vinyl-spin" aria-hidden="true" />
                      正在播放
                    </span>
                  </div>
                )}

                {playerQueued.map(({ item, rank }) => (
                  <div
                    key={item.queueId}
                    className="px-3.5 py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <TrackSigil
                        sigil={item.track.sigil}
                        accentHex={item.track.accentHex}
                        size="sm"
                      />
                      <span className="text-xs font-medium text-[#F3EFE6] truncate">
                        {item.track.title}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#1E2433] text-[#D4B886] text-[11px] font-numeric shrink-0">
                      <ListMusic className="w-3 h-3" aria-hidden="true" />
                      排隊第 {rank} 位
                    </span>
                  </div>
                ))}

                {playerPlayed.map((item) => (
                  <div
                    key={item.playedId}
                    className="px-3.5 py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <TrackSigil
                        sigil={item.track.sigil}
                        accentHex={item.track.accentHex}
                        size="sm"
                      />
                      <span className="text-xs font-medium text-[#D8D3C8] truncate">
                        {item.track.title}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#1A1E29] text-[#B8B2A6] text-[11px] shrink-0">
                      <History className="w-3 h-3" aria-hidden="true" />
                      已播 · {formatPlayedAgo(item.playedAt, nowTimestamp)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-[#D4B886]/16 bg-[#12151E] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-5 rounded-lg bg-[#222736] hover:bg-[#2C3346] border border-[#D4B886]/22 text-xs font-medium text-[#F3EFE6] transition-colors cursor-pointer"
          >
            關閉
          </button>
        </div>
      </div>
    </div>
  );
}
