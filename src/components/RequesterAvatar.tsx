import { getPlayerProfileBySeat } from '../data/jukeboxData';

interface RequesterAvatarProps {
  seatNumber: number;
  requesterName: string;
  size?: 'sm' | 'md';
  showName?: boolean;
  onSelectPlayer: (seatNumber: number, fallbackName: string) => void;
}

export function RequesterAvatar({
  seatNumber,
  requesterName,
  size = 'sm',
  showName = false,
  onSelectPlayer,
}: RequesterAvatarProps) {
  const profile = getPlayerProfileBySeat(seatNumber, requesterName);
  const avatarDim = size === 'md' ? 'w-10 h-10 text-sm' : 'w-8 h-8 text-xs';
  const badgeDim =
    size === 'md'
      ? 'min-w-[18px] h-[18px] text-[10px] -right-1 -bottom-1'
      : 'min-w-[16px] h-[16px] text-[9px] -right-1 -bottom-1';

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onSelectPlayer(seatNumber, requesterName);
      }}
      aria-label={`查看 ${seatNumber}號位 ${requesterName} 的角色詳情`}
      title={`點擊查看 ${seatNumber}號位 ${requesterName} 的角色詳情`}
      className="group inline-flex items-center gap-2.5 text-left rounded-full pr-2.5 pl-0.5 py-0.5 hover:bg-[#E5A94C]/10 transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[#E5A94C]"
    >
      <span
        className={`relative ${avatarDim} rounded-full flex items-center justify-center font-display font-bold text-[#F3EFE6] border border-[#D4B886]/45 group-hover:border-[#E5A94C] group-hover:scale-105 shadow-md transition-all shrink-0`}
        style={{ backgroundColor: profile.avatarTone }}
      >
        <span aria-hidden="true">{profile.initial}</span>
        <span
          className={`absolute ${badgeDim} px-1 rounded-full bg-[#11141C] border border-[#E5A94C]/65 text-[#F0C475] font-numeric font-semibold flex items-center justify-center leading-none`}
        >
          {seatNumber}
        </span>
      </span>

      {showName && (
        <span className="min-w-0 leading-tight">
          <span className="block text-xs font-medium text-[#F3EFE6] group-hover:text-[#F0C475] group-hover:underline truncate max-w-[120px] transition-colors">
            {requesterName}
          </span>
          <span className="block text-[10px] text-[#8E897F] group-hover:text-[#D4B886] transition-colors">
            {seatNumber}號位 · 點看詳情
          </span>
        </span>
      )}
    </button>
  );
}
