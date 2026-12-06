import React from 'react';
import { Trophy, AlertTriangle, BookOpen, RefreshCw, X } from 'lucide-react';
import { RefundNotice, RoundSummary } from '../types/game';
import { UsdBadge } from './UsdBadge';

interface ExitConfirmModalProps {
  isOpen: boolean;
  onConfirmOk: () => void;
  onCancelNo: () => void;
}

export const ExitConfirmModal: React.FC<ExitConfirmModalProps> = ({
  isOpen,
  onConfirmOk,
  onCancelNo,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="panel-3d w-full max-w-md rounded-3xl border-2 border-amber-400/60 p-6 text-center">
        <div className="mx-auto mb-3 w-12 h-12 rounded-2xl bg-rose-500/20 border border-rose-400/50 flex items-center justify-center">
          <AlertTriangle className="w-6 h-6 text-rose-400" />
        </div>
        <h2 className="text-xl font-extrabold text-amber-200">
          Bạn Có Chắc Chắn Thoát Không?
        </h2>
        <p className="mt-2 text-sm text-emerald-100/85 leading-relaxed font-medium">
          Tiền Sẽ Về Lại Như Ban Đầu ($1,000 USD) Và Tất Cả Người Chơi Cùng Bot Sẽ Chơi Lại Từ Đầu.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onCancelNo}
            className="btn-3d-slate py-3 px-4 rounded-xl text-white font-extrabold text-sm sm:text-base cursor-pointer whitespace-nowrap"
          >
            Không
          </button>
          <button
            type="button"
            onClick={onConfirmOk}
            className="btn-3d-crimson py-3 px-4 rounded-xl text-white font-extrabold text-sm sm:text-base cursor-pointer whitespace-nowrap"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
};

interface RefundModalProps {
  notice: RefundNotice | null;
  onAcknowledge: () => void;
}

export const RefundModal: React.FC<RefundModalProps> = ({ notice, onAcknowledge }) => {
  if (!notice) return null;

  const isBotReplaced = notice.kind === 'BOT_REPLACED';

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="panel-3d w-full max-w-md rounded-3xl border-2 border-emerald-400/70 p-6 text-center">
        <div className="mx-auto mb-3 w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center">
          <RefreshCw className="w-6 h-6 text-emerald-300" />
        </div>

        {isBotReplaced ? (
          <>
            <h2 className="text-lg sm:text-xl font-extrabold text-amber-300">
              Thông Báo Thay Người Chơi Trong Phòng
            </h2>
            <div className="mt-3 space-y-2.5 text-sm text-white font-semibold leading-relaxed text-left bg-black/35 rounded-2xl p-3.5 border border-emerald-500/30">
              <p>
                <span className="text-rose-300 font-extrabold">Bước 1 (Rời Phòng):</span>{' '}
                Người Chơi <span className="text-amber-300 font-extrabold">{notice.playerName}</span> (Giới Tính:{' '}
                <span className="text-sky-300 font-extrabold">{notice.gender}</span>) Đã Hết $1,000 USD Và Tự Rời Khỏi Phòng.
              </p>
              <p>
                <span className="text-emerald-300 font-extrabold">Bước 2 (Vào Phòng):</span>{' '}
                Chào Đón <span className="text-amber-300 font-extrabold">{notice.newPlayerName}</span> (Giới Tính:{' '}
                <span className="text-sky-300 font-extrabold">{notice.newGender}</span>) Mang Theo{' '}
                <span className="text-emerald-300 font-extrabold">$1,000 USD</span> Vừa Vào Bàn Thay Thế!
              </p>
            </div>
          </>
        ) : (
          <>
            <h2 className="text-lg sm:text-xl font-extrabold text-amber-300">
              Thông Báo Hoàn Tiền Chơi Vui Vẻ
            </h2>
            <p className="mt-3 text-sm sm:text-base text-white font-semibold leading-relaxed">
              Người Chơi <span className="text-amber-300 font-extrabold">{notice.playerName}</span> (Giới Tính:{' '}
              <span className="text-sky-300 font-extrabold">{notice.gender}</span>) Đã Hết $1,000 USD Và Được Hoàn Lại{' '}
              <span className="text-emerald-300 font-extrabold">$1,000 USD</span> Để Tiếp Tục Chơi Vui Vẻ!
            </p>
          </>
        )}

        <button
          type="button"
          onClick={onAcknowledge}
          className="btn-3d-emerald mt-5 w-full py-3 px-6 rounded-xl text-slate-950 font-extrabold text-base cursor-pointer whitespace-nowrap"
        >
          Tiếp Tục Chơi
        </button>
      </div>
    </div>
  );
};

interface RoundSummaryModalProps {
  summary: RoundSummary | null;
  onNextRound: () => void;
}

const FINISH_NAMES: Record<number, string> = {
  1: 'Về Nhất',
  2: 'Về Nhì',
  3: 'Về Ba',
  4: 'Về Tư (Chót)',
};

export const RoundSummaryModal: React.FC<RoundSummaryModalProps> = ({
  summary,
  onNextRound,
}) => {
  if (!summary) return null;

  const sortedPlayers = [...summary.players].sort((a, b) => a.finishRank - b.finishRank);

  return (
    <div className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
      <div className="panel-3d w-full max-w-2xl rounded-3xl border-2 border-amber-400/70 p-4 sm:p-6 max-h-[92vh] overflow-y-auto">
        <div className="flex flex-col items-center text-center mb-4">
          <div className="w-11 h-11 rounded-2xl bg-amber-400/20 border border-amber-300/60 flex items-center justify-center mb-2">
            <Trophy className="w-6 h-6 text-amber-300" />
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-amber-300">
            {summary.isInstantWin
              ? `Tới Trắng: ${summary.instantWinLabel}`
              : 'Tổng Kết Ván Bài Tiến Lên'}
          </h2>
          <p className="text-xs sm:text-sm text-emerald-100/80 mt-1 font-medium">
            {summary.isInstantWin
              ? 'Người Thắng Tới Trắng Nhận +$20 USD Từ Mỗi Nhà'
              : 'Người Về Nhất Sẽ Được Quyền Đánh Trước Ở Ván Tiếp Theo'}
          </p>
        </div>

        <div className="space-y-2.5">
          {sortedPlayers.map((p) => (
            <div
              key={p.playerId}
              className={`flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 rounded-2xl p-2.5 sm:p-3 border ${
                p.finishRank === 1
                  ? 'bg-amber-500/15 border-amber-400/60'
                  : 'bg-black/40 border-emerald-500/25'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={p.avatar}
                  alt={p.name}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-xl object-cover border border-amber-300/60 shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-sm sm:text-base text-white truncate">
                      {p.name}
                    </span>
                    <span className="text-[11px] font-semibold text-emerald-200/80">
                      ({p.gender})
                    </span>
                  </div>
                  <div className="text-xs font-bold text-amber-300">
                    {summary.isInstantWin && p.finishRank === 1
                      ? 'Tới Trắng (+$60 USD)'
                      : summary.isInstantWin
                      ? 'Thua Tới Trắng (-$20 USD)'
                      : p.isCong
                      ? `Bị Xử Cóng 13 Lá (-$${p.congPenalty ?? 20} USD)`
                      : FINISH_NAMES[p.finishRank]}
                    {p.thoiItems.length > 0 && (
                      <span className="text-rose-300 ml-2">
                        · {p.thoiItems.map((t) => `${t.label} (-$${t.amount})`).join(', ')}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 ml-auto shrink-0">
                <span
                  className={`font-mono-num text-sm font-extrabold ${
                    p.totalRoundDelta >= 0 ? 'text-emerald-300' : 'text-rose-400'
                  }`}
                >
                  {p.totalRoundDelta >= 0
                    ? `+$${p.totalRoundDelta}`
                    : `-$${Math.abs(p.totalRoundDelta)}`}
                </span>
                <UsdBadge amount={p.finalMoney} compact />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 flex justify-center">
          <button
            type="button"
            onClick={onNextRound}
            className="btn-3d-gold px-8 py-3 rounded-2xl text-slate-950 font-extrabold text-base cursor-pointer whitespace-nowrap"
          >
            Chơi Tiếp
          </button>
        </div>
      </div>
    </div>
  );
};

interface RulesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="panel-3d w-full max-w-xl rounded-3xl border-2 border-amber-400/60 p-5 sm:p-6 max-h-[88vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-emerald-500/30 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-amber-300" />
            <h2 className="text-lg sm:text-xl font-extrabold text-amber-300">
              Luật Chơi Tiến Lên Miền Nam Chuẩn
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 text-xs sm:text-sm text-emerald-50/90 leading-relaxed font-medium">
          <p>
            <strong className="text-amber-300">Thứ Tự Chất:</strong> Bích (♠) &lt; Chuồn (♣) &lt; Rô (♦) &lt; Cơ (♥). Lá Nhỏ Nhất Là 3 Bích, Lớn Nhất Là 2 Cơ.
          </p>
          <p>
            <strong className="text-amber-300">Luật Tới Trắng (Thắng Liền -$20 Mỗi Nhà):</strong> Sảnh 13 Lá Từ 3 Tới Ách, 5 Đôi Thông Liền Nhau, 6 Đôi Bất Kỳ, Tứ Quý Heo, Hoặc Tứ Quý 3.
          </p>
          <p>
            <strong className="text-amber-300">Luật Chặt &amp; Chặt Chồng (Cộng Tiền Ngay):</strong> 3 Đôi Thông Chặt 1 Heo Hoặc 3 Đôi Thông Nhỏ Hơn · Tứ Quý Chặt Heo, Đôi Heo, 3 Đôi Thông, Tứ Quý Nhỏ Hơn · 4 Đôi Thông Chặt Tất Cả Trên Hoặc 4 Đôi Thông Nhỏ Hơn.
          </p>
          <p>
            <strong className="text-amber-300">Tính Tiền Kết Ván (Nhất Nhì Ba Tư):</strong> Nhất +$10 · Nhì +$5 · Ba -$5 · Tư -$10.
          </p>
          <p>
            <strong className="text-amber-300">Luật Thối Heo &amp; Thối Hàng (Nhà Chót Chịu Phạt):</strong> Heo Đen -$5 · Heo Đỏ -$10 · 3 Đôi Thông -$10 · Tứ Quý -$20 · 4 Đôi Thông -$20.
          </p>
          <p>
            <strong className="text-amber-300">Luật Xử Thắng Cóng (Còn Nguyên 13 Lá):</strong> Khi Có Người Về Nhất Mà Đối Thủ Chưa Đánh Ra Lá Nào (Còn Đủ 13 Lá) Sẽ Bị Xử Thua Chót -$20 USD Kèm Phạt Thối Heo/Hàng, Toàn Bộ Tiền Này Người Về Nhất Hưởng Hết.
          </p>
          <p>
            <strong className="text-amber-300">Hoàn Tiền &amp; Đổi Bot:</strong> Hết $1,000 USD Người Chơi Được Hoàn Lại $1,000 USD, Còn Bot Hết Tiền Sẽ Tự Rời Phòng Và Có Bot Mới Vào Thay Thế.
          </p>
        </div>

        <div className="mt-5 text-right">
          <button
            type="button"
            onClick={onClose}
            className="btn-3d-gold px-6 py-2.5 rounded-xl text-slate-950 font-extrabold text-sm cursor-pointer"
          >
            Đã Hiểu
          </button>
        </div>
      </div>
    </div>
  );
};
