export const SONG_COST = 60;
export const INITIAL_TOKENS = 120;

export const HERO_BG_IMAGE = `${import.meta.env.BASE_URL}assets/aistudio/4b81ab549a6772b1d21890eb7e927705_732248ce.png`;
export const VINYL_COVER_IMAGE = `${import.meta.env.BASE_URL}src/assets/images/jukebox_wolf_vinyl_1796308335595.jpg`;

export type MusicCategory = 'all' | 'suspense' | 'tavern' | 'duel' | 'afterparty';

export interface SynthPreset {
  bpm: number;
  rootMidi: number;
  scaleOffsets: number[];
  chordProgressions: number[][];
  padWaveform: OscillatorType;
  leadWaveform: OscillatorType;
  pulseStrength: number; // 0 to 1
  filterCutoff: number;
}

export interface MusicTrack {
  id: string;
  title: string;
  subtitle: string;
  artist: string;
  category: Exclude<MusicCategory, 'all'>;
  categoryLabel: string;
  duration: number; // seconds
  accentHex: string;
  sigil: 'moon' | 'fang' | 'lantern' | 'eye' | 'chalice' | 'shield' | 'flame' | 'vinyl';
  synthPreset: SynthPreset;
}

export interface QueueItem {
  queueId: string;
  track: MusicTrack;
  requesterSeat: number;
  requesterName: string;
  isCurrentUser: boolean;
  requestedAt: string;
}

export interface RoomSeat {
  seatNumber: number;
  name: string;
  side: 'left' | 'right';
  isReady: boolean;
  isHost?: boolean;
  isCurrentUser?: boolean;
  isEmpty?: boolean;
  avatarTone: string;
  initial: string;
}

export interface RechargePack {
  id: string;
  tokens: number;
  bonus: number;
  priceLabel: string;
  caption: string;
  recommended?: boolean;
}

export const CATEGORY_FILTERS: { id: MusicCategory; label: string }[] = [
  { id: 'all', label: '全部曲目' },
  { id: 'suspense', label: '暗夜懸疑' },
  { id: 'tavern', label: '月下酒館' },
  { id: 'duel', label: '對決張力' },
  { id: 'afterparty', label: '復盤微醺' },
];

export const BUILTIN_MUSIC_LIBRARY: MusicTrack[] = [
  {
    id: 'track-blood-moon-bell',
    title: '血月鐘聲 · 午夜守夜人',
    subtitle: '低沉管風琴與冷月鐘響，適合入夜閉眼與首夜氛圍',
    artist: '黎洛音研社',
    category: 'suspense',
    categoryLabel: '暗夜懸疑',
    duration: 96,
    accentHex: '#C94638',
    sigil: 'moon',
    synthPreset: {
      bpm: 64,
      rootMidi: 50, // D3
      scaleOffsets: [0, 2, 3, 5, 7, 8, 10, 12],
      chordProgressions: [
        [0, 3, 7],
        [8, 12, 15],
        [5, 8, 12],
        [7, 10, 14],
      ],
      padWaveform: 'triangle',
      leadWaveform: 'sine',
      pulseStrength: 0.45,
      filterCutoff: 900,
    },
  },
  {
    id: 'track-black-wolf-whisper',
    title: '黑狼王的低語',
    subtitle: '大提琴低頻鋪底與心跳鼓點，拉滿狼隊夜謀張力',
    artist: '暗影弦樂團',
    category: 'suspense',
    categoryLabel: '暗夜懸疑',
    duration: 108,
    accentHex: '#B83B2A',
    sigil: 'fang',
    synthPreset: {
      bpm: 72,
      rootMidi: 45, // A2
      scaleOffsets: [0, 1, 3, 5, 7, 8, 10, 12],
      chordProgressions: [
        [0, 3, 7],
        [1, 5, 8],
        [0, 3, 7],
        [7, 10, 13],
      ],
      padWaveform: 'sawtooth',
      leadWaveform: 'triangle',
      pulseStrength: 0.72,
      filterCutoff: 680,
    },
  },
  {
    id: 'track-amber-tavern',
    title: '黎洛酒館的琥珀燈',
    subtitle: '溫暖魯特琴撥弦與木質壁爐韻律，賽前候場首選',
    artist: '石橋民謠計畫',
    category: 'tavern',
    categoryLabel: '月下酒館',
    duration: 114,
    accentHex: '#E5A94C',
    sigil: 'lantern',
    synthPreset: {
      bpm: 84,
      rootMidi: 55, // G3
      scaleOffsets: [0, 2, 4, 5, 7, 9, 11, 12],
      chordProgressions: [
        [0, 4, 7],
        [9, 12, 16],
        [5, 9, 12],
        [7, 11, 14],
      ],
      padWaveform: 'triangle',
      leadWaveform: 'triangle',
      pulseStrength: 0.3,
      filterCutoff: 1500,
    },
  },
  {
    id: 'track-seer-silver-mirror',
    title: '預言家的銀鏡',
    subtitle: '清澈鋼片琴琶音交織神秘和聲，點亮夜間查驗時刻',
    artist: '星象室原聲',
    category: 'suspense',
    categoryLabel: '暗夜懸疑',
    duration: 92,
    accentHex: '#7A9CC6',
    sigil: 'eye',
    synthPreset: {
      bpm: 68,
      rootMidi: 52, // E3
      scaleOffsets: [0, 2, 3, 5, 7, 9, 10, 12],
      chordProgressions: [
        [0, 3, 7],
        [5, 9, 12],
        [3, 7, 10],
        [7, 10, 14],
      ],
      padWaveform: 'sine',
      leadWaveform: 'sine',
      pulseStrength: 0.22,
      filterCutoff: 1400,
    },
  },
  {
    id: 'track-witch-waltz',
    title: '女巫毒藥圓舞曲',
    subtitle: '三拍子哥德鋼琴華爾茲，優雅中藏著致命抉擇',
    artist: '午夜藥劑師',
    category: 'tavern',
    categoryLabel: '月下酒館',
    duration: 102,
    accentHex: '#A78BFA',
    sigil: 'chalice',
    synthPreset: {
      bpm: 90,
      rootMidi: 53, // F3
      scaleOffsets: [0, 2, 3, 5, 7, 8, 11, 12],
      chordProgressions: [
        [0, 3, 7],
        [5, 8, 12],
        [7, 11, 14],
        [0, 3, 7],
      ],
      padWaveform: 'triangle',
      leadWaveform: 'sine',
      pulseStrength: 0.4,
      filterCutoff: 1250,
    },
  },
  {
    id: 'track-sheriff-countdown',
    title: '警徽爭奪戰 · 倒數',
    subtitle: '緊湊定音鼓與銅管張力，上警發言與悍跳交鋒專用',
    artist: '高階板型配樂組',
    category: 'duel',
    categoryLabel: '對決張力',
    duration: 88,
    accentHex: '#E07A38',
    sigil: 'shield',
    synthPreset: {
      bpm: 104,
      rootMidi: 48, // C3
      scaleOffsets: [0, 2, 3, 5, 7, 8, 10, 12],
      chordProgressions: [
        [0, 3, 7],
        [10, 14, 17],
        [8, 12, 15],
        [7, 11, 14],
      ],
      padWaveform: 'sawtooth',
      leadWaveform: 'triangle',
      pulseStrength: 0.85,
      filterCutoff: 1100,
    },
  },
  {
    id: 'track-hunter-last-shot',
    title: '獵人的最後一槍',
    subtitle: '冷冽吉他滑音與蓄力低音，決戰放逐高潮氛圍',
    artist: '灰狼俱樂部',
    category: 'duel',
    categoryLabel: '對決張力',
    duration: 98,
    accentHex: '#D9534F',
    sigil: 'flame',
    synthPreset: {
      bpm: 96,
      rootMidi: 47, // B2
      scaleOffsets: [0, 2, 3, 5, 7, 8, 10, 12],
      chordProgressions: [
        [0, 3, 7],
        [5, 8, 12],
        [7, 10, 14],
        [8, 12, 15],
      ],
      padWaveform: 'sawtooth',
      leadWaveform: 'sawtooth',
      pulseStrength: 0.78,
      filterCutoff: 920,
    },
  },
  {
    id: 'track-vote-heartbeat',
    title: '放逐投票 · 心跳回聲',
    subtitle: '極簡低頻脈動與時鐘滴答，營造最後一票的屏息瞬間',
    artist: '黎洛音研社',
    category: 'duel',
    categoryLabel: '對決張力',
    duration: 84,
    accentHex: '#C94638',
    sigil: 'moon',
    synthPreset: {
      bpm: 88,
      rootMidi: 43, // G2
      scaleOffsets: [0, 1, 3, 5, 7, 8, 10, 12],
      chordProgressions: [
        [0, 3, 7],
        [0, 3, 8],
        [5, 8, 12],
        [7, 10, 13],
      ],
      padWaveform: 'triangle',
      leadWaveform: 'sine',
      pulseStrength: 0.9,
      filterCutoff: 760,
    },
  },
  {
    id: 'track-cobblestone-mist',
    title: '石橋迷霧 · 潛行',
    subtitle: '微雨石板路與朦朧弦樂，適合中盤思考與邏輯盤點',
    artist: '暗影弦樂團',
    category: 'suspense',
    categoryLabel: '暗夜懸疑',
    duration: 118,
    accentHex: '#6482A8',
    sigil: 'lantern',
    synthPreset: {
      bpm: 66,
      rootMidi: 50, // D3
      scaleOffsets: [0, 2, 3, 5, 7, 9, 10, 12],
      chordProgressions: [
        [0, 3, 7],
        [7, 10, 14],
        [5, 9, 12],
        [3, 7, 10],
      ],
      padWaveform: 'sine',
      leadWaveform: 'triangle',
      pulseStrength: 0.25,
      filterCutoff: 980,
    },
  },
  {
    id: 'track-dawn-hearth',
    title: '黎明前的壁爐微醺',
    subtitle: '爵士電鋼琴與柔和貝斯，適合局間休息與輕鬆閒聊',
    artist: '晚安老城區',
    category: 'afterparty',
    categoryLabel: '復盤微醺',
    duration: 122,
    accentHex: '#D4B886',
    sigil: 'vinyl',
    synthPreset: {
      bpm: 76,
      rootMidi: 57, // A3
      scaleOffsets: [0, 2, 4, 7, 9, 12],
      chordProgressions: [
        [0, 4, 7, 11],
        [5, 9, 12, 16],
        [2, 5, 9, 12],
        [7, 11, 14, 17],
      ],
      padWaveform: 'sine',
      leadWaveform: 'sine',
      pulseStrength: 0.18,
      filterCutoff: 1650,
    },
  },
  {
    id: 'track-vinyl-debrief',
    title: '散場黑膠 · 復盤夜話',
    subtitle: '溫潤黑膠質感Lo-Fi和弦，陪大家慢慢復盤每一個刀口',
    artist: '晚安老城區',
    category: 'afterparty',
    categoryLabel: '復盤微醺',
    duration: 110,
    accentHex: '#E5A94C',
    sigil: 'vinyl',
    synthPreset: {
      bpm: 74,
      rootMidi: 53, // F3
      scaleOffsets: [0, 2, 4, 5, 7, 9, 11, 12],
      chordProgressions: [
        [0, 4, 7, 11],
        [9, 12, 16, 19],
        [2, 5, 9, 12],
        [7, 11, 14, 17],
      ],
      padWaveform: 'triangle',
      leadWaveform: 'sine',
      pulseStrength: 0.2,
      filterCutoff: 1550,
    },
  },
  {
    id: 'track-village-masquerade',
    title: '白晝集市與偽裝',
    subtitle: '輕快弦樂撥奏與古典風笛感，天亮討論破冰專用',
    artist: '石橋民謠計畫',
    category: 'tavern',
    categoryLabel: '月下酒館',
    duration: 100,
    accentHex: '#C59B5F',
    sigil: 'chalice',
    synthPreset: {
      bpm: 94,
      rootMidi: 55, // G3
      scaleOffsets: [0, 2, 4, 5, 7, 9, 10, 12],
      chordProgressions: [
        [0, 4, 7],
        [10, 14, 17],
        [5, 9, 12],
        [0, 4, 7],
      ],
      padWaveform: 'triangle',
      leadWaveform: 'triangle',
      pulseStrength: 0.38,
      filterCutoff: 1450,
    },
  },
];

// Matches the authentic 13-seat layout from the user's 「黎洛X」 room screenshot
export const ROOM_SEATS: RoomSeat[] = [
  // Right column: Seats 1 - 8
  { seatNumber: 1, name: '老虎', side: 'right', isReady: true, avatarTone: '#2E4057', initial: '虎' },
  { seatNumber: 2, name: '空位', side: 'right', isReady: false, isEmpty: true, avatarTone: '#1F2430', initial: '2' },
  { seatNumber: 3, name: '你已經出局', side: 'right', isReady: true, isCurrentUser: true, avatarTone: '#7B342D', initial: '我' },
  { seatNumber: 4, name: '野蛋。', side: 'right', isReady: true, avatarTone: '#2B5B4A', initial: '野' },
  { seatNumber: 5, name: '紅燒月餅', side: 'right', isReady: true, avatarTone: '#6C4A2B', initial: '餅' },
  { seatNumber: 6, name: '腦花', side: 'right', isReady: true, avatarTone: '#394D5E', initial: '腦' },
  { seatNumber: 7, name: '只喜歡玩狼人', side: 'right', isReady: true, isHost: true, avatarTone: '#4E3B63', initial: '狼' },
  { seatNumber: 8, name: '真心', side: 'right', isReady: true, avatarTone: '#6B3E4B', initial: '真' },
  // Left column: Seats 13 down to 9 (matching physical screen layout)
  { seatNumber: 13, name: '空位', side: 'left', isReady: false, isEmpty: true, avatarTone: '#1F2430', initial: '13' },
  { seatNumber: 12, name: 'TDNqzMAs4U', side: 'left', isReady: true, avatarTone: '#444A59', initial: 'T' },
  { seatNumber: 11, name: 'DaR28McYLY', side: 'left', isReady: true, avatarTone: '#3B4C54', initial: 'D' },
  { seatNumber: 10, name: '第三方外援', side: 'left', isReady: true, avatarTone: '#5A4A2E', initial: '援' },
  { seatNumber: 9, name: '婷，', side: 'left', isReady: true, avatarTone: '#2E5A4C', initial: '婷' },
];

export const CURRENT_PLAYER = {
  seatNumber: 3,
  name: '你已經出局',
};

export const RECHARGE_PACKS: RechargePack[] = [
  {
    id: 'pack-60',
    tokens: 60,
    bonus: 0,
    priceLabel: '¥ 6',
    caption: '剛好足夠點播 1 首',
  },
  {
    id: 'pack-180',
    tokens: 180,
    bonus: 20,
    priceLabel: '¥ 18',
    caption: '贈 20 代幣 · 可點 3 首',
    recommended: true,
  },
  {
    id: 'pack-600',
    tokens: 600,
    bonus: 80,
    priceLabel: '¥ 60',
    caption: '贈 80 代幣 · 全場暢點',
  },
  {
    id: 'pack-1200',
    tokens: 1200,
    bonus: 200,
    priceLabel: '¥ 120',
    caption: '贈 200 代幣 · 門店常客',
  },
];

export function createInitialQueue(): {
  currentTrack: QueueItem;
  upcomingQueue: QueueItem[];
} {
  return {
    currentTrack: {
      queueId: 'init-now-1',
      track: BUILTIN_MUSIC_LIBRARY[0], // 血月鐘聲 · 午夜守夜人
      requesterSeat: 5,
      requesterName: '紅燒月餅',
      isCurrentUser: false,
      requestedAt: '22:14',
    },
    upcomingQueue: [
      {
        queueId: 'init-queue-2',
        track: BUILTIN_MUSIC_LIBRARY[2], // 黎洛酒館的琥珀燈
        requesterSeat: 1,
        requesterName: '老虎',
        isCurrentUser: false,
        requestedAt: '22:15',
      },
      {
        queueId: 'init-queue-3',
        track: BUILTIN_MUSIC_LIBRARY[5], // 警徽爭奪戰 · 倒數
        requesterSeat: 7,
        requesterName: '只喜歡玩狼人',
        isCurrentUser: false,
        requestedAt: '22:16',
      },
    ],
  };
}

export function formatTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatWaitEstimate(seconds: number): string {
  const safe = Math.max(0, Math.ceil(seconds));
  if (safe < 60) {
    return `約 ${safe} 秒後播放`;
  }
  const mins = Math.floor(safe / 60);
  const remSecs = safe % 60;
  if (remSecs === 0) {
    return `約 ${mins} 分鐘後播放`;
  }
  return `約 ${mins} 分 ${remSecs} 秒後播放`;
}
