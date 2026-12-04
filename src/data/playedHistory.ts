import {
  BUILTIN_MUSIC_LIBRARY,
  type MusicTrack,
  type QueueItem,
} from './jukeboxData';

export const PLAYED_HISTORY_RETENTION_MS = 72 * 60 * 60 * 1000;
export const PLAYED_HISTORY_STORAGE_KEY = 'liluox_jukebox_played_history_v1';

export interface PlayedTrackItem {
  playedId: string;
  track: MusicTrack;
  requesterSeat: number;
  requesterName: string;
  isCurrentUser: boolean;
  playedAt: number;
}

export type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

interface SerializedPlayedTrackItem {
  playedId: string;
  trackId: string;
  requesterSeat: number;
  requesterName: string;
  isCurrentUser: boolean;
  playedAt: number;
}

function getDefaultStorage(): StorageLike | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function createInitialPlayedHistory(now = Date.now()): PlayedTrackItem[] {
  return [
    {
      playedId: 'init-played-1',
      track: BUILTIN_MUSIC_LIBRARY[4], // 女巫毒藥圓舞曲
      requesterSeat: 7,
      requesterName: '只喜歡玩狼人',
      isCurrentUser: false,
      playedAt: now - 18 * 60 * 1000,
    },
    {
      playedId: 'init-played-2',
      track: BUILTIN_MUSIC_LIBRARY[9], // 黎明前的壁爐微醺
      requesterSeat: 4,
      requesterName: '野蛋。',
      isCurrentUser: false,
      playedAt: now - (70 * 60 + 5) * 60 * 1000,
    },
  ];
}

export function pruneExpiredPlayedHistory(
  items: PlayedTrackItem[],
  now = Date.now()
): PlayedTrackItem[] {
  return items
    .filter((item) => {
      if (!Number.isFinite(item.playedAt)) return false;
      return now - item.playedAt < PLAYED_HISTORY_RETENTION_MS;
    })
    .sort((a, b) => b.playedAt - a.playedAt);
}

export function appendPlayedTrack(
  items: PlayedTrackItem[],
  finished: QueueItem,
  now = Date.now()
): PlayedTrackItem[] {
  const newEntry: PlayedTrackItem = {
    playedId: `played-${now}-${Math.random().toString(36).slice(2, 7)}`,
    track: finished.track,
    requesterSeat: finished.requesterSeat,
    requesterName: finished.requesterName,
    isCurrentUser: finished.isCurrentUser,
    playedAt: now,
  };
  return pruneExpiredPlayedHistory([newEntry, ...items], now);
}

export function shiftPlayedHistoryAge(
  items: PlayedTrackItem[],
  hours: number,
  now = Date.now()
): PlayedTrackItem[] {
  const shiftMs = hours * 60 * 60 * 1000;
  const shifted = items.map((item) => ({
    ...item,
    playedAt: item.playedAt - shiftMs,
  }));
  return pruneExpiredPlayedHistory(shifted, now);
}

export function savePlayedHistory(
  items: PlayedTrackItem[],
  storage: StorageLike | null = getDefaultStorage()
): void {
  if (!storage) return;
  try {
    const payload: SerializedPlayedTrackItem[] = items.map((item) => ({
      playedId: item.playedId,
      trackId: item.track.id,
      requesterSeat: item.requesterSeat,
      requesterName: item.requesterName,
      isCurrentUser: item.isCurrentUser,
      playedAt: item.playedAt,
    }));
    storage.setItem(PLAYED_HISTORY_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage errors (e.g. private browsing / quota exceeded)
  }
}

export function loadPlayedHistory(
  storage: StorageLike | null = getDefaultStorage(),
  now = Date.now()
): PlayedTrackItem[] {
  if (!storage) {
    return createInitialPlayedHistory(now);
  }

  let raw: string | null = null;
  try {
    raw = storage.getItem(PLAYED_HISTORY_STORAGE_KEY);
  } catch {
    return createInitialPlayedHistory(now);
  }

  if (raw === null) {
    const seeded = createInitialPlayedHistory(now);
    savePlayedHistory(seeded, storage);
    return seeded;
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      const seeded = createInitialPlayedHistory(now);
      savePlayedHistory(seeded, storage);
      return seeded;
    }

    const trackById = new Map(BUILTIN_MUSIC_LIBRARY.map((t) => [t.id, t]));
    const hydrated: PlayedTrackItem[] = [];

    for (const entry of parsed) {
      if (!entry || typeof entry !== 'object') continue;
      const rec = entry as Partial<SerializedPlayedTrackItem>;
      if (
        typeof rec.playedId !== 'string' ||
        typeof rec.trackId !== 'string' ||
        typeof rec.requesterSeat !== 'number' ||
        typeof rec.requesterName !== 'string' ||
        typeof rec.playedAt !== 'number' ||
        !Number.isFinite(rec.playedAt)
      ) {
        continue;
      }

      const track = trackById.get(rec.trackId);
      if (!track) continue;

      hydrated.push({
        playedId: rec.playedId,
        track,
        requesterSeat: rec.requesterSeat,
        requesterName: rec.requesterName,
        isCurrentUser: Boolean(rec.isCurrentUser),
        playedAt: rec.playedAt,
      });
    }

    const pruned = pruneExpiredPlayedHistory(hydrated, now);
    savePlayedHistory(pruned, storage);
    return pruned;
  } catch {
    const seeded = createInitialPlayedHistory(now);
    savePlayedHistory(seeded, storage);
    return seeded;
  }
}

export function formatPlayedAgo(playedAt: number, now = Date.now()): string {
  const diffMs = Math.max(0, now - playedAt);
  const totalMinutes = Math.floor(diffMs / (60 * 1000));
  if (totalMinutes < 1) {
    return '剛剛';
  }
  if (totalMinutes < 60) {
    return `${totalMinutes} 分鐘前`;
  }
  const totalHours = Math.floor(totalMinutes / 60);
  if (totalHours < 24) {
    return `${totalHours} 小時前`;
  }
  const days = Math.floor(totalHours / 24);
  const remHours = totalHours % 24;
  if (remHours === 0) {
    return `${days} 天前`;
  }
  return `${days} 天 ${remHours} 小時前`;
}

export function formatRemainingRetention(
  playedAt: number,
  now = Date.now()
): string {
  const remainingMs = PLAYED_HISTORY_RETENTION_MS - Math.max(0, now - playedAt);
  if (remainingMs <= 0) {
    return '即將清除';
  }
  const totalMinutes = Math.ceil(remainingMs / (60 * 1000));
  if (totalMinutes < 60) {
    return `剩餘 ${totalMinutes} 分鐘`;
  }
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return `剩餘 ${hours}h ${String(mins).padStart(2, '0')}m`;
}
