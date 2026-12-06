import React from 'react';
import { Card, Suit } from '../types/game';
import { isRedSuit, RANK_LABELS, SUIT_SYMBOLS } from '../engine/tienLenRules';

interface PlayingCardProps {
  card?: Card;
  faceDown?: boolean;
  selected?: boolean;
  highlighted?: boolean;
  dimmed?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'hand' | 'hand-xs' | 'hand-sm';
  onClick?: () => void;
  className?: string;
  style?: React.CSSProperties;
}

const SIZE_CLASSES: Record<NonNullable<PlayingCardProps['size']>, string> = {
  xs: 'w-9 h-[52px] rounded-md',
  sm: 'w-11 h-[64px] sm:w-13 sm:h-[74px] rounded-lg',
  md: 'w-13 h-[76px] sm:w-[66px] sm:h-[94px] rounded-lg',
  lg: 'w-[60px] h-[88px] sm:w-[74px] sm:h-[106px] md:w-[82px] md:h-[118px] rounded-xl',
  hand: 'w-[48px] h-[70px] lg:w-[50px] lg:h-[74px] xl:w-[56px] xl:h-[82px] rounded-lg',
  'hand-xs': 'w-[34px] h-[50px] rounded-md',
  'hand-sm': 'w-[42px] h-[62px] rounded-lg',
};

const SuitIcon: React.FC<{ suit: Suit; className?: string }> = ({ suit, className = '' }) => {
  const symbol = SUIT_SYMBOLS[suit];
  return <span className={className}>{symbol}</span>;
};

export const PlayingCard: React.FC<PlayingCardProps> = ({
  card,
  faceDown = false,
  selected = false,
  highlighted = false,
  dimmed = false,
  size = 'lg',
  onClick,
  className = '',
  style,
}) => {
  const sizeClass = SIZE_CLASSES[size];

  if (faceDown || !card) {
    return (
      <div
        onClick={onClick}
        style={style}
        className={`relative select-none ${sizeClass} bg-white p-[2.5px] shadow-[0_5px_12px_rgba(0,0,0,0.48)] border border-slate-200/90 transition-transform duration-150 ${className}`}
      >
        {/* Jade / Turquoise Card Back With Crescent Moon */}
        <div
          className="w-full h-full rounded-[inherit] relative overflow-hidden flex items-center justify-center border border-teal-200/50"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, #2dd4bf 0%, #0d9488 48%, #0f766e 82%, #115e59 100%)',
          }}
        >
          {/* Subtle Inner Filigree Frame */}
          <div className="absolute inset-1 rounded-[inherit] border border-teal-100/35 pointer-events-none" />
          <div className="absolute inset-2 rounded-[inherit] border border-dashed border-amber-200/25 pointer-events-none" />

          {/* Crescent Moon (Mặt Trăng Khuyết) In Center */}
          <svg
            viewBox="0 0 64 64"
            className="w-[54%] h-[54%] drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)]"
            aria-label="Mặt Trăng Khuyết"
          >
            <defs>
              <linearGradient id="moonGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fef9c3" />
                <stop offset="55%" stopColor="#fde047" />
                <stop offset="100%" stopColor="#f59e0b" />
              </linearGradient>
            </defs>
            {/* Outer subtle halo */}
            <circle cx="32" cy="32" r="21" fill="#99f6e4" fillOpacity="0.12" />
            {/* Crescent Moon */}
            <path
              d="M38 14C26.95 14 18 22.95 18 34C18 45.05 26.95 54 38 54C42.15 54 46.01 52.73 49.21 50.56C41.82 49.75 36.08 43.5 36.08 35.9C36.08 27.74 42.69 21.13 50.85 21.13C51.23 21.13 51.6 21.15 51.97 21.18C48.43 16.79 43.52 14 38 14Z"
              fill="url(#moonGrad)"
              stroke="#fef08a"
              strokeWidth="1.4"
            />
            {/* Small accent star beside moon */}
            <path
              d="M45 26L46.3 29.2L49.5 30.5L46.3 31.8L45 35L43.7 31.8L40.5 30.5L43.7 29.2Z"
              fill="#fef9c3"
            />
          </svg>
        </div>
      </div>
    );
  }

  const red = isRedSuit(card.suit);
  const rankLabel = RANK_LABELS[card.rank];
  const colorClass = red ? 'text-[#dc2626]' : 'text-[#0f172a]';
  const isTwo = card.rank === 15;
  const isCourt = card.rank >= 11 && card.rank <= 14;

  const isTinyHand = size === 'hand-xs' || size === 'hand-sm';
  const raiseClass = isTinyHand ? '-translate-y-2.5' : '-translate-y-4 sm:-translate-y-5';

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      style={style}
      className={`group relative text-left select-none ${sizeClass} bg-white card-3d-shadow border transition-all duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
        selected
          ? `${raiseClass} border-amber-400 ring-2 ring-amber-400/90 shadow-[0_14px_26px_rgba(245,158,11,0.45)]`
          : highlighted
          ? '-translate-y-1.5 border-emerald-400 ring-2 ring-emerald-400/80'
          : 'border-slate-300/90 hover:-translate-y-1'
      } ${dimmed ? 'opacity-65' : 'opacity-100'} ${onClick ? 'cursor-pointer' : 'cursor-default'} ${className}`}
    >
      {/* Subtle 3D glossy top sheen */}
      <div className="absolute inset-0 rounded-[inherit] bg-gradient-to-br from-white via-white to-slate-100/90 pointer-events-none" />

      {/* Top-left rank & suit */}
      <div
        className={`relative z-10 flex flex-col items-center leading-none w-fit ${
          size === 'xs' || size === 'hand-xs'
            ? 'pt-0.5 pl-0.5'
            : size === 'sm' || size === 'hand-sm' || size === 'hand'
            ? 'pt-1 pl-1'
            : 'pt-1.5 pl-1.5 sm:pt-2 sm:pl-2'
        } ${colorClass}`}
      >
        <span
          className={`font-extrabold tracking-tighter ${
            size === 'xs'
              ? 'text-[10px]'
              : size === 'hand-xs'
              ? 'text-[10px]'
              : size === 'hand-sm'
              ? 'text-[11px]'
              : size === 'hand'
              ? 'text-xs xl:text-sm'
              : size === 'sm'
              ? 'text-xs sm:text-sm'
              : size === 'md'
              ? 'text-sm sm:text-base'
              : 'text-base sm:text-lg md:text-xl'
          }`}
        >
          {rankLabel}
        </span>
        <SuitIcon
          suit={card.suit}
          className={
            size === 'xs' || size === 'hand-xs'
              ? 'text-[9px]'
              : size === 'hand-sm'
              ? 'text-[10px]'
              : size === 'hand'
              ? 'text-xs'
              : size === 'sm'
              ? 'text-xs'
              : size === 'md'
              ? 'text-sm'
              : 'text-sm sm:text-base'
          }
        />
      </div>

      {/* Center Pip / Court Emblem */}
      <div
        className={`absolute inset-0 flex items-center justify-center pointer-events-none ${colorClass}`}
      >
        {isTwo ? (
          <div className="flex flex-col items-center justify-center">
            <SuitIcon
              suit={card.suit}
              className={
                size === 'xs' || size === 'hand-xs'
                  ? 'text-base'
                  : size === 'hand-sm'
                  ? 'text-xl'
                  : size === 'hand'
                  ? 'text-2xl'
                  : size === 'sm'
                  ? 'text-2xl'
                  : size === 'md'
                  ? 'text-3xl'
                  : 'text-3xl sm:text-4xl'
              }
            />
          </div>
        ) : isCourt ? (
          <div className="flex flex-col items-center justify-center">
            <SuitIcon
              suit={card.suit}
              className={`opacity-90 ${
                size === 'xs' || size === 'hand-xs'
                  ? 'text-sm'
                  : size === 'hand-sm'
                  ? 'text-lg'
                  : size === 'hand'
                  ? 'text-xl'
                  : size === 'sm'
                  ? 'text-2xl'
                  : size === 'md'
                  ? 'text-3xl'
                  : 'text-3xl sm:text-4xl'
              }`}
            />
          </div>
        ) : (
          <SuitIcon
            suit={card.suit}
            className={
              size === 'xs' || size === 'hand-xs'
                ? 'text-sm'
                : size === 'hand-sm'
                ? 'text-lg'
                : size === 'hand'
                ? 'text-xl'
                : size === 'sm'
                ? 'text-2xl'
                : size === 'md'
                ? 'text-3xl'
                : 'text-3xl sm:text-4xl'
            }
          />
        )}
      </div>

      {/* Bottom-right mirrored rank & suit */}
      {size !== 'xs' && size !== 'hand-xs' && (
        <div
          className={`absolute bottom-1 right-1 sm:bottom-1.5 sm:right-1.5 z-10 flex flex-col items-center leading-none rotate-180 pointer-events-none ${colorClass}`}
        >
          <span
            className={`font-extrabold tracking-tighter ${
              size === 'hand-sm'
                ? 'text-[10px]'
                : size === 'hand'
                ? 'text-xs'
                : size === 'sm'
                ? 'text-xs'
                : size === 'md'
                ? 'text-sm'
                : 'text-sm sm:text-base md:text-lg'
            }`}
          >
            {rankLabel}
          </span>
          <SuitIcon
            suit={card.suit}
            className={
              size === 'hand-sm'
                ? 'text-[9px]'
                : size === 'hand'
                ? 'text-[10px]'
                : size === 'sm'
                ? 'text-[10px]'
                : 'text-xs sm:text-sm'
            }
          />
        </div>
      )}

      {/* Special subtle corner accent for 3♠ on opening highlight */}
      {highlighted && (
        <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-emerald-500 pointer-events-none" />
      )}
    </button>
  );
};
