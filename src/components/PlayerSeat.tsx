import React from 'react';
import {
  FloatingMoneyDelta,
  Player,
  PlayerReaction,
  PlayerSpeech,
  ReactionType,
} from '../types/game';
import { PlayingCard } from './PlayingCard';
import { UsdBadge } from './UsdBadge';

interface PlayerSeatProps {
  player: Player;
  isCurrentTurn: boolean;
  isThinking: boolean;
  floatingDeltas: FloatingMoneyDelta[];
  speech?: PlayerSpeech | null;
  reaction?: PlayerReaction | null;
  compactMobile?: boolean;
}

const RANK_LABELS_VN: Record<number, { title: string; color: string }> = {
  1: { title: 'Nhất (+$10)', color: 'from-amber-400 to-yellow-600 text-slate-950 border-amber-200' },
  2: { title: 'Nhì (+$5)', color: 'from-sky-400 to-blue-600 text-white border-sky-200' },
  3: { title: 'Ba (-$5)', color: 'from-slate-400 to-slate-600 text-white border-slate-300' },
  4: { title: 'Tư (-$10)', color: 'from-rose-500 to-red-700 text-white border-rose-300' },
};

const ReactionIconBadge: React.FC<{ type: ReactionType }> = ({ type }) => {
  switch (type) {
    case 'LAUGHING_CAT':
      return (
        <div className="flex flex-col items-center gap-0.5 px-2.5 py-1.5 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 border-2 border-white shadow-[0_8px_20px_rgba(251,191,36,0.75)] animate-bounce">
          <svg viewBox="0 0 64 64" className="w-9 h-9" aria-label="Mèo Cười">
            <polygon points="12,24 16,6 28,16" fill="#fb923c" stroke="#7c2d12" strokeWidth="2" />
            <polygon points="52,24 48,6 36,16" fill="#fb923c" stroke="#7c2d12" strokeWidth="2" />
            <polygon points="15,21 17,10 25,16" fill="#fed7aa" />
            <polygon points="49,21 47,10 39,16" fill="#fed7aa" />
            <circle cx="32" cy="36" r="22" fill="#fdba74" stroke="#7c2d12" strokeWidth="2" />
            <path d="M18 32 Q23 26 28 32" fill="none" stroke="#431407" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M36 32 Q41 26 46 32" fill="none" stroke="#431407" strokeWidth="2.8" strokeLinecap="round" />
            <circle cx="17" cy="39" r="3.5" fill="#fb7185" fillOpacity="0.65" />
            <circle cx="47" cy="39" r="3.5" fill="#fb7185" fillOpacity="0.65" />
            <path d="M23 41 Q32 54 41 41 Z" fill="#dc2626" stroke="#431407" strokeWidth="2" />
            <path d="M27 46 Q32 50 37 46" fill="#fda4af" />
            <line x1="7" y1="36" x2="15" y2="38" stroke="#7c2d12" strokeWidth="1.5" />
            <line x1="7" y1="41" x2="15" y2="41" stroke="#7c2d12" strokeWidth="1.5" />
            <line x1="57" y1="36" x2="49" y2="38" stroke="#7c2d12" strokeWidth="1.5" />
            <line x1="57" y1="41" x2="49" y2="41" stroke="#7c2d12" strokeWidth="1.5" />
          </svg>
          <span className="text-[10px] font-extrabold text-slate-950 whitespace-nowrap">
            Ha Ha Nhất!
          </span>
        </div>
      );

    case 'SECOND_PLACE':
      return (
        <div className="flex flex-col items-center gap-0.5 px-2.5 py-1.5 rounded-2xl bg-gradient-to-b from-sky-300 to-blue-500 border-2 border-white shadow-[0_8px_20px_rgba(56,189,248,0.65)] animate-bounce">
          <svg viewBox="0 0 64 64" className="w-9 h-9" aria-label="Về Nhì Vui Vẻ">
            <circle cx="32" cy="32" r="24" fill="#fde047" stroke="#0c4a6e" strokeWidth="2.2" />
            <rect x="14" y="22" width="16" height="10" rx="3" fill="#0f172a" />
            <rect x="34" y="22" width="16" height="10" rx="3" fill="#0f172a" />
            <line x1="30" y1="26" x2="34" y2="26" stroke="#0f172a" strokeWidth="2.5" />
            <path d="M22 41 Q32 49 43 39" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
            <path d="M52 10 L54 15 L59 17 L54 19 L52 24 L50 19 L45 17 L50 15 Z" fill="#ffffff" />
          </svg>
          <span className="text-[10px] font-extrabold text-white whitespace-nowrap">
            Về Nhì Ngon!
          </span>
        </div>
      );

    case 'SAD_FACE':
      return (
        <div className="flex flex-col items-center gap-0.5 px-2.5 py-1.5 rounded-2xl bg-gradient-to-b from-slate-600 to-slate-800 border-2 border-rose-300 shadow-[0_8px_20px_rgba(225,29,72,0.5)] animate-pulse">
          <svg viewBox="0 0 64 64" className="w-9 h-9" aria-label="Mặt Buồn">
            <circle cx="32" cy="32" r="24" fill="#cbd5e1" stroke="#334155" strokeWidth="2.2" />
            <path d="M17 24 L26 27" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M47 24 L38 27" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="23" cy="32" r="3" fill="#1e293b" />
            <circle cx="41" cy="32" r="3" fill="#1e293b" />
            <path d="M22 46 Q32 37 42 46" fill="none" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
            <path d="M43 36 C46 40 46 44 43 44 C40 44 40 40 43 36 Z" fill="#38bdf8" />
          </svg>
          <span className="text-[10px] font-extrabold text-rose-200 whitespace-nowrap">
            Thua Chót Rồi
          </span>
        </div>
      );

    case 'LAUGH':
      return (
        <div className="flex items-center gap-1 px-2.5 py-1 rounded-2xl bg-gradient-to-b from-emerald-300 to-emerald-500 border-2 border-white shadow-xl animate-bounce">
          <svg viewBox="0 0 48 48" className="w-7 h-7" aria-label="Cười Chặt">
            <circle cx="24" cy="24" r="20" fill="#fde047" stroke="#065f46" strokeWidth="2" />
            <path d="M13 18 Q17 13 21 18" fill="none" stroke="#064e3b" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M27 18 Q31 13 35 18" fill="none" stroke="#064e3b" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M14 27 Q24 39 34 27 Z" fill="#dc2626" stroke="#064e3b" strokeWidth="1.8" />
          </svg>
          <span className="text-[10px] font-extrabold text-slate-950 whitespace-nowrap">Ha Ha!</span>
        </div>
      );

    case 'CRY':
      return (
        <div className="flex items-center gap-1 px-2.5 py-1 rounded-2xl bg-gradient-to-b from-rose-500 to-red-700 border-2 border-rose-200 shadow-xl animate-bounce">
          <svg viewBox="0 0 48 48" className="w-7 h-7" aria-label="Khóc Bị Chặt">
            <circle cx="24" cy="24" r="20" fill="#fed7aa" stroke="#7f1d1d" strokeWidth="2" />
            <path d="M14 19 L20 22" stroke="#450a0a" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M34 19 L28 22" stroke="#450a0a" strokeWidth="2.2" strokeLinecap="round" />
            <rect x="15" y="23" width="3.5" height="11" rx="1.5" fill="#38bdf8" />
            <rect x="29.5" y="23" width="3.5" height="11" rx="1.5" fill="#38bdf8" />
            <path d="M17 34 Q24 28 31 34" fill="none" stroke="#450a0a" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          <span className="text-[10px] font-extrabold text-white whitespace-nowrap">Hu Hu!</span>
        </div>
      );

    case 'ANGRY_SHAKE':
      return (
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-2xl bg-gradient-to-b from-red-500 via-rose-600 to-red-800 border-2 border-amber-200 shadow-[0_6px_18px_rgba(225,29,72,0.8)] animate-angry-shake">
          {/* Furious Steam Face SVG */}
          <svg viewBox="0 0 48 48" className="w-7 h-7" aria-label="Giận Dữ Bị Chặt">
            <circle cx="24" cy="25" r="19" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2.2" />
            {/* Steam puffs */}
            <circle cx="8" cy="11" r="3.5" fill="#ffffff" fillOpacity="0.9" />
            <circle cx="40" cy="11" r="3.5" fill="#ffffff" fillOpacity="0.9" />
            {/* Sharp Furious Brows */}
            <path d="M12 16 L21 21" stroke="#450a0a" strokeWidth="3" strokeLinecap="round" />
            <path d="M36 16 L27 21" stroke="#450a0a" strokeWidth="3" strokeLinecap="round" />
            {/* Fierce Eyes */}
            <circle cx="17" cy="24" r="2.6" fill="#fef08a" />
            <circle cx="31" cy="24" r="2.6" fill="#fef08a" />
            {/* Gritted Clenched Teeth */}
            <rect x="15" y="30" width="18" height="7" rx="2.5" fill="#ffffff" stroke="#450a0a" strokeWidth="1.8" />
            <line x1="21" y1="30" x2="21" y2="37" stroke="#450a0a" strokeWidth="1.2" />
            <line x1="27" y1="30" x2="27" y2="37" stroke="#450a0a" strokeWidth="1.2" />
            <line x1="15" y1="33.5" x2="33" y2="33.5" stroke="#450a0a" strokeWidth="1.2" />
          </svg>
          <span className="text-[10px] font-extrabold text-amber-100 whitespace-nowrap">
            Tức Muốn Nổ!
          </span>
        </div>
      );

    case 'HAPPY_FIRE':
      return (
        <div className="flex items-center gap-1 px-2.5 py-1 rounded-2xl bg-gradient-to-b from-amber-300 to-orange-500 border-2 border-white shadow-lg animate-bounce">
          <svg viewBox="0 0 48 48" className="w-7 h-7" aria-label="Vui Rực Rỡ">
            <circle cx="24" cy="24" r="20" fill="#fde047" stroke="#9a3412" strokeWidth="2" />
            {/* Star Eyes */}
            <polygon points="17,14 19,19 23,19 20,22 21,26 17,23 13,26 14,22 11,19 15,19" fill="#ea580c" />
            <polygon points="31,14 33,19 37,19 34,22 35,26 31,23 27,26 28,22 25,19 29,19" fill="#ea580c" />
            <path d="M14 29 Q24 40 34 29 Z" fill="#dc2626" stroke="#7c2d12" strokeWidth="1.6" />
          </svg>
          <span className="text-[10px] font-extrabold text-slate-950 whitespace-nowrap">Quá Đã!</span>
        </div>
      );

    case 'HAPPY_COOL':
      return (
        <div className="flex items-center gap-1 px-2.5 py-1 rounded-2xl bg-gradient-to-b from-sky-300 to-indigo-500 border-2 border-white shadow-lg animate-bounce">
          <svg viewBox="0 0 48 48" className="w-7 h-7" aria-label="Ngầu Lòi">
            <circle cx="24" cy="24" r="20" fill="#fde047" stroke="#1e3a8a" strokeWidth="2" />
            <rect x="10" y="16" width="12" height="8" rx="3" fill="#0f172a" />
            <rect x="26" y="16" width="12" height="8" rx="3" fill="#0f172a" />
            <line x1="22" y1="19" x2="26" y2="19" stroke="#0f172a" strokeWidth="2.2" />
            <path d="M16 31 Q24 37 33 29" fill="none" stroke="#1e293b" strokeWidth="2.6" strokeLinecap="round" />
          </svg>
          <span className="text-[10px] font-extrabold text-white whitespace-nowrap">Đỉnh Nóc!</span>
        </div>
      );

    case 'HAPPY_WINK':
      return (
        <div className="flex items-center gap-1 px-2.5 py-1 rounded-2xl bg-gradient-to-b from-emerald-300 to-teal-500 border-2 border-white shadow-lg animate-bounce">
          <svg viewBox="0 0 48 48" className="w-7 h-7" aria-label="Nháy Mắt Vui">
            <circle cx="24" cy="24" r="20" fill="#fde047" stroke="#065f46" strokeWidth="2" />
            <path d="M12 20 Q17 15 22 20" fill="none" stroke="#064e3b" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="32" cy="19" r="3" fill="#064e3b" />
            <circle cx="13" cy="27" r="3" fill="#fb7185" fillOpacity="0.65" />
            <circle cx="35" cy="27" r="3" fill="#fb7185" fillOpacity="0.65" />
            <path d="M15 29 Q24 37 33 29" fill="none" stroke="#064e3b" strokeWidth="2.6" strokeLinecap="round" />
          </svg>
          <span className="text-[10px] font-extrabold text-slate-950 whitespace-nowrap">Ngầu Lòi!</span>
        </div>
      );

    case 'HAPPY_CHEER':
      return (
        <div className="flex items-center gap-1 px-2.5 py-1 rounded-2xl bg-gradient-to-b from-pink-300 to-rose-500 border-2 border-white shadow-lg animate-bounce">
          <svg viewBox="0 0 48 48" className="w-7 h-7" aria-label="Hào Hứng">
            <circle cx="24" cy="24" r="20" fill="#fde047" stroke="#881337" strokeWidth="2" />
            <path d="M13 20 Q17 14 21 20" fill="none" stroke="#881337" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M27 20 Q31 14 35 20" fill="none" stroke="#881337" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M15 28 Q24 39 33 28 Z" fill="#ffffff" stroke="#881337" strokeWidth="1.8" />
          </svg>
          <span className="text-[10px] font-extrabold text-white whitespace-nowrap">Lên Luôn!</span>
        </div>
      );

    case 'ANNOYED_GRUMPY':
      return (
        <div className="flex items-center gap-1 px-2.5 py-1 rounded-2xl bg-gradient-to-b from-slate-500 to-slate-700 border-2 border-amber-300/70 shadow-lg">
          <svg viewBox="0 0 48 48" className="w-7 h-7" aria-label="Khó Chịu">
            <circle cx="24" cy="24" r="20" fill="#fdba74" stroke="#7c2d12" strokeWidth="2" />
            <path d="M12 17 L21 20" stroke="#431407" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M36 17 L27 20" stroke="#431407" strokeWidth="2.4" strokeLinecap="round" />
            <line x1="14" y1="23" x2="20" y2="23" stroke="#431407" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="28" y1="23" x2="34" y2="23" stroke="#431407" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M17 34 Q24 29 31 34" fill="none" stroke="#431407" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          <span className="text-[10px] font-extrabold text-amber-200 whitespace-nowrap">Hừ! Đen Quá</span>
        </div>
      );

    case 'ANNOYED_SWEAT':
      return (
        <div className="flex items-center gap-1 px-2.5 py-1 rounded-2xl bg-gradient-to-b from-cyan-800 to-slate-800 border-2 border-sky-300/70 shadow-lg">
          <svg viewBox="0 0 48 48" className="w-7 h-7" aria-label="Toát Mồ Hôi">
            <circle cx="24" cy="24" r="20" fill="#fcd34d" stroke="#1e293b" strokeWidth="2" />
            <circle cx="17" cy="22" r="2.6" fill="#0f172a" />
            <circle cx="31" cy="22" r="2.6" fill="#0f172a" />
            <path d="M17 33 Q24 30 31 33" fill="none" stroke="#0f172a" strokeWidth="2.3" strokeLinecap="round" />
            <path d="M38 11 C42 17 42 22 38 22 C34 22 34 17 38 11 Z" fill="#38bdf8" stroke="#0284c7" strokeWidth="1.2" />
          </svg>
          <span className="text-[10px] font-extrabold text-sky-200 whitespace-nowrap">Bó Tay...</span>
        </div>
      );

    case 'ANNOYED_EYEROLL':
      return (
        <div className="flex items-center gap-1 px-2.5 py-1 rounded-2xl bg-gradient-to-b from-amber-700 to-stone-800 border-2 border-amber-300/70 shadow-lg">
          <svg viewBox="0 0 48 48" className="w-7 h-7" aria-label="Ngán Ngẩm">
            <circle cx="24" cy="24" r="20" fill="#fde68a" stroke="#451a03" strokeWidth="2" />
            <circle cx="17" cy="20" r="4.2" fill="#ffffff" stroke="#451a03" strokeWidth="1.5" />
            <circle cx="31" cy="20" r="4.2" fill="#ffffff" stroke="#451a03" strokeWidth="1.5" />
            <circle cx="17" cy="17.5" r="2" fill="#0f172a" />
            <circle cx="31" cy="17.5" r="2" fill="#0f172a" />
            <path d="M18 33 L30 31" fill="none" stroke="#451a03" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          <span className="text-[10px] font-extrabold text-amber-100 whitespace-nowrap">Chán Ghê!</span>
        </div>
      );

    case 'ANNOYED_SIGH':
      return (
        <div className="flex items-center gap-1 px-2.5 py-1 rounded-2xl bg-gradient-to-b from-rose-900 to-slate-800 border-2 border-rose-300/70 shadow-lg">
          <svg viewBox="0 0 48 48" className="w-7 h-7" aria-label="Ức Chế">
            <circle cx="24" cy="24" r="20" fill="#fed7aa" stroke="#7f1d1d" strokeWidth="2" />
            <path d="M12 18 L20 22" stroke="#450a0a" strokeWidth="2.3" strokeLinecap="round" />
            <path d="M36 18 L28 22" stroke="#450a0a" strokeWidth="2.3" strokeLinecap="round" />
            <path d="M14 24 Q17 26 20 24" fill="none" stroke="#450a0a" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M28 24 Q31 26 34 24" fill="none" stroke="#450a0a" strokeWidth="2.2" strokeLinecap="round" />
            <ellipse cx="24" cy="34" rx="4.5" ry="3" fill="#7f1d1d" />
          </svg>
          <span className="text-[10px] font-extrabold text-rose-200 whitespace-nowrap">Ức Thiệt!</span>
        </div>
      );
  }
};

export const PlayerSeat: React.FC<PlayerSeatProps> = ({
  player,
  isCurrentTurn,
  isThinking,
  floatingDeltas,
  speech,
  reaction,
  compactMobile = false,
}) => {
  const isNorth = player.position === 'north';
  const isWest = player.position === 'west';
  const isEast = player.position === 'east';
  const isSouth = player.position === 'south';

  const myDeltas = floatingDeltas.filter((d) => d.playerId === player.id);

  const isAngryShaking = reaction?.type === 'ANGRY_SHAKE';
  const isAnnoyedWobble =
    reaction?.type === 'ANNOYED_GRUMPY' ||
    reaction?.type === 'ANNOYED_SWEAT' ||
    reaction?.type === 'ANNOYED_EYEROLL' ||
    reaction?.type === 'ANNOYED_SIGH';

  // Position speech bubble inward toward center of table so it never clips off-screen
  const speechPosClass = isNorth
    ? 'top-full mt-2 left-1/2 -translate-x-1/2'
    : isWest
    ? 'left-full ml-2 top-1/2 -translate-y-1/2'
    : isEast
    ? 'right-full mr-2 top-1/2 -translate-y-1/2'
    : '-top-11 left-1/2 -translate-x-1/2';

  const reactionPosClass = isNorth
    ? 'top-full mt-1 -right-14'
    : isWest
    ? '-top-11 left-1/2 -translate-x-1/2'
    : isEast
    ? '-top-11 left-1/2 -translate-x-1/2'
    : '-top-12 left-2';

  const renderBotCardStack = () => {
    if (player.isHuman) return null;
    if (player.hand.length === 0) {
      return (
        <div className="px-2 py-0.5 rounded-lg bg-black/55 border border-emerald-400/30 text-[10px] font-bold text-emerald-300 whitespace-nowrap">
          Hết Bài
        </div>
      );
    }

    return (
      <div className="relative flex items-center justify-center">
        <div className="relative w-9 h-[52px] sm:w-10 sm:h-[58px]">
          {player.hand.length > 2 && (
            <div className="absolute -left-1 -top-0.5 opacity-80 pointer-events-none">
              <PlayingCard faceDown size="xs" />
            </div>
          )}
          <div className="relative z-10">
            <PlayingCard faceDown size="xs" />
          </div>
          <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
            <span className="font-mono-num px-1.5 py-0.5 rounded bg-black/80 border border-amber-300/60 text-amber-200 text-xs font-extrabold shadow">
              {player.hand.length}
            </span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      className={`relative flex ${
        isNorth
          ? 'flex-row items-center gap-2'
          : isWest || isEast
          ? 'flex-col items-center gap-1'
          : 'flex-row items-center gap-2'
      }`}
    >
      {/* Floating Chop / Money Delta Animations */}
      {myDeltas.map((delta) => (
        <div
          key={delta.id}
          className={`pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 z-50 px-2.5 py-1 rounded-xl font-mono-num font-extrabold text-xs whitespace-nowrap shadow-xl border animate-bounce ${
            delta.amount >= 0
              ? 'bg-emerald-500 text-slate-950 border-emerald-200'
              : 'bg-rose-600 text-white border-rose-200'
          }`}
        >
          {delta.amount >= 0 ? `+$${delta.amount}` : `-$${Math.abs(delta.amount)}`} · {delta.label}
        </div>
      ))}

      {/* Reaction Icon Overlay */}
      {reaction && (
        <div className={`pointer-events-none absolute z-50 ${reactionPosClass}`}>
          <ReactionIconBadge type={reaction.type} />
        </div>
      )}

      {/* Playful Chat Speech Bubble (3 seconds auto-hide) */}
      {speech && (
        <div
          className={`pointer-events-none absolute z-50 px-3 py-1.5 rounded-2xl bg-white text-slate-950 font-extrabold text-xs sm:text-sm shadow-[0_6px_18px_rgba(0,0,0,0.45)] border-2 whitespace-nowrap ${
            isAngryShaking ? 'border-rose-600 text-rose-800' : 'border-amber-400'
          } ${speechPosClass}`}
        >
          “{speech.text}”
        </div>
      )}

      {/* Main 3D Player Info Card (Shakes when chopped, Running Light Ring on Turn!) */}
      <div
        className={`relative rounded-2xl transition-transform duration-200 ${
          isCurrentTurn && player.finishRank === null && !isAngryShaking ? 'scale-[1.04]' : ''
        } ${
          compactMobile
            ? isSouth
              ? 'max-w-[144px]'
              : 'max-w-[134px]'
            : isSouth
            ? 'max-w-[205px] sm:max-w-[225px]'
            : 'max-w-[160px] sm:max-w-[190px]'
        }`}
      >
        {/* Running Rotating Border Light Indicator for Active Turn */}
        {isCurrentTurn && player.finishRank === null && !isAngryShaking && (
          <div
            className="pointer-events-none absolute -inset-[3.5px] rounded-[19px] overflow-hidden shadow-[0_0_24px_rgba(251,191,36,0.8)] z-0"
            aria-hidden="true"
          >
            <div className="turn-ring-spinner" />
          </div>
        )}

        <div
          className={`relative z-10 flex items-center rounded-2xl border-2 ${
            compactMobile ? 'gap-1.5 p-1' : 'gap-2 p-1.5'
          } ${
            isAngryShaking
              ? 'bg-gradient-to-b from-rose-900/95 to-red-950/95 border-rose-400 ring-4 ring-rose-500/70 shadow-[0_0_26px_rgba(244,63,94,0.85)] animate-angry-shake'
              : isCurrentTurn && player.finishRank === null
              ? 'bg-gradient-to-b from-emerald-900 to-emerald-950 border-amber-300/75 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]'
              : 'panel-3d border-amber-300/30'
          } ${isAnnoyedWobble && !isAngryShaking ? 'animate-grumpy-wobble' : ''}`}
        >
        {/* 3D Avatar Frame */}
        <div
          className={`relative rounded-xl overflow-hidden border-2 shrink-0 shadow-md bg-slate-900 ${
            isAngryShaking ? 'border-rose-400' : 'border-amber-300/80'
          } ${compactMobile ? 'w-8 h-8' : 'w-10 h-10 sm:w-12 sm:h-12'}`}
        >
          <img
            src={player.avatar}
            alt={player.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          {isCurrentTurn && !isAngryShaking && (
            <div className="absolute inset-0 ring-2 ring-inset ring-amber-300/80 pointer-events-none" />
          )}
          {isAngryShaking && (
            <div className="absolute inset-0 bg-rose-600/25 pointer-events-none" />
          )}
        </div>

        {/* Name, Gender, 3D USD Money Stack */}
        <div className="min-w-0 flex flex-col gap-0.5">
          <span
            className={`font-extrabold text-white truncate ${
              compactMobile ? 'text-[11px]' : 'text-xs sm:text-sm'
            }`}
          >
            {player.name}
          </span>
          <div
            className={`font-semibold text-emerald-200/85 truncate ${
              compactMobile ? 'text-[9px]' : 'text-[10px]'
            }`}
          >
            Giới Tính: {player.gender}
          </div>
          <UsdBadge amount={player.money} compact />
        </div>

        {/* Status Overlays (Turn / Thinking / Passed / Finish Rank) */}
        {player.finishRank !== null && (
          <div
            className={`absolute -top-3 -right-2 z-30 px-2 py-0.5 rounded-lg text-[10px] font-extrabold border bg-gradient-to-b shadow-lg whitespace-nowrap ${
              RANK_LABELS_VN[player.finishRank]?.color || ''
            }`}
          >
            {player.finishRank === 4 && player.hand.length === 13
              ? 'Cóng (-$20)'
              : RANK_LABELS_VN[player.finishRank]?.title}
          </div>
        )}

        {player.finishRank === null && player.passedInTrick && (
          <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 z-30 px-2 py-0.5 rounded-md bg-slate-800/95 border border-slate-400/50 text-[10px] font-bold text-slate-200 shadow whitespace-nowrap">
            Bỏ Lượt
          </div>
        )}

        {isCurrentTurn && player.finishRank === null && (
          <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 z-30 px-2 py-0.5 rounded-md bg-amber-400 text-slate-950 text-[10px] font-extrabold shadow-md whitespace-nowrap">
            {isThinking ? 'Đang Suy Nghĩ...' : player.isHuman ? 'Lượt Của Bạn' : 'Đang Đánh'}
          </div>
        )}
        </div>
      </div>

      {/* Bot Face-Down Card Stack */}
      {!isSouth && renderBotCardStack()}
    </div>
  );
};
