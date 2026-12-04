# 已播歌曲列表（72小時緩存）與點歌人角色詳情頁 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a browser-cached 72-hour played songs list tab with UE demo time-skip controls, plus clickable requester avatars on currently playing, queued, and played tracks that open a player profile modal.

**Architecture:** Extract pure, unit-testable 72-hour played-history persistence/pruning/formatting helpers into `src/data/playedHistory.ts` and enrich `src/data/jukeboxData.ts` with player profile data keyed by seat number. Build reusable `RequesterAvatar` and `PlayerProfileModal` components matching the existing obsidian-gold Gothic theme, then integrate the third `已播歌曲` tab in `JukeboxModal`, time-fast-forward controls in `DemoControlPanel`, and state/timer wiring in `App.tsx`.

**Tech Stack:** React 19, TypeScript, Tailwind CSS v4, Vite 8, lucide-react, Node built-in test runner via `tsx --test`.

**Spec:** `docs/superpowers/specs/2026-12-03-played-history-and-player-profile-design.md`

## Global Constraints

- Pure frontend UE demo: no backend persistence; browser cache via `localStorage` only.
- Preserve existing non-skippable sequential playback and 60-token request/confirmation/recharge flow.
- All user-facing copy must be Traditional Chinese matching the「黎洛X · 狼人殺點歌系統」black-and-gold Gothic UI (`#0D0F14`, `#141720`, `#1A1E29`, `#E5A94C`, `#D4B886`, `#F3EFE6`).
- `npm run lint` (`tsc --noEmit`) and `npm run build` (`vite build`) must pass with zero errors.
- No new runtime npm dependencies.

## Review Focus

- Corrupted JSON, malformed entries, or unavailable/throwing `localStorage` (e.g., private browsing) must never throw; fall back safely.
- When `localStorage` already exists with `[]` or only expired items, reloading must return `[]` rather than silently re-seeding the 2 demo items.
- Finishing the last track when `upcomingQueue` is empty must still append the finished track to `playedHistory`.
- Pressing `ESC` or clicking the backdrop while `PlayerProfileModal` is open must close only `PlayerProfileModal`, never `JukeboxModal` underneath.
- Boundary at exactly `72 * 60 * 60 * 1000` ms must treat the entry as expired and prune it; unknown `trackId` entries in storage must be dropped cleanly.

---

### Task 1: Played-History 72h Cache Engine & Player Profile Data

**Files:**
- Create: `src/data/playedHistory.ts`
- Modify: `src/data/jukeboxData.ts:42-53,386-409`
- Test: `tests/playedHistory.test.ts`

**Interfaces:**
- Consumes: `BUILTIN_MUSIC_LIBRARY`, `ROOM_SEATS`, `MusicTrack`, `QueueItem`, `RoomSeat` from `src/data/jukeboxData.ts`
- Produces:
  - In `src/data/jukeboxData.ts`:
    - `export interface PlayerProfile { seatNumber: number; name: string; avatarTone: string; initial: string; isHost: boolean; isCurrentUser: boolean; playerCode: string; rankTitle: string; totalGames: number; winRate: number; mvpCount: number; favoriteRoles: string[]; bio: string; }`
    - `export const PLAYER_PROFILES: Record<number, PlayerProfile>`
    - `export function getPlayerProfileBySeat(seatNumber: number, fallbackName?: string): PlayerProfile`
  - In `src/data/playedHistory.ts`:
    - `export const PLAYED_HISTORY_RETENTION_MS = 72 * 60 * 60 * 1000`
    - `export const PLAYED_HISTORY_STORAGE_KEY = 'liluox_jukebox_played_history_v1'`
    - `export interface PlayedTrackItem { playedId: string; track: MusicTrack; requesterSeat: number; requesterName: string; isCurrentUser: boolean; playedAt: number; }`
    - `export type StorageLike = Pick<Storage, 'getItem' | 'setItem'>`
    - `export function createInitialPlayedHistory(now?: number): PlayedTrackItem[]`
    - `export function pruneExpiredPlayedHistory(items: PlayedTrackItem[], now?: number): PlayedTrackItem[]`
    - `export function appendPlayedTrack(items: PlayedTrackItem[], finished: QueueItem, now?: number): PlayedTrackItem[]`
    - `export function shiftPlayedHistoryAge(items: PlayedTrackItem[], hours: number, now?: number): PlayedTrackItem[]`
    - `export function savePlayedHistory(items: PlayedTrackItem[], storage?: StorageLike | null): void`
    - `export function loadPlayedHistory(storage?: StorageLike | null, now?: number): PlayedTrackItem[]`
    - `export function formatPlayedAgo(playedAt: number, now?: number): string`
    - `export function formatRemainingRetention(playedAt: number, now?: number): string`

- [ ] **Step 1: Write the failing unit tests in `tests/playedHistory.test.ts`**

Add `/// <reference types="node" />` at top of `tests/playedHistory.test.ts` and write tests using `node:test` and `node:assert/strict`:
- `prunes items at or beyond 72h boundary while keeping 72h - 1ms`: asserts item at `now - (72h - 1)` is kept, item at `now - 72h` is removed, item at `now - 73h` is removed, and surviving items are sorted newest `playedAt` first.
- `appendPlayedTrack prepends finished QueueItem and prunes expired items`: asserts new entry has `playedAt === now`, matches `finished.track` and requester fields, appears first, and expired entries are removed.
- `shiftPlayedHistoryAge advances age by hours and removes expired entries`: with initial demo items (18m ago and 70h5m ago), shifting `+24` hours removes the 70h5m item and keeps the 18m item (now ~24h18m old); shifting `+72` hours removes all items.
- `loadPlayedHistory seeds demo items when storage key is absent and saves them`: with an in-memory mock storage starting empty, returns 2 seeded items and persists JSON under `PLAYED_HISTORY_STORAGE_KEY`.
- `loadPlayedHistory preserves explicit empty array and all-expired storage without re-seeding`: when storage has `'[]'` or only entries older than 72h, returns `[]` and updates storage to `'[]'`.
- `loadPlayedHistory recovers from corrupted JSON, unknown trackId, and throwing storage`: corrupted JSON returns 2 seeded items without throwing; entry with unknown `trackId` is skipped; storage throwing on `getItem`/`setItem` returns seeded items without throwing.
- `formatPlayedAgo and formatRemainingRetention handle edge cases`: asserts `剛剛` (<60s), `18 分鐘前`, `2 小時前`, `2 天 22 小時前`, `剩餘 71h 42m`, `剩餘 45 分鐘`, `即將清除`.
- `getPlayerProfileBySeat resolves known seats and falls back safely for unknown seats`: asserts Seat 7 has `isHost === true`, Seat 3 has `isCurrentUser === true`, all non-empty `ROOM_SEATS` have valid profiles, and unknown seat `99` returns a non-null fallback profile using `fallbackName`.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx --test tests/playedHistory.test.ts`
Expected: FAIL (module `../src/data/playedHistory` does not exist / `getPlayerProfileBySeat` not exported).

- [ ] **Step 3: Add `PlayerProfile`, `PLAYER_PROFILES`, and `getPlayerProfileBySeat` in `src/data/jukeboxData.ts`**

Add `PlayerProfile` interface and `PLAYER_PROFILES` entries for all 11 non-empty seats in `ROOM_SEATS` (Traditional Chinese werewolf demo profiles: `playerCode` like `LLX-0107`, `rankTitle` like `血月獵手` / `銀鏡預言家` / `高階邏輯師`, `totalGames`, `winRate`, `mvpCount`, `favoriteRoles`, `bio`). Export `getPlayerProfileBySeat(seatNumber: number, fallbackName?: string): PlayerProfile`.

- [ ] **Step 4: Implement `src/data/playedHistory.ts`**

Implement all exported constants, types, and functions matching the Interfaces block:
- Serialize compact records `{ playedId, trackId, requesterSeat, requesterName, isCurrentUser, playedAt }` in `savePlayedHistory` and re-hydrate `track` via `BUILTIN_MUSIC_LIBRARY.find((t) => t.id === entry.trackId)` in `loadPlayedHistory`.
- Seed 2 initial demo items in `createInitialPlayedHistory(now)`:
  1. `BUILTIN_MUSIC_LIBRARY[4]` (`女巫毒藥圓舞曲`) requested by Seat 7 (`只喜歡玩狼人`), `playedAt = now - 18 * 60 * 1000`
  2. `BUILTIN_MUSIC_LIBRARY[9]` (`黎明前的壁爐微醺`) requested by Seat 4 (`野蛋。`), `playedAt = now - (70 * 60 + 5) * 60 * 1000`
- Keep `loadPlayedHistory` and `savePlayedHistory` wrapped in `try/catch` around `storage` access so blocked/quota-full `localStorage` never crashes.

- [ ] **Step 5: Run tests and TypeScript check**

Run: `npx tsx --test tests/playedHistory.test.ts && npm run lint`
Expected: All tests PASS (0 failures) and `tsc --noEmit` exits 0.

- [ ] **Step 6: Commit**

```bash
git add src/data/jukeboxData.ts src/data/playedHistory.ts tests/playedHistory.test.ts
git commit -m "feat: add 72h played history cache logic and player profile data"
```

---

### Task 2: `RequesterAvatar` & `PlayerProfileModal` UI Components

**Files:**
- Create: `src/components/RequesterAvatar.tsx`
- Create: `src/components/PlayerProfileModal.tsx`

**Interfaces:**
- Consumes:
  - `PlayerProfile`, `QueueItem`, `getPlayerProfileBySeat` from `src/data/jukeboxData.ts`
  - `PlayedTrackItem`, `formatPlayedAgo` from `src/data/playedHistory.ts`
  - `TrackSigil` from `src/components/TrackSigil.tsx`
- Produces:
  - `export function RequesterAvatar(props: { seatNumber: number; requesterName: string; size?: 'sm' | 'md'; showName?: boolean; onSelectPlayer: (seatNumber: number, fallbackName: string) => void }): JSX.Element`
  - `export function PlayerProfileModal(props: { profile: PlayerProfile | null; currentTrack: QueueItem | null; upcomingQueue: QueueItem[]; playedHistory: PlayedTrackItem[]; nowTimestamp: number; onClose: () => void }): JSX.Element | null`

- [ ] **Step 1: Create `src/components/RequesterAvatar.tsx`**

Implement an accessible `<button type="button">` that:
- Looks up seat visual tone & initial via `getPlayerProfileBySeat(seatNumber, requesterName)`.
- Renders a circular avatar with `backgroundColor: profile.avatarTone`, centered initial glyph, crisp gold border on hover (`hover:border-[#E5A94C] hover:scale-105`), and a compact bottom-right seat number badge (`seatNumber`).
- Optionally renders the requester label (`${seatNumber}號 · ${requesterName}`) beside the avatar when `showName` is true, with a subtle hover underline/highlight indicating it opens the character detail page.
- Calls `e.stopPropagation()` before invoking `onSelectPlayer(seatNumber, requesterName)`.
- Provides `aria-label` and `title`: `查看 ${seatNumber}號位 ${requesterName} 的角色詳情`.

- [ ] **Step 2: Create `src/components/PlayerProfileModal.tsx`**

Implement a `z-50` modal matching `RequestConfirmModal` / `RequestSuccessModal` styling (`bg-[#161924] border border-[#E5A94C]/38 rounded-2xl`):
- Handles `Escape` keydown listener when `profile !== null` (calls `onClose()`, using `e.stopPropagation()`).
- Clicking backdrop closes only this modal.
- Top banner: large circular avatar (`avatarTone` + `initial` + seat badge), player name, badges for `房主` (`isHost`) and `本人` (`isCurrentUser`), `seatNumber` 號位, `playerCode`, and `rankTitle`.
- Werewolf stats grid: `總場次` (`totalGames`), `總勝率` (`${winRate}%`), `MVP 次數` (`mvpCount`), `拿手身分` tag pills (`favoriteRoles`), and `個性簽名` (`bio`).
- Current room song activity section: filters `currentTrack`, `upcomingQueue`, and `playedHistory` by `requesterSeat === profile.seatNumber`, showing status pills (`正在播放` / `排隊第 N 位` / `已播 · ${formatPlayedAgo(...)}`) with `TrackSigil` and song title, or a calm empty-state note if none.

- [ ] **Step 3: Verify TypeScript compilation**

Run: `npm run lint`
Expected: `tsc --noEmit` exits 0 with zero errors.

- [ ] **Step 4: Commit**

```bash
git add src/components/RequesterAvatar.tsx src/components/PlayerProfileModal.tsx
git commit -m "feat: add RequesterAvatar and PlayerProfileModal components"
```

---

### Task 3: Integrate Played History Tab, Requester Avatars, Demo Time-Jump & App State

**Files:**
- Modify: `src/components/JukeboxModal.tsx`
- Modify: `src/components/DemoControlPanel.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes:
  - `PlayedTrackItem`, `loadPlayedHistory`, `savePlayedHistory`, `appendPlayedTrack`, `pruneExpiredPlayedHistory`, `shiftPlayedHistoryAge`, `createInitialPlayedHistory`, `formatPlayedAgo`, `formatRemainingRetention` from `src/data/playedHistory.ts`
  - `PlayerProfile`, `getPlayerProfileBySeat` from `src/data/jukeboxData.ts`
  - `RequesterAvatar` from `src/components/RequesterAvatar.tsx`
  - `PlayerProfileModal` from `src/components/PlayerProfileModal.tsx`
- Produces:
  - Updated `JukeboxTab = 'queue' | 'played' | 'library'` in `src/components/JukeboxModal.tsx`
  - Complete end-to-end wired app in `src/App.tsx`

- [ ] **Step 1: Update `src/components/JukeboxModal.tsx`**

- Expand `export type JukeboxTab = 'queue' | 'played' | 'library'`.
- Add props `playedHistory: PlayedTrackItem[]`, `nowTimestamp: number`, `onSelectPlayer: (seatNumber: number, fallbackName: string) => void`.
- Add the third tab button in the header tablist: `已播歌曲` (icon: `History` from `lucide-react`) with numeric badge `{playedHistory.length}`.
- In the `queue` tab:
  - Inside the **正在播放** card: display `<RequesterAvatar seatNumber={currentTrack.requesterSeat} requesterName={currentTrack.requesterName} size="md" showName onSelectPlayer={onSelectPlayer} />` alongside the track metadata (clicking opens the player profile).
  - Inside each **待播排隊清單** row: display `<RequesterAvatar seatNumber={item.requesterSeat} requesterName={item.requesterName} size="sm" showName onSelectPlayer={onSelectPlayer} />` alongside the song info and duration.
- Add the `played` tab view:
  - Header bar: title `已播歌曲清單`, retention notice badge `紀錄保留 72 小時後自動清除` (with `Clock` icon), and a `選擇點歌` button.
  - Empty state when `playedHistory.length === 0`: clear message `目前沒有 72 小時內的已播歌曲紀錄` + button to switch to `library`.
  - List rows for `playedHistory`: 2-digit index, `TrackSigil` (`size="sm"`), song title & artist, clickable `RequesterAvatar` (`size="sm"`, `showName`), played time (`formatPlayedAgo(item.playedAt, nowTimestamp)`) + remaining TTL (`formatRemainingRetention(item.playedAt, nowTimestamp)`), track duration, and `再點一次` button calling `onRequestSong(item.track)`.

- [ ] **Step 2: Update `src/components/DemoControlPanel.tsx`**

- Add props `playedCount: number` and `onAdvancePlayedAge: (hours: number) => void`.
- Add a compact「已播紀錄 72h 過期演示」section showing current `playedCount` and two buttons:
  - `快進 +24 小時` -> `onAdvancePlayedAge(24)`
  - `快進 +72 小時` -> `onAdvancePlayedAge(72)`
  (disabled when `playedCount === 0`).

- [ ] **Step 3: Wire state, cache persistence, live 72h pruning, and `PlayerProfileModal` in `src/App.tsx`**

- Add state:
  - `playedHistory` initialized lazily via `() => loadPlayedHistory()`
  - `nowTimestamp` initialized to `Date.now()` and ticked every `30_000` ms (`window.setInterval`), also running `pruneExpiredPlayedHistory(prev, now)` so expired entries vanish automatically even if the modal stays open.
  - `selectedPlayerProfile: PlayerProfile | null`
- Persist `playedHistory` via `useEffect(() => { savePlayedHistory(playedHistory); }, [playedHistory])`.
- In the track-completion `useEffect` (`elapsedSeconds >= currentTrack.track.duration`):
  - Before replacing `currentTrack` (both when `nextQueue.length > 0` AND in the `else` branch when queue finishes), record the completed `currentTrack` into `playedHistory` via `setPlayedHistory((prev) => appendPlayedTrack(prev, finishedTrack, Date.now()))`.
- Add `handleSelectPlayer(seatNumber: number, fallbackName: string)`: sets `selectedPlayerProfile(getPlayerProfileBySeat(seatNumber, fallbackName))`.
- Add `handleAdvancePlayedAge(hours: number)`: computes shifted & pruned history via `shiftPlayedHistoryAge`, updates `playedHistory` and `nowTimestamp`, and calls `showToast` reporting how many expired tracks were removed.
- Update `handleResetDemo`: resets `playedHistory` to `createInitialPlayedHistory(Date.now())`, updates `nowTimestamp`, and clears `selectedPlayerProfile`.
- Pass `playedHistory`, `nowTimestamp`, `onSelectPlayer={handleSelectPlayer}`, and updated `suppressEscape={trackPendingConfirm !== null || isRechargeOpen || successInfo !== null || selectedPlayerProfile !== null}` to `JukeboxModal`.
- Render `<PlayerProfileModal />` with `profile={selectedPlayerProfile}`, `currentTrack`, `upcomingQueue`, `playedHistory`, `nowTimestamp`, and `onClose={() => setSelectedPlayerProfile(null)}`.

- [ ] **Step 4: Run full verification (tests, lint, production build)**

Run: `npx tsx --test tests/playedHistory.test.ts && npm run lint && npm run build`
Expected:
- All tests in `tests/playedHistory.test.ts` PASS (0 failures)
- `npm run lint` (`tsc --noEmit`) exits 0
- `npm run build` (`vite build`) exits 0 and emits production bundle

- [ ] **Step 5: Commit**

```bash
git add src/components/JukeboxModal.tsx src/components/DemoControlPanel.tsx src/App.tsx
git commit -m "feat: integrate 72h played songs tab, requester avatars, and player profile modal"
```
