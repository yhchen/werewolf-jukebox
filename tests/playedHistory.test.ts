/// <reference types="node" />

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  BUILTIN_MUSIC_LIBRARY,
  ROOM_SEATS,
  getPlayerProfileBySeat,
  type QueueItem,
} from '../src/data/jukeboxData';
import {
  PLAYED_HISTORY_RETENTION_MS,
  PLAYED_HISTORY_STORAGE_KEY,
  appendPlayedTrack,
  createInitialPlayedHistory,
  formatPlayedAgo,
  formatRemainingRetention,
  loadPlayedHistory,
  pruneExpiredPlayedHistory,
  savePlayedHistory,
  shiftPlayedHistoryAge,
  type PlayedTrackItem,
  type StorageLike,
} from '../src/data/playedHistory';

const HOUR_MS = 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;

function createMemoryStorage(initial?: Record<string, string>): StorageLike & {
  store: Map<string, string>;
} {
  const store = new Map<string, string>(Object.entries(initial ?? {}));
  return {
    store,
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

describe('playedHistory 72h retention engine', () => {
  it('prunes items at or beyond 72h boundary while keeping 72h - 1ms sorted newest first', () => {
    const now = 1_700_000_000_000;
    const items: PlayedTrackItem[] = [
      {
        playedId: 'edge-keep',
        track: BUILTIN_MUSIC_LIBRARY[0],
        requesterSeat: 1,
        requesterName: '老虎',
        isCurrentUser: false,
        playedAt: now - (PLAYED_HISTORY_RETENTION_MS - 1),
      },
      {
        playedId: 'exact-expire',
        track: BUILTIN_MUSIC_LIBRARY[1],
        requesterSeat: 4,
        requesterName: '野蛋。',
        isCurrentUser: false,
        playedAt: now - PLAYED_HISTORY_RETENTION_MS,
      },
      {
        playedId: 'older-expire',
        track: BUILTIN_MUSIC_LIBRARY[2],
        requesterSeat: 5,
        requesterName: '紅燒月餅',
        isCurrentUser: false,
        playedAt: now - 73 * HOUR_MS,
      },
      {
        playedId: 'recent-keep',
        track: BUILTIN_MUSIC_LIBRARY[3],
        requesterSeat: 7,
        requesterName: '只喜歡玩狼人',
        isCurrentUser: false,
        playedAt: now - 10 * MINUTE_MS,
      },
    ];

    const pruned = pruneExpiredPlayedHistory(items, now);
    assert.deepEqual(
      pruned.map((item) => item.playedId),
      ['recent-keep', 'edge-keep']
    );
  });

  it('appendPlayedTrack prepends finished QueueItem and prunes expired items', () => {
    const now = 1_700_000_000_000;
    const existing: PlayedTrackItem[] = [
      {
        playedId: 'stale-1',
        track: BUILTIN_MUSIC_LIBRARY[0],
        requesterSeat: 1,
        requesterName: '老虎',
        isCurrentUser: false,
        playedAt: now - 72 * HOUR_MS,
      },
      {
        playedId: 'fresh-1',
        track: BUILTIN_MUSIC_LIBRARY[1],
        requesterSeat: 4,
        requesterName: '野蛋。',
        isCurrentUser: false,
        playedAt: now - 30 * MINUTE_MS,
      },
    ];
    const finished: QueueItem = {
      queueId: 'q-99',
      track: BUILTIN_MUSIC_LIBRARY[5],
      requesterSeat: 3,
      requesterName: '你已經出局',
      isCurrentUser: true,
      requestedAt: '22:30',
    };

    const next = appendPlayedTrack(existing, finished, now);
    assert.equal(next.length, 2);
    assert.equal(next[0].track.id, finished.track.id);
    assert.equal(next[0].requesterSeat, 3);
    assert.equal(next[0].requesterName, '你已經出局');
    assert.equal(next[0].isCurrentUser, true);
    assert.equal(next[0].playedAt, now);
    assert.equal(next[1].playedId, 'fresh-1');
  });

  it('shiftPlayedHistoryAge advances age by hours and removes newly expired entries', () => {
    const now = 1_700_000_000_000;
    const seeded = createInitialPlayedHistory(now);
    assert.equal(seeded.length, 2);

    const after24h = shiftPlayedHistoryAge(seeded, 24, now);
    assert.equal(after24h.length, 1);
    assert.equal(after24h[0].track.id, BUILTIN_MUSIC_LIBRARY[4].id);
    assert.equal(now - after24h[0].playedAt, 24 * HOUR_MS + 18 * MINUTE_MS);

    const after72h = shiftPlayedHistoryAge(seeded, 72, now);
    assert.equal(after72h.length, 0);
  });

  it('loadPlayedHistory seeds demo items when storage key is absent and saves them', () => {
    const now = 1_700_000_000_000;
    const storage = createMemoryStorage();

    const loaded = loadPlayedHistory(storage, now);
    assert.equal(loaded.length, 2);
    assert.equal(loaded[0].requesterSeat, 7);
    assert.equal(loaded[1].requesterSeat, 4);

    const savedRaw = storage.getItem(PLAYED_HISTORY_STORAGE_KEY);
    assert.ok(savedRaw, 'seeded history should be persisted to storage');
    const parsed = JSON.parse(savedRaw);
    assert.equal(parsed.length, 2);
  });

  it('loadPlayedHistory preserves explicit empty array and all-expired storage without re-seeding', () => {
    const now = 1_700_000_000_000;

    const emptyStorage = createMemoryStorage({
      [PLAYED_HISTORY_STORAGE_KEY]: '[]',
    });
    assert.deepEqual(loadPlayedHistory(emptyStorage, now), []);

    const expiredStorage = createMemoryStorage({
      [PLAYED_HISTORY_STORAGE_KEY]: JSON.stringify([
        {
          playedId: 'old-1',
          trackId: BUILTIN_MUSIC_LIBRARY[0].id,
          requesterSeat: 5,
          requesterName: '紅燒月餅',
          isCurrentUser: false,
          playedAt: now - 75 * HOUR_MS,
        },
      ]),
    });
    const loaded = loadPlayedHistory(expiredStorage, now);
    assert.deepEqual(loaded, []);
    assert.equal(expiredStorage.getItem(PLAYED_HISTORY_STORAGE_KEY), '[]');
  });

  it('loadPlayedHistory recovers from corrupted JSON, unknown trackId, and throwing storage', () => {
    const now = 1_700_000_000_000;

    const corruptedStorage = createMemoryStorage({
      [PLAYED_HISTORY_STORAGE_KEY]: '{not-valid-json',
    });
    const recovered = loadPlayedHistory(corruptedStorage, now);
    assert.equal(recovered.length, 2);

    const mixedStorage = createMemoryStorage({
      [PLAYED_HISTORY_STORAGE_KEY]: JSON.stringify([
        {
          playedId: 'unknown-track',
          trackId: 'non-existent-track-id',
          requesterSeat: 1,
          requesterName: '老虎',
          isCurrentUser: false,
          playedAt: now - 5 * MINUTE_MS,
        },
        {
          playedId: 'valid-track',
          trackId: BUILTIN_MUSIC_LIBRARY[2].id,
          requesterSeat: 1,
          requesterName: '老虎',
          isCurrentUser: false,
          playedAt: now - 10 * MINUTE_MS,
        },
      ]),
    });
    const filtered = loadPlayedHistory(mixedStorage, now);
    assert.equal(filtered.length, 1);
    assert.equal(filtered[0].playedId, 'valid-track');
    assert.equal(filtered[0].track.title, BUILTIN_MUSIC_LIBRARY[2].title);

    const throwingStorage: StorageLike = {
      getItem() {
        throw new Error('SecurityError');
      },
      setItem() {
        throw new Error('QuotaExceededError');
      },
    };
    const safeResult = loadPlayedHistory(throwingStorage, now);
    assert.equal(safeResult.length, 2);
    assert.doesNotThrow(() => savePlayedHistory(safeResult, throwingStorage));
  });

  it('formatPlayedAgo and formatRemainingRetention handle edge cases', () => {
    const now = 1_700_000_000_000;

    assert.equal(formatPlayedAgo(now - 20_000, now), '剛剛');
    assert.equal(formatPlayedAgo(now - 18 * MINUTE_MS, now), '18 分鐘前');
    assert.equal(formatPlayedAgo(now - 2 * HOUR_MS, now), '2 小時前');
    assert.equal(formatPlayedAgo(now - 70 * HOUR_MS, now), '2 天 22 小時前');

    assert.equal(
      formatRemainingRetention(now - 18 * MINUTE_MS, now),
      '剩餘 71h 42m'
    );
    assert.equal(
      formatRemainingRetention(now - (71 * HOUR_MS + 15 * MINUTE_MS), now),
      '剩餘 45 分鐘'
    );
    assert.equal(
      formatRemainingRetention(now - PLAYED_HISTORY_RETENTION_MS, now),
      '即將清除'
    );
  });
});

describe('getPlayerProfileBySeat', () => {
  it('resolves known seats and falls back safely for unknown seats', () => {
    const hostProfile = getPlayerProfileBySeat(7);
    assert.equal(hostProfile.seatNumber, 7);
    assert.equal(hostProfile.name, '只喜歡玩狼人');
    assert.equal(hostProfile.isHost, true);
    assert.ok(hostProfile.favoriteRoles.length > 0);

    const currentUser = getPlayerProfileBySeat(3);
    assert.equal(currentUser.isCurrentUser, true);
    assert.equal(currentUser.name, '你已經出局');

    const activeSeats = ROOM_SEATS.filter((seat) => !seat.isEmpty);
    for (const seat of activeSeats) {
      const profile = getPlayerProfileBySeat(seat.seatNumber);
      assert.equal(profile.seatNumber, seat.seatNumber);
      assert.equal(profile.name, seat.name);
      assert.ok(profile.totalGames > 0);
      assert.ok(profile.winRate > 0 && profile.winRate <= 100);
    }

    const fallback = getPlayerProfileBySeat(99, '神祕訪客');
    assert.equal(fallback.seatNumber, 99);
    assert.equal(fallback.name, '神祕訪客');
    assert.equal(fallback.initial, '神');
  });
});
