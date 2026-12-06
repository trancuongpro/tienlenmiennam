import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpDown,
  BookOpen,
  Lightbulb,
  LogOut,
  Maximize2,
  Minimize2,
  RotateCcw,
  Send,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  Card,
  CardCombo,
  ChopLightningNotice,
  DiscardedMessyCard,
  FloatingMoneyDelta,
  GamePhase,
  Player,
  PlayerReaction,
  PlayerSpeech,
  RefundNotice,
  RoundSummary,
  SeatPosition,
} from '../types/game';
import { AVATAR_ASSETS } from '../data/botNames';
import {
  canBeat,
  classifyCombo,
  findAllValidPlays,
  getComboLabel,
  isThreeOfSpades,
} from '../engine/tienLenRules';
import { CenterTable } from './CenterTable';
import { PlayingCard } from './PlayingCard';
import { PlayerSeat } from './PlayerSeat';
import {
  ExitConfirmModal,
  RefundModal,
  RoundSummaryModal,
  RulesModal,
} from './GameModals';

interface GameTableProps {
  phase: GamePhase;
  dealtCount: number;
  flyingTarget: SeatPosition | null;
  flyingSerial: number;
  players: Player[];
  currentTurnIndex: number;
  lastPlayedByIndex: number | null;
  activeTrickCombo: CardCombo | null;
  messyDiscardPile: DiscardedMessyCard[];
  accumulatedChopDebt: number;
  mustIncludeThreeSpades: boolean;
  roundNumber: number;
  isBotThinking: boolean;
  chopCallout: string | null;
  chopLightning: ChopLightningNotice | null;
  floatingDeltas: FloatingMoneyDelta[];
  speeches: PlayerSpeech[];
  reactions: PlayerReaction[];
  roundSummary: RoundSummary | null;
  refundQueue: RefundNotice[];
  soundEnabled: boolean;
  isZoomed: boolean;
  onStartDeal: () => void;
  onHumanPlay: (cards: Card[]) => void;
  onHumanPass: () => void;
  onHumanSort: () => void;
  onNextRound: () => void;
  onAcknowledgeRefund: () => void;
  onToggleSound: () => void;
  onToggleFullscreen: () => void;
  onConfirmExitReset: () => void;
}

export const GameTable: React.FC<GameTableProps> = ({
  phase,
  dealtCount,
  flyingTarget,
  flyingSerial,
  players,
  currentTurnIndex,
  lastPlayedByIndex,
  activeTrickCombo,
  messyDiscardPile,
  accumulatedChopDebt,
  mustIncludeThreeSpades,
  roundNumber,
  isBotThinking,
  chopCallout,
  chopLightning,
  floatingDeltas,
  speeches,
  reactions,
  roundSummary,
  refundQueue,
  soundEnabled,
  isZoomed,
  onStartDeal,
  onHumanPlay,
  onHumanPass,
  onHumanSort,
  onNextRound,
  onAcknowledgeRefund,
  onToggleSound,
  onToggleFullscreen,
  onConfirmExitReset,
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [hintIndex, setHintIndex] = useState(0);
  const [actionError, setActionError] = useState<string | null>(null);
  const [showExitModal, setShowExitModal] = useState(false);
  const [showRulesModal, setShowRulesModal] = useState(false);
  const [clockText, setClockText] = useState(() =>
    new Date().toLocaleTimeString('vi-VN', { hour12: false })
  );
  const [viewportSize, setViewportSize] = useState(() =>
    typeof window !== 'undefined'
      ? { w: window.innerWidth, h: window.innerHeight }
      : { w: 1280, h: 720 }
  );

  const isPortrait = viewportSize.h > viewportSize.w;

  // Track viewport size for Android/iOS landscape scaling vs PC full layout
  useEffect(() => {
    const checkOrientation = () => {
      setViewportSize({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener('resize', checkOrientation);
    window.addEventListener('orientationchange', checkOrientation);
    return () => {
      window.removeEventListener('resize', checkOrientation);
      window.removeEventListener('orientationchange', checkOrientation);
    };
  }, []);

  const effectiveWidth = isZoomed && isPortrait ? viewportSize.h : viewportSize.w;
  const isTouchDevice =
    typeof navigator !== 'undefined' &&
    (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      (navigator.maxTouchPoints > 1 && effectiveWidth < 1200));
  const isMobileLayout = isTouchDevice || effectiveWidth < 1024;
  const handCardSize: 'hand' | 'hand-xs' | 'hand-sm' = !isMobileLayout
    ? 'hand'
    : effectiveWidth < 740
    ? 'hand-xs'
    : 'hand-sm';
  const handOverlapClass = !isMobileLayout
    ? '-space-x-[18px]'
    : effectiveWidth < 740
    ? '-space-x-[13px]'
    : '-space-x-[16px]';

  // Live Device System Clock (Top-Right Corner)
  useEffect(() => {
    const timer = window.setInterval(() => {
      setClockText(new Date().toLocaleTimeString('vi-VN', { hour12: false }));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const humanPlayer = players.find((p) => p.position === 'south') || players[0];
  const westPlayer = players.find((p) => p.position === 'west');
  const northPlayer = players.find((p) => p.position === 'north');
  const eastPlayer = players.find((p) => p.position === 'east');

  const isHumanTurn =
    phase === 'PLAYING' &&
    players[currentTurnIndex]?.id === humanPlayer.id &&
    humanPlayer.finishRank === null &&
    !roundSummary;

  // Clear selection if hand changes
  useEffect(() => {
    const handIds = new Set(humanPlayer.hand.map((c) => c.id));
    setSelectedIds((prev) => prev.filter((id) => handIds.has(id)));
    setHintIndex(0);
    setActionError(null);
  }, [humanPlayer.hand]);

  const selectedCards = useMemo(
    () => humanPlayer.hand.filter((c) => selectedIds.includes(c.id)),
    [humanPlayer.hand, selectedIds]
  );

  const selectedCombo = useMemo(
    () => classifyCombo(selectedCards),
    [selectedCards]
  );

  const canPlaySelected = useMemo(() => {
    if (!isHumanTurn || !selectedCombo) return false;
    return canBeat(selectedCombo, activeTrickCombo, mustIncludeThreeSpades);
  }, [isHumanTurn, selectedCombo, activeTrickCombo, mustIncludeThreeSpades]);

  const validHints = useMemo(() => {
    if (!isHumanTurn) return [];
    return findAllValidPlays(humanPlayer.hand, activeTrickCombo, mustIncludeThreeSpades);
  }, [isHumanTurn, humanPlayer.hand, activeTrickCombo, mustIncludeThreeSpades]);

  const canPass = isHumanTurn && activeTrickCombo !== null;

  const toggleCardSelection = (cardId: string) => {
    if (phase !== 'PLAYING') return;
    setActionError(null);
    setSelectedIds((prev) =>
      prev.includes(cardId) ? prev.filter((id) => id !== cardId) : [...prev, cardId]
    );
  };

  const handlePlayClick = () => {
    if (!isHumanTurn) return;
    if (selectedCards.length === 0) {
      setActionError('Hãy Chọn Lá Bài Để Đánh');
      return;
    }
    if (!selectedCombo) {
      setActionError('Bộ Bài Không Hợp Lệ Theo Luật Tiến Lên');
      return;
    }
    if (!canBeat(selectedCombo, activeTrickCombo, mustIncludeThreeSpades)) {
      if (mustIncludeThreeSpades && !selectedCards.some(isThreeOfSpades)) {
        setActionError('Lượt Đầu Tiên Phải Đánh Có Lá 3 Bích');
      } else {
        setActionError('Bài Chọn Chưa Đủ Lớn Để Đánh Đè Hoặc Chặt');
      }
      return;
    }
    setActionError(null);
    onHumanPlay(selectedCards);
    setSelectedIds([]);
  };

  const handleHintClick = () => {
    if (!isHumanTurn) return;
    if (validHints.length === 0) {
      setActionError('Không Có Bộ Bài Nào Đánh Được · Hãy Chọn Bỏ Lượt');
      return;
    }
    const chosen = validHints[hintIndex % validHints.length];
    setSelectedIds(chosen.cards.map((c) => c.id));
    setHintIndex((prev) => prev + 1);
    setActionError(null);
  };

  const handleDeselectAll = () => {
    setSelectedIds([]);
    setActionError(null);
  };

  const lastPlayedByName =
    lastPlayedByIndex !== null && players[lastPlayedByIndex]
      ? players[lastPlayedByIndex].name
      : null;

  const getSpeechFor = (id: string) => speeches.find((s) => s.playerId === id) || null;
  const getReactionFor = (id: string) => reactions.find((r) => r.playerId === id) || null;

  const containerModeClass = isZoomed
    ? isPortrait
      ? 'fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rotate-90 w-[100dvh] h-[100dvw] z-40'
      : 'fixed inset-0 w-screen h-screen z-40'
    : 'relative w-full h-full';

  return (
    <div className="w-full h-full bg-[#04110c] flex items-center justify-center overflow-hidden">
      <div
        className={`overflow-hidden flex flex-col justify-between transition-all duration-200 ${containerModeClass}`}
        style={{
          backgroundImage: `radial-gradient(circle at 50% 48%, rgba(16, 185, 129, 0.16) 0%, rgba(2, 16, 11, 0.72) 85%), url(${AVATAR_ASSETS.tableBg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        {/* Top Bar: Utility Controls (Top-Left) & Compact Device System Clock (Top-Right) */}
        <div className="relative z-30 flex items-center justify-between px-2.5 sm:px-4 pt-1.5 pointer-events-none">
          {/* Left Controls */}
          <div className="flex items-center gap-1.5 pointer-events-auto">
            <button
              type="button"
              onClick={() => setShowExitModal(true)}
              className="btn-3d-crimson px-2.5 py-1 rounded-lg flex items-center gap-1 text-white font-bold text-[11px] cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              <span>Thoát</span>
            </button>

            <button
              type="button"
              onClick={onToggleFullscreen}
              className="btn-3d-slate px-2.5 py-1 rounded-lg flex items-center gap-1 text-white font-bold text-[11px] cursor-pointer whitespace-nowrap"
              title={isZoomed ? 'Thu Nhỏ Về Trạng Thái Bình Thường' : 'Phóng To Full Ngang Màn Hình'}
            >
              {isZoomed ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                  <span>Thu Nhỏ</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span>Phóng To</span>
                </>
              )}
            </button>

          <button
            type="button"
            onClick={onToggleSound}
            className="btn-3d-slate px-2 py-1 rounded-lg flex items-center gap-1 text-white font-bold text-[11px] cursor-pointer whitespace-nowrap"
            title="Bật Hoặc Tắt Âm Thanh Và Nhạc Nền"
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-rose-300 shrink-0" />
            )}
            <span className="hidden md:inline">Âm Thanh</span>
          </button>

          <button
            type="button"
            onClick={() => setShowRulesModal(true)}
            className="btn-3d-blue px-2 py-1 rounded-lg flex items-center gap-1 text-white font-bold text-[11px] cursor-pointer whitespace-nowrap"
            title="Xem Luật Chơi"
          >
            <BookOpen className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden md:inline">Luật Chơi</span>
          </button>
        </div>

        {/* Right: Round Label & Compact Device System Clock */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <span className="hidden sm:inline text-[11px] font-bold text-amber-200/90 px-2 py-0.5 rounded-lg bg-black/45 border border-amber-400/30 whitespace-nowrap">
            Ván Số {roundNumber}
          </span>
          <div className="px-2 py-0.5 rounded-lg bg-black/60 border border-emerald-400/35 text-[11px] font-mono-num font-bold text-emerald-200 shadow-sm whitespace-nowrap">
            {clockText}
          </div>
        </div>
      </div>

      {/* North Bot (Top Edge) */}
      <div className="relative z-20 flex justify-center -mt-1">
        {northPlayer && (
          <PlayerSeat
            player={northPlayer}
            isCurrentTurn={phase === 'PLAYING' && players[currentTurnIndex]?.id === northPlayer.id}
            isThinking={isBotThinking && players[currentTurnIndex]?.id === northPlayer.id}
            floatingDeltas={floatingDeltas}
            speech={getSpeechFor(northPlayer.id)}
            reaction={getReactionFor(northPlayer.id)}
            compactMobile={isMobileLayout}
          />
        )}
      </div>

      {/* Middle Arena: West Bot (Left Edge) — Center Felt — East Bot (Right Edge) */}
      <div className="relative z-10 flex-1 flex items-center justify-between px-2 sm:px-4 min-h-0">
        {/* West Bot */}
        <div className="shrink-0 z-20">
          {westPlayer && (
            <PlayerSeat
              player={westPlayer}
              isCurrentTurn={phase === 'PLAYING' && players[currentTurnIndex]?.id === westPlayer.id}
              isThinking={isBotThinking && players[currentTurnIndex]?.id === westPlayer.id}
              floatingDeltas={floatingDeltas}
              speech={getSpeechFor(westPlayer.id)}
              reaction={getReactionFor(westPlayer.id)}
              compactMobile={isMobileLayout}
            />
          )}
        </div>

        {/* Center Empty Felt With Chia Bài / Dealing Animation / Messy Face-Down Pile / Active Trick */}
        <div className="flex-1 h-full min-w-0">
          <CenterTable
            phase={phase}
            dealtCount={dealtCount}
            flyingTarget={flyingTarget}
            flyingSerial={flyingSerial}
            messyDiscardPile={messyDiscardPile}
            activeTrickCombo={activeTrickCombo}
            lastPlayedByName={lastPlayedByName}
            chopCallout={chopCallout}
            chopLightning={chopLightning}
            accumulatedChopDebt={accumulatedChopDebt}
            onStartDeal={onStartDeal}
          />
        </div>

        {/* East Bot */}
        <div className="shrink-0 z-20">
          {eastPlayer && (
            <PlayerSeat
              player={eastPlayer}
              isCurrentTurn={phase === 'PLAYING' && players[currentTurnIndex]?.id === eastPlayer.id}
              isThinking={isBotThinking && players[currentTurnIndex]?.id === eastPlayer.id}
              floatingDeltas={floatingDeltas}
              speech={getSpeechFor(eastPlayer.id)}
              reaction={getReactionFor(eastPlayer.id)}
              compactMobile={isMobileLayout}
            />
          )}
        </div>
      </div>

      {/* South Human Player Zone (Bottom Edge) */}
      <div className="relative z-30 px-2 sm:px-4 pb-2 flex flex-col gap-1">
        {/* Feedback / Selection Helper Strip */}
        <div className="flex items-center justify-center min-h-[20px]">
          {actionError ? (
            <span className="px-3 py-0.5 rounded-lg bg-rose-950/90 border border-rose-400/60 text-[11px] font-bold text-rose-200 shadow">
              {actionError}
            </span>
          ) : phase === 'READY_TO_DEAL' ? (
            <span className="px-3 py-0.5 rounded-lg bg-black/60 border border-amber-400/40 text-[11px] font-bold text-amber-200">
              Hãy Nhấn Nút Chia Bài Ở Giữa Bàn Để Bắt Đầu Ván Mới
            </span>
          ) : phase === 'DEALING' ? (
            <span className="px-3 py-0.5 rounded-lg bg-black/60 border border-emerald-400/40 text-[11px] font-bold text-emerald-200">
              Đang Chia Bài Cho 4 Nhà...
            </span>
          ) : isHumanTurn && mustIncludeThreeSpades ? (
            <span className="px-3 py-0.5 rounded-lg bg-amber-950/90 border border-amber-400/60 text-[11px] font-bold text-amber-200 shadow">
              Lượt Đầu Ván Mới: Hãy Đánh Bộ Có Lá 3 Bích (3♠)
            </span>
          ) : selectedCombo ? (
            <span className="px-3 py-0.5 rounded-lg bg-emerald-950/90 border border-emerald-400/50 text-[11px] font-bold text-emerald-200 shadow">
              Đang Chọn: {getComboLabel(selectedCombo)}
              {isHumanTurn && !canPlaySelected && ' · Chưa Đủ Mạnh'}
            </span>
          ) : isHumanTurn ? (
            <span className="px-3 py-0.5 rounded-lg bg-black/55 border border-amber-400/40 text-[11px] font-bold text-amber-200">
              {activeTrickCombo ? 'Đến Lượt Bạn · Chọn Bài Để Đánh Hoặc Bỏ Lượt' : 'Đến Lượt Bạn · Đánh Ra Bộ Bài Bất Kỳ'}
            </span>
          ) : null}
        </div>

        {/* Bottom Bar: Compact Human Seat (Left) — All 13 Cards Clearly Visible (Center) — Compact 2-Row Action Buttons (Right) */}
        <div
          className={`flex items-end justify-between ${
            isMobileLayout ? 'gap-1.5' : 'gap-2 sm:gap-3'
          }`}
        >
          {/* Human Player Info Card (Bottom-Left Edge) */}
          <div className="shrink-0">
            <PlayerSeat
              player={humanPlayer}
              isCurrentTurn={isHumanTurn}
              isThinking={false}
              floatingDeltas={floatingDeltas}
              speech={getSpeechFor(humanPlayer.id)}
              reaction={getReactionFor(humanPlayer.id)}
              compactMobile={isMobileLayout}
            />
          </div>

          {/* Human 13-Card Playable Hand (Full 13 Cards Always Clearly Visible Without Overlapping Seat Or Buttons) */}
          <div
            className={`flex-1 min-w-0 flex items-center justify-center overflow-visible ${
              isMobileLayout ? 'pt-2.5 pb-0.5' : 'pt-5 pb-1'
            }`}
          >
            <div className={`flex items-center justify-center ${handOverlapClass}`}>
              {humanPlayer.hand.map((card, idx) => {
                const isSelected = selectedIds.includes(card.id);
                const highlight3S =
                  isHumanTurn && mustIncludeThreeSpades && isThreeOfSpades(card);
                return (
                  <div
                    key={card.id}
                    style={{ zIndex: isSelected ? 50 + idx : idx + 1 }}
                    className="transition-transform duration-150 shrink-0"
                  >
                    <PlayingCard
                      card={card}
                      size={handCardSize}
                      selected={isSelected}
                      highlighted={highlight3S && !isSelected}
                      onClick={() => toggleCardSelection(card.id)}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Compact 2-Row Action Buttons (Row 1: 3 Buttons, Row 2: 2 Buttons) */}
          <div className="shrink-0 flex flex-col items-end gap-1 pb-0.5">
            {/* Row 1: 3 Compact Utility Buttons */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onHumanSort}
                disabled={humanPlayer.hand.length === 0}
                className={`btn-3d-blue disabled:opacity-45 disabled:cursor-not-allowed rounded-lg flex items-center gap-1 text-white font-extrabold cursor-pointer whitespace-nowrap ${
                  isMobileLayout ? 'px-2 py-1 text-[10px]' : 'px-2.5 py-1.5 text-[11px]'
                }`}
              >
                <ArrowUpDown className={isMobileLayout ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'} />
                <span>Xếp Bài</span>
              </button>

              <button
                type="button"
                onClick={handleDeselectAll}
                disabled={selectedIds.length === 0}
                className={`btn-3d-slate disabled:opacity-45 disabled:cursor-not-allowed rounded-lg flex items-center gap-1 text-white font-extrabold cursor-pointer whitespace-nowrap ${
                  isMobileLayout ? 'px-2 py-1 text-[10px]' : 'px-2.5 py-1.5 text-[11px]'
                }`}
              >
                <RotateCcw className={isMobileLayout ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'} />
                <span>Chọn Lại</span>
              </button>

              <button
                type="button"
                onClick={handleHintClick}
                disabled={!isHumanTurn}
                className={`btn-3d-gold disabled:opacity-45 disabled:cursor-not-allowed rounded-lg flex items-center gap-1 text-slate-950 font-extrabold cursor-pointer whitespace-nowrap ${
                  isMobileLayout ? 'px-2 py-1 text-[10px]' : 'px-2.5 py-1.5 text-[11px]'
                }`}
              >
                <Lightbulb className={isMobileLayout ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'} />
                <span>Gợi Ý</span>
              </button>
            </div>

            {/* Row 2: 2 Compact Main Play Buttons */}
            <div className="flex items-center gap-1 w-full justify-end">
              <button
                type="button"
                onClick={onHumanPass}
                disabled={!canPass}
                className={`btn-3d-crimson disabled:opacity-45 disabled:cursor-not-allowed flex-1 rounded-lg flex items-center justify-center gap-1 text-white font-extrabold cursor-pointer whitespace-nowrap ${
                  isMobileLayout ? 'px-2 py-1 text-[10px]' : 'px-3 py-1.5 text-[11px] sm:text-xs'
                }`}
              >
                <SkipForward className={isMobileLayout ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'} />
                <span>Bỏ Lượt</span>
              </button>

              <button
                type="button"
                onClick={handlePlayClick}
                disabled={!canPlaySelected}
                className={`btn-3d-emerald disabled:opacity-45 disabled:cursor-not-allowed flex-1 rounded-lg flex items-center justify-center gap-1 text-slate-950 font-extrabold cursor-pointer whitespace-nowrap ${
                  isMobileLayout ? 'px-2.5 py-1 text-[10px]' : 'px-3.5 py-1.5 text-[11px] sm:text-xs'
                }`}
              >
                <Send className={isMobileLayout ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'} />
                <span>Đánh Bài</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      <RoundSummaryModal summary={roundSummary} onNextRound={onNextRound} />
      <RefundModal
        notice={refundQueue.length > 0 ? refundQueue[0] : null}
        onAcknowledge={onAcknowledgeRefund}
      />
      <ExitConfirmModal
        isOpen={showExitModal}
        onConfirmOk={() => {
          setShowExitModal(false);
          onConfirmExitReset();
        }}
        onCancelNo={() => setShowExitModal(false)}
      />
      <RulesModal isOpen={showRulesModal} onClose={() => setShowRulesModal(false)} />
      </div>
    </div>
  );
};
