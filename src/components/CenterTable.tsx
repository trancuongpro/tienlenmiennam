import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Layers, Zap } from 'lucide-react';
import {
  CardCombo,
  ChopLightningNotice,
  DiscardedMessyCard,
  GamePhase,
  SeatPosition,
} from '../types/game';
import { getComboLabel } from '../engine/tienLenRules';
import { PlayingCard } from './PlayingCard';

interface CenterTableProps {
  phase: GamePhase;
  dealtCount: number;
  flyingTarget: SeatPosition | null;
  flyingSerial: number;
  messyDiscardPile: DiscardedMessyCard[];
  activeTrickCombo: CardCombo | null;
  lastPlayedByName: string | null;
  chopCallout: string | null;
  chopLightning: ChopLightningNotice | null;
  accumulatedChopDebt: number;
  onStartDeal: () => void;
}

const TARGET_COORDS: Record<SeatPosition, { x: number; y: number; rotate: number }> = {
  south: { x: 0, y: 190, rotate: 8 },
  west: { x: -260, y: 0, rotate: -22 },
  north: { x: 0, y: -170, rotate: 14 },
  east: { x: 260, y: 0, rotate: 24 },
};

export const CenterTable: React.FC<CenterTableProps> = ({
  phase,
  dealtCount,
  flyingTarget,
  flyingSerial,
  messyDiscardPile,
  activeTrickCombo,
  lastPlayedByName,
  chopCallout,
  chopLightning,
  accumulatedChopDebt,
  onStartDeal,
}) => {
  const remainingDeckCards = Math.max(0, 52 - dealtCount);

  return (
    <div className="relative w-full h-full flex items-center justify-center select-none">
      {/* Subtle Inner Gold Casino Ring */}
      <div className="w-[74%] h-[68%] max-w-[540px] max-h-[250px] rounded-[999px] border border-amber-300/15 bg-black/10 shadow-[inset_0_0_40px_rgba(0,0,0,0.35)] flex items-center justify-center relative">
        {/* READY TO DEAL: Center 3D Deck + Prominent "Chia Bài" Button */}
        {phase === 'READY_TO_DEAL' && (
          <div className="relative z-40 flex flex-col items-center gap-3">
            <div className="relative w-14 h-20">
              <div className="absolute -left-1 -top-1 opacity-80">
                <PlayingCard faceDown size="sm" />
              </div>
              <div className="absolute -left-0.5 -top-0.5 opacity-90">
                <PlayingCard faceDown size="sm" />
              </div>
              <div className="relative z-10">
                <PlayingCard faceDown size="sm" />
              </div>
            </div>
            <button
              type="button"
              onClick={onStartDeal}
              className="btn-3d-gold px-7 py-2.5 rounded-2xl inline-flex items-center gap-2 text-slate-950 font-extrabold text-sm sm:text-base cursor-pointer whitespace-nowrap shadow-2xl"
            >
              <Layers className="w-4 h-4 shrink-0" />
              <span>Chia Bài</span>
            </button>
          </div>
        )}

        {/* DEALING: Shrinking 3D Center Deck + Flying Cards Shooting To All 4 Seats Over 6 Seconds */}
        {phase === 'DEALING' && (
          <div className="relative z-40 flex flex-col items-center justify-center">
            {remainingDeckCards > 0 && (
              <div className="relative">
                {remainingDeckCards > 15 && (
                  <div className="absolute -left-1 -top-1 opacity-75">
                    <PlayingCard faceDown size="sm" />
                  </div>
                )}
                <div className="relative z-10">
                  <PlayingCard faceDown size="sm" />
                </div>
                <div className="mt-1.5 text-center">
                  <span className="font-mono-num px-2 py-0.5 rounded bg-black/75 border border-amber-300/40 text-[11px] font-bold text-amber-200">
                    Đang Chia Bài ({dealtCount}/52)
                  </span>
                </div>
              </div>
            )}

            <AnimatePresence>
              {flyingTarget && (
                <motion.div
                  key={flyingSerial}
                  initial={{ x: 0, y: 0, scale: 0.9, rotate: 0, opacity: 1 }}
                  animate={{
                    x: TARGET_COORDS[flyingTarget].x,
                    y: TARGET_COORDS[flyingTarget].y,
                    scale: 0.65,
                    rotate: TARGET_COORDS[flyingTarget].rotate,
                    opacity: 0.15,
                  }}
                  transition={{ duration: 0.14, ease: 'easeOut' }}
                  className="pointer-events-none absolute z-50"
                >
                  <PlayingCard faceDown size="sm" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* PLAYING / ROUND_END: Messy Face-Down Discarded Pile Underneath */}
        {(phase === 'PLAYING' || phase === 'ROUND_END') && (
          <>
            {messyDiscardPile.slice(-26).map((item) => (
              <div
                key={`${item.card.id}-${item.zIndex}`}
                className="pointer-events-none absolute transition-all duration-300"
                style={{
                  transform: `translate(${item.xOffset}px, ${item.yOffset}px) rotate(${item.rotation}deg)`,
                  zIndex: item.zIndex,
                  opacity: 0.92,
                }}
              >
                <PlayingCard faceDown size="sm" />
              </div>
            ))}

            {!activeTrickCombo && messyDiscardPile.length === 0 && (
              <div className="pointer-events-none text-center px-4">
                <p className="text-xs sm:text-sm font-bold text-amber-200/55 tracking-wide">
                  Khu Vực Trung Tâm Bàn Đánh
                </p>
              </div>
            )}

            {/* Active Trick Cards (Face Up On Top) */}
            {activeTrickCombo && (
              <div className="pointer-events-none relative z-40 flex flex-col items-center gap-1.5">
                {lastPlayedByName && (
                  <div className="px-3 py-0.5 rounded-lg bg-black/75 border border-amber-300/45 text-[11px] sm:text-xs font-bold text-amber-200 shadow-md whitespace-nowrap">
                    {lastPlayedByName} Đánh {getComboLabel(activeTrickCombo)}
                    {accumulatedChopDebt > 0 && ` · Đang Chồng $${accumulatedChopDebt} USD`}
                  </div>
                )}

                <div className="flex items-center justify-center -space-x-5 sm:-space-x-6 drop-shadow-[0_12px_22px_rgba(0,0,0,0.65)]">
                  {activeTrickCombo.cards.map((card, index) => (
                    <div
                      key={card.id}
                      style={{
                        transform: `rotate(${(index - (activeTrickCombo.cards.length - 1) / 2) * 2.2}deg)`,
                        zIndex: 40 + index,
                      }}
                    >
                      <PlayingCard card={card} size="md" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* 3-SECOND CENTER-TABLE LIGHTNING STORM EFFECT WHEN CHOPPING CARDS */}
        {chopLightning && (
          <div
            key={chopLightning.id}
            className="pointer-events-none absolute inset-[-22%] z-50 flex items-center justify-center overflow-visible"
            aria-hidden="true"
          >
            {/* Electric Storm Ambient Flash Glow */}
            <div
              className="absolute inset-4 rounded-[999px] animate-thunder-flash"
              style={{
                background:
                  'radial-gradient(circle at 50% 50%, rgba(56, 189, 248, 0.55) 0%, rgba(250, 204, 21, 0.25) 38%, rgba(15, 23, 42, 0) 75%)',
              }}
            />

            {/* Expanding Shockwave Rings */}
            <div className="absolute w-28 h-28 rounded-full border-4 border-sky-300/80 shadow-[0_0_25px_rgba(56,189,248,0.9)] animate-shockwave" />
            <div
              className="absolute w-24 h-24 rounded-full border-2 border-amber-300/90 shadow-[0_0_20px_rgba(251,191,36,0.95)] animate-shockwave"
              style={{ animationDelay: '0.28s' }}
            />

            {/* Multi-Bolt Jagged SVG Lightning Strikes Converging At Center Table */}
            <svg
              viewBox="0 0 400 220"
              className="w-full h-full drop-shadow-[0_0_16px_rgba(56,189,248,0.95)] animate-bolt-flicker"
            >
              {/* Top-Left Bolt */}
              <polyline
                points="65,4 115,48 92,62 155,105 142,115 200,112"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeOpacity="0.65"
              />
              <polyline
                points="65,4 115,48 92,62 155,105 142,115 200,112"
                fill="none"
                stroke="#ffffff"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Top-Right Bolt */}
              <polyline
                points="335,6 285,52 308,65 245,102 258,112 200,112"
                fill="none"
                stroke="#facc15"
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeOpacity="0.7"
              />
              <polyline
                points="335,6 285,52 308,65 245,102 258,112 200,112"
                fill="none"
                stroke="#ffffff"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Bottom-Left Bolt */}
              <polyline
                points="78,214 132,165 112,152 170,122 200,112"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeOpacity="0.6"
              />
              <polyline
                points="78,214 132,165 112,152 170,122 200,112"
                fill="none"
                stroke="#e0f2fe"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Bottom-Right Bolt */}
              <polyline
                points="324,212 268,166 288,150 232,124 200,112"
                fill="none"
                stroke="#fde047"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeOpacity="0.6"
              />
              <polyline
                points="324,212 268,166 288,150 232,124 200,112"
                fill="none"
                stroke="#ffffff"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Center Electric Impact Star */}
              <circle cx="200" cy="112" r="14" fill="#ffffff" fillOpacity="0.88" />
              <circle cx="200" cy="112" r="26" fill="#38bdf8" fillOpacity="0.4" />
            </svg>

            {/* Electric Lightning Title */}
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-4 py-1 rounded-xl bg-gradient-to-r from-sky-500 via-cyan-300 to-amber-300 text-slate-950 font-extrabold text-xs sm:text-sm shadow-[0_0_24px_rgba(56,189,248,0.95)] border-2 border-white flex items-center gap-1.5 whitespace-nowrap">
              <Zap className="w-4 h-4 fill-amber-500 text-slate-950 shrink-0" />
              <span>{chopLightning.label}</span>
            </div>
          </div>
        )}

        {/* Dramatic Chop / Instant Callout Banner */}
        {chopCallout && (
          <div className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 z-50 px-5 py-1.5 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-500 text-slate-950 font-extrabold text-sm sm:text-base shadow-[0_8px_24px_rgba(245,158,11,0.65)] border-2 border-white whitespace-nowrap animate-bounce">
            {chopCallout}
          </div>
        )}
      </div>
    </div>
  );
};
