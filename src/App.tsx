import { useCallback, useEffect, useRef, useState } from 'react';
import { ambientSynth } from './audio/ambientSynth';
import { DemoControlPanel } from './components/DemoControlPanel';
import { JukeboxModal, type JukeboxTab } from './components/JukeboxModal';
import { LobbyRoom } from './components/LobbyRoom';
import { PlayerProfileModal } from './components/PlayerProfileModal';
import { RechargeModal } from './components/RechargeModal';
import { RequestConfirmModal } from './components/RequestConfirmModal';
import {
  RequestSuccessModal,
  type RequestSuccessInfo,
} from './components/RequestSuccessModal';
import {
  BUILTIN_MUSIC_LIBRARY,
  CURRENT_PLAYER,
  INITIAL_TOKENS,
  ROOM_SEATS,
  SONG_COST,
  createInitialQueue,
  getPlayerProfileBySeat,
  type MusicTrack,
  type PlayerProfile,
  type QueueItem,
} from './data/jukeboxData';
import {
  appendPlayedTrack,
  createInitialPlayedHistory,
  loadPlayedHistory,
  pruneExpiredPlayedHistory,
  savePlayedHistory,
  shiftPlayedHistoryAge,
  type PlayedTrackItem,
} from './data/playedHistory';

export default function App() {
  const initialData = useRef(createInitialQueue());

  const [tokens, setTokens] = useState<number>(INITIAL_TOKENS);
  const [currentTrack, setCurrentTrack] = useState<QueueItem | null>(
    initialData.current.currentTrack
  );
  const [upcomingQueue, setUpcomingQueue] = useState<QueueItem[]>(
    initialData.current.upcomingQueue
  );
  const [playedHistory, setPlayedHistory] = useState<PlayedTrackItem[]>(() =>
    loadPlayedHistory()
  );
  const [nowTimestamp, setNowTimestamp] = useState<number>(() => Date.now());
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(28);

  // Audio controls
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(0.42);
  const [audioUnlocked, setAudioUnlocked] = useState<boolean>(false);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1);

  // UI view & modal state
  const [isJukeboxOpen, setIsJukeboxOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<JukeboxTab>('queue');
  const [trackPendingConfirm, setTrackPendingConfirm] = useState<MusicTrack | null>(null);
  const [isRechargeOpen, setIsRechargeOpen] = useState<boolean>(false);
  const [pendingTrackForRecharge, setPendingTrackForRecharge] =
    useState<MusicTrack | null>(null);
  const [successInfo, setSuccessInfo] = useState<RequestSuccessInfo | null>(null);
  const [highlightedQueueId, setHighlightedQueueId] = useState<string | null>(null);
  const [selectedPlayerProfile, setSelectedPlayerProfile] =
    useState<PlayerProfile | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const upcomingRef = useRef(upcomingQueue);
  upcomingRef.current = upcomingQueue;

  const playedHistoryRef = useRef(playedHistory);
  playedHistoryRef.current = playedHistory;

  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3400);
  }, []);

  // Ensure Web Audio unlocks cleanly on user interaction
  const unlockAudio = useCallback(
    (trackToStart?: MusicTrack | null) => {
      const target = trackToStart !== undefined ? trackToStart : currentTrack?.track ?? null;
      ambientSynth.unlockAndStart(target);
      setAudioUnlocked(true);
    },
    [currentTrack]
  );

  // Sync synth track whenever currentTrack changes
  useEffect(() => {
    if (!audioUnlocked) return;
    if (currentTrack) {
      ambientSynth.playTrack(currentTrack.track);
    } else {
      ambientSynth.stop();
    }
  }, [currentTrack, audioUnlocked]);

  useEffect(() => {
    ambientSynth.setMuted(isMuted);
  }, [isMuted]);

  useEffect(() => {
    ambientSynth.setVolume(volume);
  }, [volume]);

  useEffect(() => {
    ambientSynth.setSpeedMultiplier(speedMultiplier);
  }, [speedMultiplier]);

  useEffect(() => {
    return () => {
      ambientSynth.stop();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Sequential playback timer — keeps updater pure
  useEffect(() => {
    if (!currentTrack) return;

    const tickMs = 250;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + (tickMs / 1000) * speedMultiplier);
    }, tickMs);

    return () => window.clearInterval(timer);
  }, [currentTrack, speedMultiplier]);

  // Persist played songs history to browser cache whenever it changes
  useEffect(() => {
    savePlayedHistory(playedHistory);
  }, [playedHistory]);

  // Periodically refresh current clock & auto-prune played songs older than 72 hours
  useEffect(() => {
    const timer = window.setInterval(() => {
      const now = Date.now();
      setNowTimestamp(now);
      setPlayedHistory((prev) => {
        const next = pruneExpiredPlayedHistory(prev, now);
        return next.length === prev.length ? prev : next;
      });
    }, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  // Automatically advance to the next queued track once current track finishes
  useEffect(() => {
    if (!currentTrack) return;
    if (elapsedSeconds < currentTrack.track.duration) return;

    const now = Date.now();
    const finishedTrack = currentTrack;
    const nextQueue = upcomingRef.current;

    setElapsedSeconds(0);
    setNowTimestamp(now);
    setPlayedHistory((prev) => appendPlayedTrack(prev, finishedTrack, now));

    if (nextQueue.length > 0) {
      const [nextItem, ...rest] = nextQueue;
      setCurrentTrack(nextItem);
      setUpcomingQueue(rest);
      ambientSynth.playTrackTransitionChime();
      showToast(
        `自動連播下一首：《${nextItem.track.title}》（${nextItem.requesterSeat}號位 ${nextItem.requesterName}）`
      );
    } else {
      setCurrentTrack(null);
      ambientSynth.stop();
      showToast('當前點歌列表已全部播放完畢，已自動收錄至已播歌曲');
    }
  }, [elapsedSeconds, currentTrack, showToast]);

  const handleToggleMute = useCallback(() => {
    if (!audioUnlocked) {
      setIsMuted(false);
      unlockAudio();
      return;
    }
    setIsMuted((prev) => !prev);
  }, [audioUnlocked, unlockAudio]);

  const handleVolumeChange = useCallback(
    (vol: number) => {
      setVolume(vol);
      if (!audioUnlocked) {
        unlockAudio();
      }
      if (vol > 0 && isMuted) {
        setIsMuted(false);
      } else if (vol === 0 && !isMuted) {
        setIsMuted(true);
      }
    },
    [audioUnlocked, isMuted, unlockAudio]
  );

  const handleOpenJukebox = useCallback(() => {
    if (!audioUnlocked) {
      unlockAudio();
    }
    setActiveTab('queue');
    setIsJukeboxOpen(true);
  }, [audioUnlocked, unlockAudio]);

  const handleOpenRechargeManual = useCallback(() => {
    setPendingTrackForRecharge(null);
    setIsRechargeOpen(true);
  }, []);

  const handleSelectPlayer = useCallback(
    (seatNumber: number, fallbackName: string) => {
      setSelectedPlayerProfile(getPlayerProfileBySeat(seatNumber, fallbackName));
    },
    []
  );

  // Step 1: Clicking "點歌" opens the confirmation dialog first
  const handleInitiateRequest = useCallback(
    (track: MusicTrack) => {
      if (!audioUnlocked) {
        unlockAudio();
      }
      setTrackPendingConfirm(track);
    },
    [audioUnlocked, unlockAudio]
  );

  // Step 2: Confirming in dialog -> check 60 tokens -> Recharge prompt OR Deduct + Success modal with rank & title
  const handleConfirmRequestSong = useCallback(
    (track: MusicTrack) => {
      setTrackPendingConfirm(null);
      if (!audioUnlocked) {
        unlockAudio();
      }

      if (tokens < SONG_COST) {
        ambientSynth.playErrorChime();
        setPendingTrackForRecharge(track);
        setIsRechargeOpen(true);
        return;
      }

      const nextBalance = tokens - SONG_COST;
      setTokens(nextBalance);
      ambientSynth.playCoinDeductSound();

      const now = new Date();
      const timeLabel = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;

      const newItem: QueueItem = {
        queueId: `req-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        track,
        requesterSeat: CURRENT_PLAYER.seatNumber,
        requesterName: CURRENT_PLAYER.name,
        isCurrentUser: true,
        requestedAt: timeLabel,
      };

      if (!currentTrack) {
        setCurrentTrack(newItem);
        setElapsedSeconds(0);
        setHighlightedQueueId(null);
        setSuccessInfo({
          queueId: newItem.queueId,
          songTitle: track.title,
          rank: 0,
          estimatedWaitSeconds: 0,
          remainingTokens: nextBalance,
        });
      } else {
        const remainingCurrent = Math.max(0, currentTrack.track.duration - elapsedSeconds);
        const queuedDuration = upcomingQueue.reduce((sum, q) => sum + q.track.duration, 0);
        const newRank = upcomingQueue.length + 1;

        setUpcomingQueue((prev) => [...prev, newItem]);
        setHighlightedQueueId(newItem.queueId);
        setSuccessInfo({
          queueId: newItem.queueId,
          songTitle: track.title,
          rank: newRank,
          estimatedWaitSeconds: remainingCurrent + queuedDuration,
          remainingTokens: nextBalance,
        });
      }
    },
    [audioUnlocked, unlockAudio, tokens, currentTrack, elapsedSeconds, upcomingQueue]
  );

  const handleRecharge = useCallback((addedTokens: number) => {
    setTokens((prev) => prev + addedTokens);
    ambientSynth.playCoinDeductSound();
  }, []);

  const handleResumeRequestAfterRecharge = useCallback(
    (track: MusicTrack) => {
      setIsRechargeOpen(false);
      setPendingTrackForRecharge(null);
      handleConfirmRequestSong(track);
    },
    [handleConfirmRequestSong]
  );

  // UE Demo Presenter Helpers
  const handleJumpNearTrackEnd = useCallback(() => {
    if (!currentTrack) return;
    setElapsedSeconds(Math.max(0, currentTrack.track.duration - 3));
    showToast('已跳至本首最後 3 秒，即將示範自動依序換曲');
  }, [currentTrack, showToast]);

  const handleSimulateOtherRequest = useCallback(() => {
    const otherSeats = ROOM_SEATS.filter((s) => !s.isEmpty && !s.isCurrentUser);
    const seat = otherSeats[Math.floor(Math.random() * otherSeats.length)];
    const track =
      BUILTIN_MUSIC_LIBRARY[Math.floor(Math.random() * BUILTIN_MUSIC_LIBRARY.length)];

    const newItem: QueueItem = {
      queueId: `sim-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      track,
      requesterSeat: seat.seatNumber,
      requesterName: seat.name,
      isCurrentUser: false,
      requestedAt: '剛剛',
    };

    if (!currentTrack) {
      setCurrentTrack(newItem);
      setElapsedSeconds(0);
      showToast(`${seat.seatNumber}號位 ${seat.name} 點播了《${track.title}》並開始播放`);
    } else {
      const nextRank = upcomingQueue.length + 1;
      setUpcomingQueue((prev) => [...prev, newItem]);
      showToast(
        `${seat.seatNumber}號位 ${seat.name} 點播了《${track.title}》（排位第 ${nextRank} 位）`
      );
    }
  }, [currentTrack, upcomingQueue.length, showToast]);

  const handleAdvancePlayedAge = useCallback(
    (hours: number) => {
      const now = Date.now();
      const prev = playedHistoryRef.current;
      const next = shiftPlayedHistoryAge(prev, hours, now);
      const removedCount = prev.length - next.length;
      setNowTimestamp(now);
      setPlayedHistory(next);
      if (removedCount > 0) {
        showToast(
          `已模擬快進 ${hours} 小時，自動清除 ${removedCount} 首超過 72 小時的已播歌曲`
        );
      } else {
        showToast(`已模擬快進 ${hours} 小時（尚無已播歌曲超過 72 小時）`);
      }
    },
    [showToast]
  );

  const handleResetDemo = useCallback(() => {
    const now = Date.now();
    const fresh = createInitialQueue();
    setTokens(INITIAL_TOKENS);
    setCurrentTrack(fresh.currentTrack);
    setUpcomingQueue(fresh.upcomingQueue);
    setPlayedHistory(createInitialPlayedHistory(now));
    setNowTimestamp(now);
    setElapsedSeconds(28);
    setSpeedMultiplier(1);
    setHighlightedQueueId(null);
    setSelectedPlayerProfile(null);
    setTrackPendingConfirm(null);
    setSuccessInfo(null);
    setPendingTrackForRecharge(null);
    setIsRechargeOpen(false);
    showToast('已重置《黎洛X》點歌演示狀態');
  }, [showToast]);

  return (
    <div className="relative min-h-screen w-full bg-[#0D0F14] text-[#F3EFE6] overflow-hidden">
      {/* Main 「黎洛X」 Offline Werewolf Room Lobby */}
      <LobbyRoom
        tokens={tokens}
        currentTrack={currentTrack}
        upcomingCount={upcomingQueue.length}
        elapsedSeconds={elapsedSeconds}
        isMuted={isMuted}
        audioUnlocked={audioUnlocked}
        onOpenJukebox={handleOpenJukebox}
        onOpenRecharge={handleOpenRechargeManual}
        onToggleMute={handleToggleMute}
      />

      {/* Song Request Overlay Interface */}
      <JukeboxModal
        isOpen={isJukeboxOpen}
        activeTab={activeTab}
        tokens={tokens}
        currentTrack={currentTrack}
        upcomingQueue={upcomingQueue}
        playedHistory={playedHistory}
        elapsedSeconds={elapsedSeconds}
        nowTimestamp={nowTimestamp}
        isMuted={isMuted}
        volume={volume}
        audioUnlocked={audioUnlocked}
        highlightedQueueId={highlightedQueueId}
        suppressEscape={
          trackPendingConfirm !== null ||
          isRechargeOpen ||
          successInfo !== null ||
          selectedPlayerProfile !== null
        }
        onClose={() => setIsJukeboxOpen(false)}
        onTabChange={setActiveTab}
        onRequestSong={handleInitiateRequest}
        onSelectPlayer={handleSelectPlayer}
        onOpenRecharge={handleOpenRechargeManual}
        onToggleMute={handleToggleMute}
        onVolumeChange={handleVolumeChange}
      />

      {/* Player Character Profile Detail Modal */}
      <PlayerProfileModal
        profile={selectedPlayerProfile}
        currentTrack={currentTrack}
        upcomingQueue={upcomingQueue}
        playedHistory={playedHistory}
        nowTimestamp={nowTimestamp}
        onClose={() => setSelectedPlayerProfile(null)}
      />

      {/* Song Request Confirmation Modal */}
      <RequestConfirmModal
        track={trackPendingConfirm}
        queuedCount={upcomingQueue.length}
        tokens={tokens}
        onCancel={() => setTrackPendingConfirm(null)}
        onConfirm={handleConfirmRequestSong}
      />

      {/* Insufficient Tokens / Recharge Prompt Modal */}
      <RechargeModal
        isOpen={isRechargeOpen}
        tokens={tokens}
        pendingTrack={pendingTrackForRecharge}
        onClose={() => {
          setIsRechargeOpen(false);
          setPendingTrackForRecharge(null);
        }}
        onRecharge={handleRecharge}
        onResumeRequest={handleResumeRequestAfterRecharge}
      />

      {/* Song Request Success Confirmation Dialog */}
      <RequestSuccessModal
        info={successInfo}
        onClose={() => setSuccessInfo(null)}
        onViewQueue={() => {
          setSuccessInfo(null);
          setActiveTab('queue');
          setIsJukeboxOpen(true);
        }}
        onContinuePicking={() => {
          setSuccessInfo(null);
          setActiveTab('library');
        }}
      />

      {/* Collapsible UE Presenter Demo Panel */}
      <DemoControlPanel
        tokens={tokens}
        speedMultiplier={speedMultiplier}
        hasCurrentTrack={currentTrack !== null}
        playedCount={playedHistory.length}
        onSetTokens={setTokens}
        onSetSpeed={setSpeedMultiplier}
        onJumpNearTrackEnd={handleJumpNearTrackEnd}
        onAdvancePlayedAge={handleAdvancePlayedAge}
        onSimulateOtherRequest={handleSimulateOtherRequest}
        onResetDemo={handleResetDemo}
      />

      {/* Subtle Transient Notification Banner for Automatic Sequential Transitions */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-[60] max-w-md px-5 py-2.5 rounded-xl bg-[#161A25]/96 backdrop-blur-md border border-[#E5A94C]/40 shadow-2xl text-xs sm:text-sm text-[#F3EFE6] text-center"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
