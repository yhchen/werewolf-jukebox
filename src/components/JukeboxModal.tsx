import { useEffect, useMemo, useState } from 'react';
import {
  Clock,
  Coins,
  Disc3,
  History,
  ListMusic,
  Lock,
  Music,
  Plus,
  RotateCcw,
  Search,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  BUILTIN_MUSIC_LIBRARY,
  CATEGORY_FILTERS,
  SONG_COST,
  VINYL_COVER_IMAGE,
  formatTime,
  type MusicCategory,
  type MusicTrack,
  type QueueItem,
} from '../data/jukeboxData';
import {
  formatPlayedAgo,
  formatRemainingRetention,
  type PlayedTrackItem,
} from '../data/playedHistory';
import { RequesterAvatar } from './RequesterAvatar';
import { TrackSigil } from './TrackSigil';

export type JukeboxTab = 'queue' | 'played' | 'library';

interface JukeboxModalProps {
  isOpen: boolean;
  activeTab: JukeboxTab;
  tokens: number;
  currentTrack: QueueItem | null;
  upcomingQueue: QueueItem[];
  playedHistory: PlayedTrackItem[];
  elapsedSeconds: number;
  nowTimestamp: number;
  isMuted: boolean;
  volume: number;
  audioUnlocked: boolean;
  highlightedQueueId: string | null;
  suppressEscape?: boolean;
  onClose: () => void;
  onTabChange: (tab: JukeboxTab) => void;
  onRequestSong: (track: MusicTrack) => void;
  onSelectPlayer: (seatNumber: number, fallbackName: string) => void;
  onOpenRecharge: () => void;
  onToggleMute: () => void;
  onVolumeChange: (vol: number) => void;
}

export function JukeboxModal({
  isOpen,
  activeTab,
  tokens,
  currentTrack,
  upcomingQueue,
  playedHistory,
  elapsedSeconds,
  nowTimestamp,
  isMuted,
  volume,
  audioUnlocked,
  highlightedQueueId,
  suppressEscape = false,
  onClose,
  onTabChange,
  onRequestSong,
  onSelectPlayer,
  onOpenRecharge,
  onToggleMute,
  onVolumeChange,
}: JukeboxModalProps) {
  const [category, setCategory] = useState<MusicCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTrackId, setSelectedTrackId] = useState<string>(BUILTIN_MUSIC_LIBRARY[1].id);
  const [coverFailed, setCoverFailed] = useState(false);

  // Keyboard ESC closes jukebox unless a nested modal is active
  useEffect(() => {
    if (!isOpen || suppressEscape) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, suppressEscape, onClose]);

  const filteredTracks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return BUILTIN_MUSIC_LIBRARY.filter((track) => {
      const matchesCat = category === 'all' || track.category === category;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        track.title.toLowerCase().includes(q) ||
        track.subtitle.toLowerCase().includes(q) ||
        track.artist.toLowerCase().includes(q) ||
        track.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [category, searchQuery]);

  const selectedTrack = useMemo(
    () =>
      BUILTIN_MUSIC_LIBRARY.find((t) => t.id === selectedTrackId) ??
      filteredTracks[0] ??
      BUILTIN_MUSIC_LIBRARY[0],
    [selectedTrackId, filteredTracks]
  );

  if (!isOpen) return null;

  const progressPct =
    currentTrack && currentTrack.track.duration > 0
      ? Math.min(100, (elapsedSeconds / currentTrack.track.duration) * 100)
      : 0;

  const isInsufficient = tokens < SONG_COST;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-[#07080C]/78 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="黎洛X點歌系統"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-5xl h-[min(88vh,740px)] bg-[#141720] border border-[#D4B886]/28 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* MODAL HEADER */}
        <div className="px-5 sm:px-7 py-4 border-b border-[#D4B886]/16 flex flex-wrap items-center justify-between gap-4 bg-[#11141C]">
          {/* Title */}
          <div className="flex items-center gap-3 shrink-0">
            <Disc3 className="w-5 h-5 text-[#E5A94C]" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold tracking-wider text-[#F3EFE6] whitespace-nowrap">
              點歌系統
            </h2>
          </div>

          {/* Segmented View Switcher: 當前點歌 | 已播歌曲 | 選擇點歌 */}
          <div
            className="flex items-center gap-1 p-1 bg-[#0D0F14] border border-[#D4B886]/16 rounded-lg"
            role="tablist"
            aria-label="點歌介面分頁"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'queue'}
              onClick={() => onTabChange('queue')}
              className={`h-9 px-3.5 sm:px-4 rounded-md text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#E5A94C] ${
                activeTab === 'queue'
                  ? 'bg-[#222736] text-[#F3EFE6]'
                  : 'text-[#B8B2A6] hover:text-[#F3EFE6]'
              }`}
            >
              <ListMusic className="w-4 h-4" />
              <span>當前點歌</span>
              <span className="font-numeric text-xs text-[#E5A94C]">
                {upcomingQueue.length + (currentTrack ? 1 : 0)}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'played'}
              onClick={() => onTabChange('played')}
              className={`h-9 px-3.5 sm:px-4 rounded-md text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#E5A94C] ${
                activeTab === 'played'
                  ? 'bg-[#222736] text-[#F3EFE6]'
                  : 'text-[#B8B2A6] hover:text-[#F3EFE6]'
              }`}
            >
              <History className="w-4 h-4" />
              <span>已播歌曲</span>
              <span className="font-numeric text-xs text-[#E5A94C]">
                {playedHistory.length}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'library'}
              onClick={() => onTabChange('library')}
              className={`h-9 px-3.5 sm:px-4 rounded-md text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#E5A94C] ${
                activeTab === 'library'
                  ? 'bg-[#222736] text-[#F3EFE6]'
                  : 'text-[#B8B2A6] hover:text-[#F3EFE6]'
              }`}
            >
              <Music className="w-4 h-4" />
              <span>選擇點歌</span>
              <span className="font-numeric text-xs text-[#B8B2A6]">
                {BUILTIN_MUSIC_LIBRARY.length}
              </span>
            </button>
          </div>

          {/* Right: Token Balance + Close */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenRecharge}
              className="h-10 pl-3.5 pr-2.5 rounded-lg bg-[#1A1E29] hover:bg-[#222736] border border-[#D4B886]/25 flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#E5A94C]"
              title="點擊充值遊戲代幣"
            >
              <Coins className="w-4 h-4 text-[#E5A94C]" aria-hidden="true" />
              <span
                className={`font-numeric text-sm font-semibold ${
                  isInsufficient ? 'text-[#E05A4B]' : 'text-[#F3EFE6]'
                }`}
              >
                {tokens.toLocaleString()}
              </span>
              <span className="text-xs text-[#B8B2A6]">代幣</span>
              <span className="ml-0.5 w-6 h-6 rounded bg-[#E5A94C]/18 text-[#F0C475] flex items-center justify-center">
                <Plus className="w-3.5 h-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="關閉點歌系統"
              className="w-10 h-10 rounded-lg bg-[#1A1E29] hover:bg-[#262C3D] border border-[#D4B886]/18 text-[#B8B2A6] hover:text-[#F3EFE6] flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[#E5A94C]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* MODAL BODY */}
        {activeTab === 'queue' ? (
          <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-5 space-y-6">
            {/* NOW PLAYING PANEL — Strictly NO skip button */}
            <section aria-label="正在播放">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-[#D4B886] tracking-wide">
                  正在播放
                </h3>
                <div className="flex items-center gap-1.5 text-xs text-[#B8B2A6]">
                  <Lock className="w-3.5 h-3.5 text-[#E5A94C]" aria-hidden="true" />
                  <span>依序自動連播 · 不允許切歌</span>
                </div>
              </div>

              {currentTrack ? (
                <div className="bg-[#1A1E29] border border-[#D4B886]/22 rounded-xl p-5 flex flex-col md:flex-row items-center gap-6">
                  {/* Rotating Gothic Wolf Vinyl Artwork */}
                  <div className="relative w-28 h-28 sm:w-32 sm:h-32 shrink-0 rounded-full overflow-hidden border border-[#E5A94C]/40 bg-[#0D0F14] shadow-xl">
                    {!coverFailed ? (
                      <img
                        src={VINYL_COVER_IMAGE}
                        alt="正在播放黑膠唱片封面"
                        referrerPolicy="no-referrer"
                        onError={() => setCoverFailed(true)}
                        className="w-full h-full object-cover animate-vinyl-spin"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center animate-vinyl-spin">
                        <Disc3 className="w-12 h-12 text-[#E5A94C]" />
                      </div>
                    )}
                    <div className="absolute inset-0 m-auto w-5 h-5 rounded-full bg-[#141720] border border-[#D4B886]/50" />
                  </div>

                  {/* Track Metadata & Live Progress */}
                  <div className="flex-1 w-full min-w-0 space-y-3.5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <TrackSigil
                          sigil={currentTrack.track.sigil}
                          accentHex={currentTrack.track.accentHex}
                        />
                        <div className="min-w-0">
                          <h4 className="font-display text-xl sm:text-2xl font-bold text-[#F3EFE6] truncate">
                            {currentTrack.track.title}
                          </h4>
                          <div className="mt-1 flex items-center gap-2 text-xs text-[#B8B2A6]">
                            <span>{currentTrack.track.artist}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-numeric">
                              {formatTime(currentTrack.track.duration)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Audio Mute & Volume Control (Strictly NO skip control) */}
                      <div className="flex items-center gap-2.5 shrink-0">
                        <button
                          type="button"
                          onClick={onToggleMute}
                          aria-label={isMuted || !audioUnlocked ? '開啟聲音' : '靜音'}
                          className="h-9 px-3 rounded-lg bg-[#141720] hover:bg-[#242938] border border-[#D4B886]/20 text-xs text-[#F3EFE6] flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          {isMuted || !audioUnlocked ? (
                            <>
                              <VolumeX className="w-4 h-4 text-[#B8B2A6]" />
                              <span>{audioUnlocked ? '已靜音' : '點此出聲'}</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="w-4 h-4 text-[#E5A94C]" />
                              <span>聲音開啟</span>
                            </>
                          )}
                        </button>

                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.05}
                          value={isMuted ? 0 : volume}
                          onChange={(e) => onVolumeChange(Number(e.target.value))}
                          aria-label="音量調整"
                          className="w-20 accent-[#E5A94C] cursor-pointer hidden sm:block"
                        />
                      </div>
                    </div>

                    {/* Requester Avatar Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#D4B886]/12">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-[11px] text-[#8E897F] shrink-0">點歌人</span>
                        <RequesterAvatar
                          seatNumber={currentTrack.requesterSeat}
                          requesterName={currentTrack.requesterName}
                          size="md"
                          showName
                          onSelectPlayer={onSelectPlayer}
                        />
                      </div>
                      <span className="text-[11px] font-numeric text-[#8E897F] shrink-0">
                        點播時間 {currentTrack.requestedAt}
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-1.5">
                      <div className="h-2 w-full bg-[#0D0F14] rounded-full overflow-hidden border border-[#D4B886]/12">
                        <div
                          className="h-full bg-gradient-to-r from-[#C98B32] to-[#F0C475] transition-[width] duration-300 ease-linear"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-xs font-numeric text-[#B8B2A6]">
                        <span>{formatTime(elapsedSeconds)}</span>
                        <span>
                          剩餘 {formatTime(Math.max(0, currentTrack.track.duration - elapsedSeconds))} / 總長{' '}
                          {formatTime(currentTrack.track.duration)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-[#1A1E29] border border-[#D4B886]/20 rounded-xl p-8 text-center space-y-3">
                  <p className="font-display text-lg text-[#F3EFE6]">目前無正在播放的曲目</p>
                  <p className="text-sm text-[#B8B2A6]">
                    點擊下方按鈕挑選內置氛圍配樂，點播後將立即開始播放。
                  </p>
                </div>
              )}
            </section>

            {/* UPCOMING QUEUE LIST */}
            <section aria-label="當前待播清單">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-baseline gap-2.5">
                  <h3 className="text-sm font-semibold text-[#D4B886] tracking-wide">
                    待播排隊清單
                  </h3>
                  <span className="text-xs text-[#B8B2A6] font-numeric">
                    共 {upcomingQueue.length} 首依序等候
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onTabChange('library')}
                  className="h-10 px-5 rounded-lg bg-[#E5A94C] hover:bg-[#F0C475] text-[#111318] text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#F0C475]"
                >
                  <Music className="w-4 h-4" />
                  <span>選擇點歌</span>
                </button>
              </div>

              {upcomingQueue.length === 0 ? (
                <div className="bg-[#181C26] border border-[#D4B886]/15 rounded-xl py-10 px-6 text-center space-y-3">
                  <p className="text-sm text-[#F3EFE6]">目前沒有排隊中的下一首歌曲</p>
                  <p className="text-xs text-[#B8B2A6]">
                    現在點歌將直接排在第 1 位，待當前歌曲播畢後自動銜接播放。
                  </p>
                </div>
              ) : (
                <div className="bg-[#181C26] border border-[#D4B886]/18 rounded-xl divide-y divide-[#D4B886]/12 overflow-hidden">
                  {upcomingQueue.map((item, idx) => {
                    const rank = idx + 1;
                    const isHighlighted = item.queueId === highlightedQueueId;
                    return (
                      <div
                        key={item.queueId}
                        className={`px-4 sm:px-5 py-3.5 flex items-center justify-between gap-4 transition-colors ${
                          isHighlighted ? 'bg-[#E5A94C]/12' : 'hover:bg-[#1E2331]'
                        }`}
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="w-10 text-center shrink-0">
                            <span
                              className={`font-numeric text-base font-semibold ${
                                rank === 1 ? 'text-[#E5A94C]' : 'text-[#B8B2A6]'
                              }`}
                            >
                              {String(rank).padStart(2, '0')}
                            </span>
                            <div className="text-[10px] text-[#8E897F] whitespace-nowrap">
                              排位
                            </div>
                          </div>

                          <TrackSigil
                            sigil={item.track.sigil}
                            accentHex={item.track.accentHex}
                            size="sm"
                          />

                          <div className="min-w-0">
                            <div className="text-sm font-medium text-[#F3EFE6] truncate">
                              {item.track.title}
                            </div>
                            <div className="mt-0.5 text-xs text-[#B8B2A6] truncate">
                              {item.track.artist}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
                          <RequesterAvatar
                            seatNumber={item.requesterSeat}
                            requesterName={item.requesterName}
                            size="sm"
                            showName
                            onSelectPlayer={onSelectPlayer}
                          />

                          <div className="font-numeric text-xs text-[#D8D3C8] shrink-0">
                            {formatTime(item.track.duration)}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        ) : activeTab === 'played' ? (
          /* TAB 2: PLAYED SONGS HISTORY (72h Browser Cache) */
          <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-5 space-y-5">
            <section aria-label="已播歌曲清單">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="space-y-1">
                  <div className="flex items-baseline gap-2.5">
                    <h3 className="text-sm font-semibold text-[#D4B886] tracking-wide">
                      已播歌曲清單
                    </h3>
                    <span className="text-xs text-[#B8B2A6] font-numeric">
                      共 {playedHistory.length} 首（72 小時內）
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-[#8E897F]">
                    <Clock className="w-3.5 h-3.5 text-[#E5A94C]" aria-hidden="true" />
                    <span>紀錄緩存於瀏覽器，每首保留 72 小時後自動清除</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onTabChange('library')}
                  className="h-10 px-5 rounded-lg bg-[#E5A94C] hover:bg-[#F0C475] text-[#111318] text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#F0C475]"
                >
                  <Music className="w-4 h-4" />
                  <span>選擇點歌</span>
                </button>
              </div>

              {playedHistory.length === 0 ? (
                <div className="bg-[#181C26] border border-[#D4B886]/15 rounded-xl py-14 px-6 text-center space-y-3">
                  <History className="w-8 h-8 text-[#8E897F] mx-auto" aria-hidden="true" />
                  <p className="text-sm text-[#F3EFE6]">
                    目前沒有 72 小時內的已播歌曲紀錄
                  </p>
                  <p className="text-xs text-[#B8B2A6]">
                    曲目播放完畢後會自動記錄於此，超過 72 小時將自動消失。
                  </p>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => onTabChange('library')}
                      className="h-9 px-4 rounded-lg bg-[#262C3D] hover:bg-[#E5A94C] text-[#F3EFE6] hover:text-[#111318] border border-[#D4B886]/25 text-xs font-medium transition-colors cursor-pointer"
                    >
                      前往曲庫點歌
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-[#181C26] border border-[#D4B886]/18 rounded-xl divide-y divide-[#D4B886]/12 overflow-hidden">
                  {playedHistory.map((item, idx) => (
                    <div
                      key={item.playedId}
                      className="px-4 sm:px-5 py-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 sm:gap-4 hover:bg-[#1E2331] transition-colors"
                    >
                      <div className="flex items-center gap-3.5 min-w-0 flex-1">
                        <div className="w-8 text-center shrink-0">
                          <span className="font-numeric text-sm font-semibold text-[#8E897F]">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                        </div>

                        <TrackSigil
                          sigil={item.track.sigil}
                          accentHex={item.track.accentHex}
                          size="sm"
                        />

                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium text-[#F3EFE6] truncate">
                            {item.track.title}
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#B8B2A6]">
                            <span className="truncate">{item.track.artist}</span>
                            <span aria-hidden="true">·</span>
                            <span>{formatPlayedAgo(item.playedAt, nowTimestamp)}播畢</span>
                            <span className="font-numeric text-[11px] text-[#E5A94C]/90">
                              （{formatRemainingRetention(item.playedAt, nowTimestamp)}）
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 sm:gap-4 shrink-0 ml-auto">
                        <RequesterAvatar
                          seatNumber={item.requesterSeat}
                          requesterName={item.requesterName}
                          size="sm"
                          showName
                          onSelectPlayer={onSelectPlayer}
                        />

                        <span className="font-numeric text-xs text-[#B8B2A6] hidden md:inline shrink-0">
                          {formatTime(item.track.duration)}
                        </span>

                        <button
                          type="button"
                          onClick={() => onRequestSong(item.track)}
                          className="h-9 px-3.5 rounded-lg bg-[#262C3D] hover:bg-[#E5A94C] text-[#F3EFE6] hover:text-[#111318] border border-[#D4B886]/25 hover:border-[#E5A94C] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#E5A94C]"
                        >
                          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>再點一次</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        ) : (
          /* TAB 3: BUILT-IN MUSIC LIBRARY */
          <div className="flex-1 flex flex-col min-h-0">
            {/* Filter & Search Toolbar */}
            <div className="px-5 sm:px-7 py-3.5 border-b border-[#D4B886]/14 flex flex-wrap items-center justify-between gap-3 bg-[#161A24]">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:pb-0">
                {CATEGORY_FILTERS.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`h-9 px-3.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#E5A94C] ${
                      category === cat.id
                        ? 'bg-[#E5A94C] text-[#111318] font-semibold'
                        : 'bg-[#1D2230] text-[#B8B2A6] hover:text-[#F3EFE6]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64 shrink-0">
                <Search
                  className="w-4 h-4 text-[#8E897F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="搜尋曲名、風格或場景…"
                  className="w-full h-9 pl-9 pr-8 rounded-lg bg-[#0D0F14] border border-[#D4B886]/20 focus:border-[#E5A94C] text-xs text-[#F3EFE6] placeholder:text-[#78746B] outline-none transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="清除搜尋字詞"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-[#8E897F] hover:text-[#F3EFE6] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Scrollable Built-in Track List */}
            <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-4">
              {filteredTracks.length === 0 ? (
                <div className="py-16 text-center space-y-2">
                  <p className="text-sm text-[#F3EFE6]">找不到符合條件的內置曲目</p>
                  <button
                    type="button"
                    onClick={() => {
                      setCategory('all');
                      setSearchQuery('');
                    }}
                    className="text-xs text-[#E5A94C] hover:underline cursor-pointer"
                  >
                    顯示全部內置音樂
                  </button>
                </div>
              ) : (
                <div className="bg-[#181C26] border border-[#D4B886]/18 rounded-xl divide-y divide-[#D4B886]/12 overflow-hidden">
                  {filteredTracks.map((track) => {
                    const isSelected = selectedTrack?.id === track.id;

                    return (
                      <div
                        key={track.id}
                        onClick={() => setSelectedTrackId(track.id)}
                        className={`px-4 sm:px-5 py-3.5 flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                          isSelected ? 'bg-[#222838]' : 'hover:bg-[#1D2230]'
                        }`}
                      >
                        <div className="flex items-center gap-3.5 min-w-0 flex-1">
                          <TrackSigil sigil={track.sigil} accentHex={track.accentHex} />

                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-semibold text-[#F3EFE6] truncate">
                              {track.title}
                            </div>
                            <div className="mt-0.5 text-xs text-[#B8B2A6] truncate">
                              {track.artist}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-5 shrink-0">
                          <span className="font-numeric text-xs text-[#B8B2A6] whitespace-nowrap">
                            {formatTime(track.duration)}
                          </span>

                          {/* Direct Request Button (Never disabled so insufficient tokens pops up Recharge Modal!) */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedTrackId(track.id);
                              onRequestSong(track);
                            }}
                            className={`h-10 px-5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#E5A94C] ${
                              isSelected
                                ? 'bg-[#E5A94C] hover:bg-[#F0C475] text-[#111318]'
                                : 'bg-[#262C3D] hover:bg-[#E5A94C] text-[#F3EFE6] hover:text-[#111318] border border-[#D4B886]/25 hover:border-[#E5A94C]'
                            }`}
                          >
                            <Music className="w-3.5 h-3.5" />
                            <span>點歌</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Sticky Bottom Confirmation & Playback Bar */}
            <div className="px-5 sm:px-7 py-3.5 border-t border-[#D4B886]/18 bg-[#11141C] flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="text-xs text-[#B8B2A6]">
                  已選曲目 · 單次點播消耗{' '}
                  <span className="font-numeric text-[#E5A94C] font-semibold">
                    {SONG_COST} 遊戲代幣
                  </span>
                  {isInsufficient && (
                    <span className="ml-2 text-[#E05A4B] font-medium">
                      （餘額不足，點擊將提示充值）
                    </span>
                  )}
                </div>
                <div className="mt-0.5 text-sm font-semibold text-[#F3EFE6] truncate">
                  {selectedTrack ? `《${selectedTrack.title}》` : '請選擇曲目'}
                  <span className="ml-2 text-xs font-normal text-[#B8B2A6] font-numeric">
                    點播後預計排位：
                    {currentTrack
                      ? `第 ${upcomingQueue.length + 1} 位`
                      : '立即播放（第 1 位）'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => onTabChange('queue')}
                  className="h-11 px-4 rounded-lg bg-[#1A1E29] hover:bg-[#242938] border border-[#D4B886]/20 text-xs font-medium text-[#D8D3C8] transition-colors cursor-pointer whitespace-nowrap"
                >
                  返回隊列
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (selectedTrack) onRequestSong(selectedTrack);
                  }}
                  className="h-11 px-6 rounded-lg bg-[#E5A94C] hover:bg-[#F0C475] text-[#111318] text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shadow-lg focus-visible:outline-2 focus-visible:outline-[#F0C475]"
                >
                  <Music className="w-4 h-4" />
                  <span>確認點歌</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
