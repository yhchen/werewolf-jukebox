import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Coins, X } from 'lucide-react';
import { RECHARGE_PACKS, SONG_COST, type MusicTrack, type RechargePack } from '../data/jukeboxData';

interface RechargeModalProps {
  isOpen: boolean;
  tokens: number;
  pendingTrack: MusicTrack | null;
  onClose: () => void;
  onRecharge: (addedTokens: number) => void;
  onResumeRequest: (track: MusicTrack) => void;
}

export function RechargeModal({
  isOpen,
  tokens,
  pendingTrack,
  onClose,
  onRecharge,
  onResumeRequest,
}: RechargeModalProps) {
  const [selectedPackId, setSelectedPackId] = useState<string>(RECHARGE_PACKS[1].id);
  const [justRechargedAmount, setJustRechargedAmount] = useState<number | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setJustRechargedAmount(null);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const selectedPack: RechargePack =
    RECHARGE_PACKS.find((p) => p.id === selectedPackId) ?? RECHARGE_PACKS[0];
  const shortfall = Math.max(0, SONG_COST - tokens);
  const isNowEnough = tokens >= SONG_COST;

  const handleConfirmRecharge = () => {
    const totalAdded = selectedPack.tokens + selectedPack.bonus;
    onRecharge(totalAdded);
    setJustRechargedAmount(totalAdded);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#05060A]/82 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="遊戲代幣充值提示"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-[#161924] border border-[#D4B886]/32 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#D4B886]/16 flex items-center justify-between bg-[#12151E]">
          <div className="flex items-center gap-2.5">
            {pendingTrack && !isNowEnough ? (
              <AlertCircle className="w-5 h-5 text-[#E05A4B]" aria-hidden="true" />
            ) : (
              <Coins className="w-5 h-5 text-[#E5A94C]" aria-hidden="true" />
            )}
            <h3 className="font-display text-lg font-bold text-[#F3EFE6]">
              {pendingTrack && !isNowEnough ? '遊戲代幣不足' : '充值遊戲代幣'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉充值視窗"
            className="w-9 h-9 rounded-lg bg-[#1C202E] hover:bg-[#262C3D] text-[#B8B2A6] hover:text-[#F3EFE6] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Context Banner */}
          {pendingTrack && !isNowEnough && (
            <div className="bg-[#C94638]/12 border border-[#C94638]/35 rounded-xl p-4 space-y-1.5">
              <p className="text-sm font-medium text-[#F3EFE6]">
                點播《{pendingTrack.title}》需要{' '}
                <span className="font-numeric text-[#F0C475] font-semibold">
                  {SONG_COST} 代幣
                </span>
              </p>
              <p className="text-xs text-[#D8D3C8]">
                目前餘額{' '}
                <span className="font-numeric text-[#E05A4B] font-semibold">
                  {tokens.toLocaleString()} 代幣
                </span>
                ，還差{' '}
                <span className="font-numeric text-[#F3EFE6] font-semibold">
                  {shortfall} 代幣
                </span>
                。請先充值後繼續點歌。
              </p>
            </div>
          )}

          {justRechargedAmount !== null && (
            <div className="bg-[#34B37A]/14 border border-[#34B37A]/40 rounded-xl p-4 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#34B37A] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#F3EFE6]">
                  已成功充值 +{justRechargedAmount.toLocaleString()} 遊戲代幣
                </p>
                <p className="text-xs text-[#D8D3C8]">
                  當前可用餘額：
                  <span className="font-numeric text-[#E5A94C] font-semibold ml-1">
                    {tokens.toLocaleString()} 代幣
                  </span>
                </p>
              </div>
            </div>
          )}

          {!pendingTrack && justRechargedAmount === null && (
            <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-[#11141C] border border-[#D4B886]/16">
              <span className="text-xs text-[#B8B2A6]">當前帳戶餘額</span>
              <span className="font-numeric text-base font-semibold text-[#E5A94C]">
                {tokens.toLocaleString()} 代幣
              </span>
            </div>
          )}

          {/* Recharge Pack Grid */}
          <div className="space-y-2.5">
            <div className="text-xs text-[#B8B2A6]">選擇充值方案（UE 演示即時到帳）</div>
            <div className="grid grid-cols-2 gap-3">
              {RECHARGE_PACKS.map((pack) => {
                const isSelected = pack.id === selectedPack.id;
                return (
                  <button
                    key={pack.id}
                    type="button"
                    onClick={() => setSelectedPackId(pack.id)}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E5A94C] ${
                      isSelected
                        ? 'bg-[#232838] border-[#E5A94C]'
                        : 'bg-[#12151E] border-[#D4B886]/18 hover:border-[#D4B886]/40'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-numeric text-lg font-bold text-[#F3EFE6]">
                        +{pack.tokens}
                      </span>
                      <span className="font-numeric text-xs font-semibold text-[#E5A94C]">
                        {pack.priceLabel}
                      </span>
                    </div>
                    <div className="mt-1 text-[11px] text-[#B8B2A6] leading-snug">
                      {pack.caption}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-[#D4B886]/16 bg-[#12151E] flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="h-11 px-4 rounded-lg bg-[#1C202E] hover:bg-[#262C3D] text-xs font-medium text-[#D8D3C8] transition-colors cursor-pointer whitespace-nowrap"
          >
            {justRechargedAmount !== null ? '完成' : '取消'}
          </button>

          {pendingTrack && isNowEnough ? (
            <button
              type="button"
              onClick={() => onResumeRequest(pendingTrack)}
              className="h-11 px-5 rounded-lg bg-[#34B37A] hover:bg-[#3EC689] text-[#0B120E] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              立即點播《{pendingTrack.title.slice(0, 8)}
              {pendingTrack.title.length > 8 ? '…' : ''}》
            </button>
          ) : (
            <button
              type="button"
              onClick={handleConfirmRecharge}
              className="h-11 px-5 rounded-lg bg-[#E5A94C] hover:bg-[#F0C475] text-[#111318] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              立即充值 {selectedPack.priceLabel}（+{selectedPack.tokens + selectedPack.bonus} 代幣）
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
