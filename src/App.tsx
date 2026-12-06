import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Card,
  CardCombo,
  ChopLightningNotice,
  DiscardedMessyCard,
  FloatingMoneyDelta,
  Gender,
  PersistedGameState,
  Player,
  PlayerReaction,
  PlayerRoundSummary,
  PlayerSpeech,
  ReactionType,
  RefundNotice,
  RoundSummary,
  SeatPosition,
} from './types/game';
import { normalizeAvatarUrl } from './data/avatarCatalog';
import {
  pickRandomBotProfile,
  pickRandomBots,
  toTitleCase,
} from './data/botNames';
import {
  CHOP_3_PAIR_PHRASES,
  CHOP_BIG_PHRASES,
  CHOPPED_ANGRY_PHRASES,
  PASS_CHAT_PHRASES,
  pickRandomPhrase,
  PLAY_CHAT_PHRASES,
} from './data/chatPhrases';
import {
  calculateChopTransfer,
  calculateThoiPenalty,
  canBeat,
  classifyCombo,
  createDeck,
  detectInstantWin,
  getInstantWinLabel,
  isChopPlay,
  isThreeOfSpades,
  shuffleDeck,
  smartSortCards,
  sortCards,
} from './engine/tienLenRules';
import { computeBestBotMove } from './engine/botAI';
import { soundEngine } from './utils/sound';
import { WelcomeScreen } from './components/WelcomeScreen';
import { GameTable } from './components/GameTable';

const STORAGE_KEY = 'tien_len_mien_nam_zing_state_v1';
const INITIAL_MONEY = 1000;
const SEAT_CYCLE: SeatPosition[] = ['south', 'west', 'north', 'east'];

function createInitialPlayers(
  humanName: string,
  humanGender: Gender,
  humanAvatar: string
): Player[] {
  const bots = pickRandomBots(3, [humanName], [humanAvatar]);

  return [
    {
      id: 'human',
      name: toTitleCase(humanName),
      gender: humanGender,
      avatar: humanAvatar,
      money: INITIAL_MONEY,
      hand: [],
      isHuman: true,
      position: 'south',
      finishRank: null,
      passedInTrick: false,
    },
    {
      id: 'bot-west',
      name: bots[0].name,
      gender: bots[0].gender,
      avatar: bots[0].avatar,
      money: INITIAL_MONEY,
      hand: [],
      isHuman: false,
      position: 'west',
      finishRank: null,
      passedInTrick: false,
    },
    {
      id: 'bot-north',
      name: bots[1].name,
      gender: bots[1].gender,
      avatar: bots[1].avatar,
      money: INITIAL_MONEY,
      hand: [],
      isHuman: false,
      position: 'north',
      finishRank: null,
      passedInTrick: false,
    },
    {
      id: 'bot-east',
      name: bots[2].name,
      gender: bots[2].gender,
      avatar: bots[2].avatar,
      money: INITIAL_MONEY,
      hand: [],
      isHuman: false,
      position: 'east',
      finishRank: null,
      passedInTrick: false,
    },
  ];
}

function createEmptyState(): PersistedGameState {
  return {
    version: 1,
    phase: 'WELCOME',
    players: [],
    currentTurnIndex: 0,
    lastPlayedByIndex: null,
    activeTrickCombo: null,
    messyDiscardPile: [],
    playedCardsHistory: [],
    accumulatedChopDebt: 0,
    mustIncludeThreeSpades: true,
    roundNumber: 1,
    lastWinnerIndex: null,
    chopNetByPlayer: {},
    congRecordsByPlayer: {},
    roundSummary: null,
    refundQueue: [],
    soundEnabled: true,
    isFreshSession: true,
  };
}

function loadSavedState(): PersistedGameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyState();
    const parsed = JSON.parse(raw) as PersistedGameState;
    if (parsed && parsed.version === 1 && Array.isArray(parsed.players)) {
      soundEngine.enabled = parsed.soundEnabled ?? true;
      const normalizedPlayers = parsed.players.map((p) => ({
        ...p,
        avatar: normalizeAvatarUrl(p.avatar),
      }));
      // Never leave app stuck mid-dealing or mid-end-delay if reloaded
      if (
        parsed.phase === 'DEALING' ||
        (parsed.phase === 'ROUND_END' && !parsed.roundSummary)
      ) {
        return {
          ...parsed,
          phase: 'READY_TO_DEAL',
          players: normalizedPlayers.map((p) => ({
            ...p,
            hand: [],
            finishRank: null,
            passedInTrick: false,
          })),
        };
      }
      return {
        ...parsed,
        players: normalizedPlayers,
      };
    }
  } catch {
    // Ignore storage corruption
  }
  return createEmptyState();
}

function applyBankruptcyChecks(players: Player[]): {
  updatedPlayers: Player[];
  newRefunds: RefundNotice[];
} {
  const newRefunds: RefundNotice[] = [];
  const usedNames = players.map((p) => p.name);
  const usedAvatars = players.map((p) => p.avatar);

  const updatedPlayers = players.map((p) => {
    if (p.money <= 0) {
      if (p.isHuman) {
        // Human gets refunded $1,000 USD
        newRefunds.push({
          id: `${p.id}-${Date.now()}-${Math.random()}`,
          kind: 'HUMAN_REFUND',
          playerName: p.name,
          gender: p.gender,
          previousMoney: p.money,
        });
        return { ...p, money: INITIAL_MONEY };
      } else {
        // Bot leaves room and is replaced by a new random Bot (random gender, 100 names, 50 avatars)
        const replacement = pickRandomBotProfile(usedNames, usedAvatars);
        usedNames.push(replacement.name);
        usedAvatars.push(replacement.avatar);

        newRefunds.push({
          id: `${p.id}-${Date.now()}-${Math.random()}`,
          kind: 'BOT_REPLACED',
          playerName: p.name,
          gender: p.gender,
          previousMoney: p.money,
          newPlayerName: replacement.name,
          newGender: replacement.gender,
          newAvatar: replacement.avatar,
        });

        return {
          ...p,
          name: replacement.name,
          gender: replacement.gender,
          avatar: replacement.avatar,
          money: INITIAL_MONEY,
        };
      }
    }
    return p;
  });
  return { updatedPlayers, newRefunds };
}

function finalizeDealtHands(
  dealtPlayers: Player[],
  isFreshSession: boolean,
  roundNumber: number,
  lastWinnerIndex: number | null,
  soundEnabled: boolean
): PersistedGameState {
  const sortedPlayers = dealtPlayers.map((p) => ({
    ...p,
    hand: sortCards(p.hand),
    finishRank: null,
    passedInTrick: false,
  }));

  let starterIndex = 0;
  let requireThreeSpades = false;
  if (isFreshSession || lastWinnerIndex === null) {
    const holder = sortedPlayers.findIndex((p) => p.hand.some(isThreeOfSpades));
    starterIndex = holder >= 0 ? holder : 0;
    requireThreeSpades = true;
  } else {
    starterIndex = lastWinnerIndex;
    requireThreeSpades = false;
  }

  // Check Tới Trắng
  let instantWinnerIdx: number | null = null;
  let instantWinType = null;
  for (let offset = 0; offset < 4; offset++) {
    const idx = (starterIndex + offset) % 4;
    const winType = detectInstantWin(sortedPlayers[idx].hand);
    if (winType) {
      instantWinnerIdx = idx;
      instantWinType = winType;
      break;
    }
  }

  if (instantWinnerIdx !== null && instantWinType !== null) {
    const winner = sortedPlayers[instantWinnerIdx];
    const settledPlayers = sortedPlayers.map((p, idx) => {
      const delta = idx === instantWinnerIdx ? 60 : -20;
      return {
        ...p,
        finishRank: idx === instantWinnerIdx ? 1 : 4,
        money: p.money + delta,
      };
    });

    const { updatedPlayers, newRefunds } = applyBankruptcyChecks(settledPlayers);

    const summaryPlayers: PlayerRoundSummary[] = updatedPlayers.map((p, idx) => ({
      playerId: p.id,
      name: p.name,
      gender: p.gender,
      avatar: p.avatar,
      finishRank: idx === instantWinnerIdx ? 1 : 4,
      rankReward: idx === instantWinnerIdx ? 60 : -20,
      thoiPenalty: 0,
      thoiItems: [],
      chopNet: 0,
      totalRoundDelta: idx === instantWinnerIdx ? 60 : -20,
      finalMoney: p.money,
    }));

    const summary: RoundSummary = {
      isInstantWin: true,
      instantWinType,
      instantWinLabel: getInstantWinLabel(instantWinType),
      winnerId: winner.id,
      players: summaryPlayers,
    };

    soundEngine.playLaughingCat();

    return {
      version: 1,
      phase: 'ROUND_END',
      players: updatedPlayers,
      currentTurnIndex: instantWinnerIdx,
      lastPlayedByIndex: null,
      activeTrickCombo: null,
      messyDiscardPile: [],
      playedCardsHistory: [],
      accumulatedChopDebt: 0,
      mustIncludeThreeSpades: false,
      roundNumber,
      lastWinnerIndex: instantWinnerIdx,
      chopNetByPlayer: {},
      roundSummary: summary,
      refundQueue: newRefunds,
      soundEnabled,
      isFreshSession: false,
    };
  }

  return {
    version: 1,
    phase: 'PLAYING',
    players: sortedPlayers,
    currentTurnIndex: starterIndex,
    lastPlayedByIndex: null,
    activeTrickCombo: null,
    messyDiscardPile: [],
    playedCardsHistory: [],
    accumulatedChopDebt: 0,
    mustIncludeThreeSpades: requireThreeSpades,
    roundNumber,
    lastWinnerIndex,
    chopNetByPlayer: {},
    roundSummary: null,
    refundQueue: [],
    soundEnabled,
    isFreshSession: false,
  };
}

export default function App() {
  const [gameState, setGameState] = useState<PersistedGameState>(loadSavedState);
  const [isBotThinking, setIsBotThinking] = useState(false);
  const [chopCallout, setChopCallout] = useState<string | null>(null);
  const [chopLightning, setChopLightning] = useState<ChopLightningNotice | null>(null);
  const [floatingDeltas, setFloatingDeltas] = useState<FloatingMoneyDelta[]>([]);
  const [speeches, setSpeeches] = useState<PlayerSpeech[]>([]);
  const [reactions, setReactions] = useState<PlayerReaction[]>([]);
  const [isZoomed, setIsZoomed] = useState(true);
  const [smartSortToggle, setSmartSortToggle] = useState(false);

  // 6-second Dealing Animation State
  const [dealtCount, setDealtCount] = useState(0);
  const [flyingTarget, setFlyingTarget] = useState<SeatPosition | null>(null);
  const [flyingSerial, setFlyingSerial] = useState(0);

  const workerRef = useRef<Worker | null>(null);
  const workerFailedRef = useRef(false);
  const botTimerRef = useRef<number | null>(null);
  const dealTimersRef = useRef<number[]>([]);
  const summaryTimerRef = useRef<number | null>(null);
  const lightningTimerRef = useRef<number | null>(null);

  const clearDealTimers = useCallback(() => {
    dealTimersRef.current.forEach((t) => window.clearTimeout(t));
    dealTimersRef.current = [];
  }, []);

  // Sync fullscreen status listener
  useEffect(() => {
    const onFsChange = () => {
      if (document.fullscreenElement) {
        setIsZoomed(true);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Start/Stop Casino Background Music smoothly on interaction / phase
  useEffect(() => {
    if (gameState.phase !== 'WELCOME' && gameState.soundEnabled) {
      soundEngine.startBgMusic();
    } else {
      soundEngine.stopBgMusic();
    }
  }, [gameState.phase, gameState.soundEnabled]);

  // Cleanup all timers on unmount
  useEffect(() => {
    return () => {
      clearDealTimers();
      if (botTimerRef.current !== null) window.clearTimeout(botTimerRef.current);
      if (summaryTimerRef.current !== null) window.clearTimeout(summaryTimerRef.current);
      if (lightningTimerRef.current !== null) window.clearTimeout(lightningTimerRef.current);
      soundEngine.stopBgMusic();
    };
  }, [clearDealTimers]);

  // Persist game state to device localStorage automatically
  useEffect(() => {
    try {
      if (gameState.phase === 'WELCOME') {
        localStorage.removeItem(STORAGE_KEY);
      } else {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(gameState));
      }
    } catch {
      // Ignore quota errors
    }
  }, [gameState]);

  const enterFullscreenLandscape = useCallback(async () => {
    try {
      const docEl = document.documentElement;
      if (!document.fullscreenElement && docEl.requestFullscreen) {
        await docEl.requestFullscreen();
      }
      const orientation = screen.orientation as ScreenOrientation & {
        lock?: (orientation: string) => Promise<void>;
      };
      if (orientation && typeof orientation.lock === 'function') {
        await orientation.lock('landscape').catch(() => {});
      }
    } catch {
      // Ignore browser blocks
    }
  }, []);

  const toggleWindowSize = useCallback(async () => {
    if (isZoomed) {
      // Thu Nhỏ: return to normal view and exit browser fullscreen if active
      setIsZoomed(false);
      try {
        if (document.fullscreenElement) {
          await document.exitFullscreen();
        }
        const orientation = screen.orientation as ScreenOrientation & {
          unlock?: () => void;
        };
        if (orientation && typeof orientation.unlock === 'function') {
          orientation.unlock();
        }
      } catch {
        // Ignore
      }
    } else {
      // Phóng To: zoom full horizontal across all devices + request browser fullscreen landscape
      setIsZoomed(true);
      await enterFullscreenLandscape();
    }
  }, [isZoomed, enterFullscreenLandscape]);

  const showSpeechBubble = useCallback((playerId: string, text: string, isMale: boolean) => {
    const id = `${playerId}-${Date.now()}-${Math.random()}`;
    soundEngine.playChatPop(isMale);
    setSpeeches((prev) => [
      ...prev.filter((s) => s.playerId !== playerId),
      { id, playerId, text },
    ]);
    window.setTimeout(() => {
      setSpeeches((prev) => prev.filter((s) => s.id !== id));
    }, 3000);
  }, []);

  const showReactionBadge = useCallback(
    (playerId: string, type: ReactionType, durationMs = 3000) => {
      const id = `${playerId}-${Date.now()}-${Math.random()}`;
      setReactions((prev) => [
        ...prev.filter((r) => r.playerId !== playerId),
        { id, playerId, type },
      ]);
      window.setTimeout(() => {
        setReactions((prev) => prev.filter((r) => r.id !== id));
      }, durationMs);
    },
    []
  );

  const pushFloatingDelta = useCallback(
    (playerId: string, amount: number, label: string) => {
      const id = `${playerId}-${Date.now()}-${Math.random()}`;
      setFloatingDeltas((prev) => [...prev, { id, playerId, amount, label }]);
      window.setTimeout(() => {
        setFloatingDeltas((prev) => prev.filter((d) => d.id !== id));
      }, 2400);
    },
    []
  );

  const triggerChopCallout = useCallback((text: string) => {
    setChopCallout(text);
    window.setTimeout(() => {
      setChopCallout((prev) => (prev === text ? null : prev));
    }, 3000);
  }, []);

  const triggerChopLightning = useCallback((label: string) => {
    if (lightningTimerRef.current !== null) {
      window.clearTimeout(lightningTimerRef.current);
    }
    const id = `lightning-${Date.now()}-${Math.random()}`;
    setChopLightning({ id, label });
    soundEngine.playThunderChop();
    lightningTimerRef.current = window.setTimeout(() => {
      setChopLightning((prev) => (prev?.id === id ? null : prev));
      lightningTimerRef.current = null;
    }, 3000);
  }, []);

  // 6-Second Real Casino Flying Card Dealing Sequence (1 to 13 cards per player)
  const startDealingSequence = useCallback(
    (basePlayers: Player[], isFresh: boolean, nextRoundNum: number, prevWinnerIdx: number | null) => {
      clearDealTimers();
      if (summaryTimerRef.current !== null) {
        window.clearTimeout(summaryTimerRef.current);
        summaryTimerRef.current = null;
      }
      if (lightningTimerRef.current !== null) {
        window.clearTimeout(lightningTimerRef.current);
        lightningTimerRef.current = null;
      }

      const shuffled = shuffleDeck(createDeck());
      const clearedPlayers: Player[] = basePlayers.map((p) => ({
        ...p,
        hand: [],
        finishRank: null,
        passedInTrick: false,
      }));

      setDealtCount(0);
      setFlyingTarget(null);
      setSpeeches([]);
      setReactions([]);
      setFloatingDeltas([]);
      setChopCallout(null);
      setChopLightning(null);

      setGameState((prev) => ({
        ...prev,
        phase: 'DEALING',
        players: clearedPlayers,
        activeTrickCombo: null,
        messyDiscardPile: [],
        playedCardsHistory: [],
        accumulatedChopDebt: 0,
        lastPlayedByIndex: null,
        roundSummary: null,
        roundNumber: nextRoundNum,
        lastWinnerIndex: prevWinnerIdx,
        chopNetByPlayer: {},
        congRecordsByPlayer: {},
        isFreshSession: isFresh,
      }));

      // 52 cards across 6000ms: 1 card every 112ms -> finishes around 5824ms, finalize at 6000ms
      const intervalMs = 112;
      for (let i = 0; i < 52; i++) {
        const card = shuffled[i];
        const playerIdx = i % 4;
        const seatPos = SEAT_CYCLE[playerIdx];

        const t = window.setTimeout(() => {
          soundEngine.playDealCard();
          setDealtCount(i + 1);
          setFlyingTarget(seatPos);
          setFlyingSerial((s) => s + 1);

          setGameState((prev) => {
            if (prev.phase !== 'DEALING') return prev;
            const nextPlayers = prev.players.map((p, idx) =>
              idx === playerIdx ? { ...p, hand: sortCards([...p.hand, card]) } : p
            );
            return { ...prev, players: nextPlayers };
          });
        }, i * intervalMs);
        dealTimersRef.current.push(t);
      }

      // Finalize at exactly 6000ms
      const finishTimer = window.setTimeout(() => {
        setFlyingTarget(null);
        setGameState((prev) => {
          if (prev.phase !== 'DEALING') return prev;
          return finalizeDealtHands(
            prev.players,
            isFresh,
            nextRoundNum,
            prevWinnerIdx,
            prev.soundEnabled
          );
        });
      }, 6000);
      dealTimersRef.current.push(finishTimer);
    },
    [clearDealTimers]
  );

  // Core Play Move Executor (shared by Human and Bots)
  const executePlayMove = useCallback(
    (playerIndex: number, cards: Card[]) => {
      const combo = classifyCombo(cards);
      if (!combo) return;

      setGameState((prev) => {
        if (prev.phase !== 'PLAYING' || prev.currentTurnIndex !== playerIndex) {
          return prev;
        }
        const player = prev.players[playerIndex];
        if (!player || player.finishRank !== null) return prev;
        if (!canBeat(combo, prev.activeTrickCombo, prev.mustIncludeThreeSpades)) {
          return prev;
        }

        const playedIds = new Set(combo.cards.map((c) => c.id));
        const newHand = player.hand.filter((c) => !playedIds.has(c.id));

        let nextPlayers = prev.players.map((p, idx) =>
          idx === playerIndex ? { ...p, hand: newHand } : p
        );

        let nextChopDebt = 0;
        const nextChopNet = { ...prev.chopNetByPlayer };
        let newRefunds: RefundNotice[] = [];

        // Check immediate Chặt / Chặt Chồng!
        if (
          prev.activeTrickCombo &&
          prev.lastPlayedByIndex !== null &&
          isChopPlay(combo, prev.activeTrickCombo)
        ) {
          const victimIndex = prev.lastPlayedByIndex;
          const victim = nextPlayers[victimIndex];
          const { transferAmount, nextDebt } = calculateChopTransfer(
            prev.activeTrickCombo,
            prev.accumulatedChopDebt
          );
          nextChopDebt = nextDebt;

          if (transferAmount > 0 && victim) {
            const isChain = prev.accumulatedChopDebt > 0;
            nextPlayers = nextPlayers.map((p, idx) => {
              if (idx === playerIndex) return { ...p, money: p.money + transferAmount };
              if (idx === victimIndex) return { ...p, money: p.money - transferAmount };
              return p;
            });

            nextChopNet[player.id] = (nextChopNet[player.id] || 0) + transferAmount;
            nextChopNet[victim.id] = (nextChopNet[victim.id] || 0) - transferAmount;

            soundEngine.playChop();
            soundEngine.playCoin();

            // 3-Second Lightning Storm across center table!
            triggerChopLightning(
              isChain ? 'Sấm Sét Chặt Chồng!' : 'Thiên Lôi Chặt Hàng!'
            );

            // Chopper laughs joyfully, Victim shakes with fury (Giận Dữ Rung Lắc)!
            showReactionBadge(player.id, isChain ? 'HAPPY_FIRE' : 'LAUGH', 3000);
            showReactionBadge(victim.id, 'ANGRY_SHAKE', 3000);

            // Specific chop chat phrases + Victim angry exclamation
            if (combo.type === 'THREE_PAIR_SEQ') {
              showSpeechBubble(
                player.id,
                pickRandomPhrase(CHOP_3_PAIR_PHRASES),
                player.gender === 'Nam'
              );
            } else {
              showSpeechBubble(
                player.id,
                pickRandomPhrase(CHOP_BIG_PHRASES),
                player.gender === 'Nam'
              );
            }
            window.setTimeout(() => {
              showSpeechBubble(
                victim.id,
                pickRandomPhrase(CHOPPED_ANGRY_PHRASES),
                victim.gender === 'Nam'
              );
            }, 350);

            pushFloatingDelta(
              player.id,
              transferAmount,
              isChain ? 'Chặt Chồng' : 'Chặt Hàng'
            );
            pushFloatingDelta(
              victim.id,
              -transferAmount,
              isChain ? 'Bị Chặt Chồng' : 'Bị Chặt'
            );
            triggerChopCallout(
              isChain
                ? `Chặt Chồng! +$${transferAmount} USD`
                : `Chặt Thành Công! +$${transferAmount} USD`
            );

            const bankCheck = applyBankruptcyChecks(nextPlayers);
            nextPlayers = bankCheck.updatedPlayers;
            newRefunds = bankCheck.newRefunds;
          }
        } else {
          soundEngine.playCardSnap();
          showSpeechBubble(
            player.id,
            pickRandomPhrase(PLAY_CHAT_PHRASES),
            player.gender === 'Nam'
          );

          // Joyful play expressions (Biểu cảm đánh bài vì vui)
          const joyfulPool: ReactionType[] = [
            'HAPPY_FIRE',
            'HAPPY_COOL',
            'HAPPY_WINK',
            'HAPPY_CHEER',
          ];
          const isExcitingPlay =
            combo.cards.length >= 2 ||
            combo.mainRank >= 12 ||
            newHand.length <= 4 ||
            Math.random() < 0.55;
          if (newHand.length > 0 && isExcitingPlay) {
            const chosenHappy = joyfulPool[Math.floor(Math.random() * joyfulPool.length)];
            showReactionBadge(player.id, chosenHappy, 2200);
            if (combo.cards.length >= 3 || combo.mainRank === 15) {
              soundEngine.playHappyPlay();
            }
          }
        }

        let nextCongRecords = { ...(prev.congRecordsByPlayer || {}) };

        // Check if player just emptied their hand!
        const assignedRanksCount = nextPlayers.filter((p) => p.finishRank !== null).length;
        if (newHand.length === 0) {
          const myFinishRank = assignedRanksCount + 1;
          nextPlayers = nextPlayers.map((p, idx) =>
            idx === playerIndex ? { ...p, finishRank: myFinishRank } : p
          );

          if (myFinishRank === 1) {
            showReactionBadge(player.id, 'LAUGHING_CAT', 3200);
            soundEngine.playLaughingCat();

            // Check 13-card Cóng (Xử Thắng) rule for any of the other 3 players who haven't played a single card!
            const congIndices = nextPlayers
              .map((p, idx) => (idx !== playerIndex && p.hand.length === 13 ? idx : -1))
              .filter((idx) => idx !== -1);

            if (congIndices.length > 0) {
              let totalCongWonByFirst = 0;

              congIndices.forEach((cIdx) => {
                const congPlayer = nextPlayers[cIdx];
                const thoi = calculateThoiPenalty(congPlayer.hand);
                const totalLoss = 20 + thoi.total;
                totalCongWonByFirst += totalLoss;

                nextCongRecords[congPlayer.id] = {
                  congPenalty: 20,
                  thoiTotal: thoi.total,
                  thoiItems: thoi.items,
                };

                nextPlayers = nextPlayers.map((p, idx) =>
                  idx === cIdx
                    ? { ...p, finishRank: 4, money: p.money - totalLoss }
                    : p
                );

                showReactionBadge(congPlayer.id, 'SAD_FACE', 3200);
                pushFloatingDelta(
                  congPlayer.id,
                  -totalLoss,
                  thoi.total > 0 ? 'Thua Cóng + Thối' : 'Thua Cóng 13 Lá'
                );
              });

              nextPlayers = nextPlayers.map((p, idx) =>
                idx === playerIndex
                  ? { ...p, money: p.money + totalCongWonByFirst }
                  : p
              );

              pushFloatingDelta(
                player.id,
                totalCongWonByFirst,
                `Xử Thắng ${congIndices.length} Nhà Cóng`
              );
              triggerChopCallout(
                `Xử Thắng Cóng (${congIndices.length} Nhà 13 Lá)! +$${totalCongWonByFirst} USD`
              );
              soundEngine.playCoin();

              const congBankCheck = applyBankruptcyChecks(nextPlayers);
              nextPlayers = congBankCheck.updatedPlayers;
              newRefunds = [...newRefunds, ...congBankCheck.newRefunds];
            }
          } else if (myFinishRank === 2) {
            showReactionBadge(player.id, 'SECOND_PLACE', 3000);
            soundEngine.playSecondPlace();
          }
        }

        const unfinishedIndices = nextPlayers
          .map((p, idx) => (p.finishRank === null ? idx : -1))
          .filter((idx) => idx !== -1);

        // If 1 or 0 players remain unfinished -> Round Over!
        if (unfinishedIndices.length <= 1) {
          const hadCongPlayers = Object.keys(nextCongRecords).length > 0;
          const allThreeCong = Object.keys(nextCongRecords).length === 3;

          if (unfinishedIndices.length === 1) {
            const lastIdx = unfinishedIndices[0];
            // If someone already took 4th via Cóng, the final remaining non-Cóng player takes 2nd (if 2 Cóng) or 3rd (if 1 Cóng)
            const remainingRank = hadCongPlayers
              ? nextPlayers.filter((p) => p.finishRank !== null && p.finishRank < 4).length + 1
              : 4;

            nextPlayers = nextPlayers.map((p, idx) =>
              idx === lastIdx ? { ...p, finishRank: remainingRank } : p
            );

            if (remainingRank === 4) {
              showReactionBadge(nextPlayers[lastIdx].id, 'SAD_FACE', 3200);
              soundEngine.playSadLose();
            } else if (remainingRank === 2) {
              showReactionBadge(nextPlayers[lastIdx].id, 'SECOND_PLACE', 3000);
              soundEngine.playSecondPlace();
            }
          } else if (allThreeCong) {
            soundEngine.playSadLose();
          }

          const rankRewardMap: Record<number, number> = {
            1: allThreeCong ? 0 : 10,
            2: 5,
            3: -5,
            4: -10,
          };

          const winnerIdx = nextPlayers.findIndex((p) => p.finishRank === 1);
          const normalLastIdx = hadCongPlayers
            ? -1
            : nextPlayers.findIndex((p) => p.finishRank === 4);

          const normalThoiInfo =
            normalLastIdx >= 0
              ? calculateThoiPenalty(nextPlayers[normalLastIdx].hand)
              : { total: 0, items: [] };

          const preBankPlayers = nextPlayers.map((p, idx) => {
            const congRec = nextCongRecords[p.id];
            if (congRec) {
              // Cóng player already had -20 and thối settled above!
              return p;
            }
            const fRank = p.finishRank ?? 4;
            const rankReward = rankRewardMap[fRank] ?? 0;
            let thoiDelta = 0;
            if (idx === normalLastIdx) thoiDelta = -normalThoiInfo.total;
            if (idx === winnerIdx) thoiDelta = normalThoiInfo.total;
            return {
              ...p,
              money: p.money + rankReward + thoiDelta,
            };
          });

          const endBankCheck = applyBankruptcyChecks(preBankPlayers);
          const finalPlayers = endBankCheck.updatedPlayers;
          const combinedRefunds = [
            ...prev.refundQueue,
            ...newRefunds,
            ...endBankCheck.newRefunds,
          ];

          const totalCongCollected = Object.values(nextCongRecords).reduce(
            (sum, r) => sum + r.congPenalty + r.thoiTotal,
            0
          );

          const summaryPlayers: PlayerRoundSummary[] = finalPlayers.map((p, idx) => {
            const congRec = nextCongRecords[p.id];
            if (congRec) {
              const chopNet = nextChopNet[p.id] || 0;
              return {
                playerId: p.id,
                name: p.name,
                gender: p.gender,
                avatar: p.avatar,
                finishRank: 4,
                rankReward: 0,
                isCong: true,
                congPenalty: congRec.congPenalty,
                thoiPenalty: congRec.thoiTotal,
                thoiItems: congRec.thoiItems,
                chopNet,
                totalRoundDelta: -(congRec.congPenalty + congRec.thoiTotal) + chopNet,
                finalMoney: p.money,
              };
            }

            const fRank = p.finishRank ?? 4;
            const rankReward = rankRewardMap[fRank] ?? 0;
            const thoiPenalty = idx === normalLastIdx ? normalThoiInfo.total : 0;
            const thoiBonus = idx === winnerIdx ? normalThoiInfo.total : 0;
            const congBonus = idx === winnerIdx ? totalCongCollected : 0;
            const chopNet = nextChopNet[p.id] || 0;
            const totalRoundDelta =
              rankReward - thoiPenalty + thoiBonus + congBonus + chopNet;

            return {
              playerId: p.id,
              name: p.name,
              gender: p.gender,
              avatar: p.avatar,
              finishRank: fRank,
              rankReward,
              isCong: false,
              thoiPenalty,
              thoiItems: idx === normalLastIdx ? normalThoiInfo.items : [],
              chopNet,
              totalRoundDelta,
              finalMoney: p.money,
            };
          });

          const summary: RoundSummary = {
            isInstantWin: false,
            instantWinType: null,
            instantWinLabel: null,
            winnerId: finalPlayers[winnerIdx]?.id || player.id,
            players: summaryPlayers,
          };

          if (summaryTimerRef.current !== null) {
            window.clearTimeout(summaryTimerRef.current);
          }
          summaryTimerRef.current = window.setTimeout(() => {
            soundEngine.playSummaryFanfare();
            setGameState((curr) => ({
              ...curr,
              roundSummary: summary,
            }));
          }, 1250);

          return {
            ...prev,
            phase: 'ROUND_END',
            players: finalPlayers,
            activeTrickCombo: combo,
            lastPlayedByIndex: playerIndex,
            playedCardsHistory: [...prev.playedCardsHistory, ...combo.cards],
            accumulatedChopDebt: nextChopDebt,
            mustIncludeThreeSpades: false,
            lastWinnerIndex: winnerIdx >= 0 ? winnerIdx : playerIndex,
            chopNetByPlayer: nextChopNet,
            congRecordsByPlayer: nextCongRecords,
            roundSummary: null,
            refundQueue: combinedRefunds,
          };
        }

        // Advance turn to next active player who hasn't passed and hasn't finished
        let nextTurnIdx = (playerIndex + 1) % 4;
        for (let step = 0; step < 4; step++) {
          const candidateIdx = (playerIndex + 1 + step) % 4;
          const cand = nextPlayers[candidateIdx];
          if (cand.finishRank === null && !cand.passedInTrick) {
            nextTurnIdx = candidateIdx;
            break;
          }
        }

        return {
          ...prev,
          players: nextPlayers,
          currentTurnIndex: nextTurnIdx,
          lastPlayedByIndex: playerIndex,
          activeTrickCombo: combo,
          playedCardsHistory: [...prev.playedCardsHistory, ...combo.cards],
          accumulatedChopDebt: nextChopDebt,
          mustIncludeThreeSpades: false,
          chopNetByPlayer: nextChopNet,
          congRecordsByPlayer: nextCongRecords,
          refundQueue: [...prev.refundQueue, ...newRefunds],
        };
      });
    },
    [pushFloatingDelta, showReactionBadge, showSpeechBubble, triggerChopCallout, triggerChopLightning]
  );

  // Core Pass Move Executor (shared by Human and Bots)
  const executePassMove = useCallback(
    (playerIndex: number) => {
      soundEngine.playGrumpyPass();
      setGameState((prev) => {
        if (prev.phase !== 'PLAYING' || prev.currentTurnIndex !== playerIndex) {
          return prev;
        }
        if (!prev.activeTrickCombo) return prev;

        const passingPlayer = prev.players[playerIndex];
        if (passingPlayer) {
          showSpeechBubble(
            passingPlayer.id,
            pickRandomPhrase(PASS_CHAT_PHRASES),
            passingPlayer.gender === 'Nam'
          );
          const annoyedPool: ReactionType[] = [
            'ANNOYED_GRUMPY',
            'ANNOYED_SWEAT',
            'ANNOYED_EYEROLL',
            'ANNOYED_SIGH',
          ];
          const chosenAnnoyed =
            annoyedPool[Math.floor(Math.random() * annoyedPool.length)];
          showReactionBadge(passingPlayer.id, chosenAnnoyed, 2400);
        }

        const nextPlayers = prev.players.map((p, idx) =>
          idx === playerIndex ? { ...p, passedInTrick: true } : p
        );

        const remainingInTrick = nextPlayers
          .map((p, idx) => (p.finishRank === null && !p.passedInTrick ? idx : -1))
          .filter((idx) => idx !== -1);

        const trickOwnerIdx = prev.lastPlayedByIndex;
        const trickOwnerStillPlaying =
          trickOwnerIdx !== null && nextPlayers[trickOwnerIdx]?.finishRank === null;

        const shouldResetTrick =
          (trickOwnerStillPlaying &&
            remainingInTrick.length === 1 &&
            remainingInTrick[0] === trickOwnerIdx) ||
          (!trickOwnerStillPlaying && remainingInTrick.length === 0);

        if (shouldResetTrick) {
          const baseZ = prev.messyDiscardPile.length + 1;
          const newlyScattered: DiscardedMessyCard[] = prev.activeTrickCombo.cards.map(
            (card, i) => ({
              card,
              xOffset: Math.round((Math.random() - 0.5) * 140),
              yOffset: Math.round((Math.random() - 0.5) * 65),
              rotation: Math.round((Math.random() - 0.5) * 70),
              zIndex: baseZ + i,
            })
          );

          const resetPlayers = nextPlayers.map((p) => ({
            ...p,
            passedInTrick: false,
          }));

          let nextLeaderIdx = 0;
          if (trickOwnerStillPlaying && trickOwnerIdx !== null) {
            nextLeaderIdx = trickOwnerIdx;
          } else if (trickOwnerIdx !== null) {
            for (let step = 1; step <= 4; step++) {
              const candIdx = (trickOwnerIdx + step) % 4;
              if (resetPlayers[candIdx].finishRank === null) {
                nextLeaderIdx = candIdx;
                break;
              }
            }
          }

          return {
            ...prev,
            players: resetPlayers,
            currentTurnIndex: nextLeaderIdx,
            lastPlayedByIndex: null,
            activeTrickCombo: null,
            messyDiscardPile: [...prev.messyDiscardPile, ...newlyScattered],
            accumulatedChopDebt: 0,
          };
        }

        let nextTurnIdx = (playerIndex + 1) % 4;
        for (let step = 1; step <= 4; step++) {
          const candIdx = (playerIndex + step) % 4;
          const cand = nextPlayers[candIdx];
          if (cand.finishRank === null && !cand.passedInTrick && candIdx !== trickOwnerIdx) {
            nextTurnIdx = candIdx;
            break;
          }
        }

        return {
          ...prev,
          players: nextPlayers,
          currentTurnIndex: nextTurnIdx,
        };
      });
    },
    [showReactionBadge, showSpeechBubble]
  );

  // Bot AI Turn Orchestration (Web Worker + Strictly 3-5s Thinking Window)
  useEffect(() => {
    if (
      gameState.phase !== 'PLAYING' ||
      gameState.roundSummary !== null ||
      gameState.refundQueue.length > 0
    ) {
      setIsBotThinking(false);
      return;
    }

    const currentPlayer = gameState.players[gameState.currentTurnIndex];
    if (!currentPlayer || currentPlayer.isHuman || currentPlayer.finishRank !== null) {
      setIsBotThinking(false);
      return;
    }

    let cancelled = false;
    setIsBotThinking(true);
    const turnStartedAt = Date.now();
    const isHumanFinished = gameState.players.some(
      (p) => p.isHuman && p.finishRank !== null
    );
    // 1-3s thinking while human is playing; faster 0.7-1.1s once human has finished 1st/2nd
    const targetThinkMs = isHumanFinished
      ? 700 + Math.floor(Math.random() * 400)
      : 1000 + Math.floor(Math.random() * 2000);

    const opponentCardCounts = gameState.players
      .filter((p) => p.id !== currentPlayer.id && p.finishRank === null)
      .map((p) => p.hand.length);

    const finishedCount = gameState.players.filter((p) => p.finishRank !== null).length;

    const payload = {
      botHand: currentPlayer.hand,
      tableCombo: gameState.activeTrickCombo,
      playedCardsHistory: gameState.playedCardsHistory,
      opponentCardCounts,
      finishedCount,
      mustIncludeThreeSpades: gameState.mustIncludeThreeSpades,
      accumulatedChopDebt: gameState.accumulatedChopDebt,
      hardwareThreads:
        typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 4 : 4,
    };

    let decided = false;
    let fallbackTimer: number | null = null;

    const scheduleDecision = (move: CardCombo | null) => {
      if (cancelled || decided) return;
      decided = true;
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      const elapsed = Date.now() - turnStartedAt;
      const waitMs = Math.max(0, targetThinkMs - elapsed);
      botTimerRef.current = window.setTimeout(() => {
        if (cancelled) return;
        setIsBotThinking(false);
        if (move) {
          executePlayMove(gameState.currentTurnIndex, move.cards);
        } else {
          executePassMove(gameState.currentTurnIndex);
        }
      }, waitMs);
    };

    const runMainThreadFallback = () => {
      if (cancelled || decided) return;
      workerFailedRef.current = true;
      try {
        const move = computeBestBotMove(payload);
        scheduleDecision(move);
      } catch {
        scheduleDecision(null);
      }
    };

    if (workerFailedRef.current || typeof Worker === 'undefined') {
      runMainThreadFallback();
      return () => {
        cancelled = true;
        if (botTimerRef.current !== null) {
          window.clearTimeout(botTimerRef.current);
          botTimerRef.current = null;
        }
      };
    }

    let activeWorker: Worker | null = null;
    const reqId = `${Date.now()}-${Math.random()}`;

    const handleMessage = (
      ev: MessageEvent<{ requestId: string; move: CardCombo | null }>
    ) => {
      if (ev.data.requestId !== reqId) return;
      activeWorker?.removeEventListener('message', handleMessage);
      activeWorker?.removeEventListener('error', handleError);
      activeWorker?.removeEventListener('messageerror', handleError);
      scheduleDecision(ev.data.move);
    };

    const handleError = () => {
      activeWorker?.removeEventListener('message', handleMessage);
      activeWorker?.removeEventListener('error', handleError);
      activeWorker?.removeEventListener('messageerror', handleError);
      workerRef.current = null;
      runMainThreadFallback();
    };

    try {
      if (!workerRef.current) {
        workerRef.current = new Worker(
          new URL('./engine/botWorker.ts', import.meta.url),
          { type: 'module' }
        );
      }
      activeWorker = workerRef.current;
      activeWorker.addEventListener('message', handleMessage);
      activeWorker.addEventListener('error', handleError);
      activeWorker.addEventListener('messageerror', handleError);

      // Watchdog: if worker hangs/404s silently on static hosting, fall back smoothly in 650ms
      fallbackTimer = window.setTimeout(() => {
        handleError();
      }, 650);

      activeWorker.postMessage({ requestId: reqId, payload });
    } catch {
      runMainThreadFallback();
    }

    return () => {
      cancelled = true;
      activeWorker?.removeEventListener('message', handleMessage);
      activeWorker?.removeEventListener('error', handleError);
      activeWorker?.removeEventListener('messageerror', handleError);
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      if (botTimerRef.current !== null) {
        window.clearTimeout(botTimerRef.current);
        botTimerRef.current = null;
      }
    };
  }, [
    gameState.phase,
    gameState.currentTurnIndex,
    gameState.players,
    gameState.activeTrickCombo,
    gameState.playedCardsHistory,
    gameState.mustIncludeThreeSpades,
    gameState.accumulatedChopDebt,
    gameState.roundSummary,
    gameState.refundQueue.length,
    executePlayMove,
    executePassMove,
  ]);

  // Handlers
  const handleStartGame = (name: string, gender: Gender, avatar: string) => {
    setIsZoomed(true);
    enterFullscreenLandscape();
    const initialPlayers = createInitialPlayers(name, gender, avatar);
    setGameState({
      ...createEmptyState(),
      phase: 'READY_TO_DEAL',
      players: initialPlayers,
      roundNumber: 1,
      soundEnabled: gameState.soundEnabled,
      isFreshSession: true,
    });
    if (gameState.soundEnabled) {
      soundEngine.startBgMusic();
    }
  };

  const handleStartDealClick = () => {
    startDealingSequence(
      gameState.players,
      gameState.isFreshSession ?? true,
      gameState.roundNumber,
      gameState.lastWinnerIndex
    );
  };

  const handleNextRound = () => {
    startDealingSequence(
      gameState.players,
      false,
      gameState.roundNumber + 1,
      gameState.lastWinnerIndex
    );
  };

  const handleHumanSort = () => {
    soundEngine.playCardSelect();
    setSmartSortToggle((prev) => !prev);
    setGameState((prev) => ({
      ...prev,
      players: prev.players.map((p) =>
        p.isHuman
          ? {
              ...p,
              hand: smartSortToggle ? sortCards(p.hand) : smartSortCards(p.hand),
            }
          : p
      ),
    }));
  };

  const handleAcknowledgeRefund = () => {
    soundEngine.playCoin();
    setGameState((prev) => ({
      ...prev,
      refundQueue: prev.refundQueue.slice(1),
    }));
  };

  const handleToggleSound = () => {
    setGameState((prev) => {
      const next = !prev.soundEnabled;
      soundEngine.setEnabled(next);
      return { ...prev, soundEnabled: next };
    });
  };

  const handleConfirmExitReset = () => {
    clearDealTimers();
    if (botTimerRef.current !== null) {
      window.clearTimeout(botTimerRef.current);
      botTimerRef.current = null;
    }
    if (summaryTimerRef.current !== null) {
      window.clearTimeout(summaryTimerRef.current);
      summaryTimerRef.current = null;
    }
    if (lightningTimerRef.current !== null) {
      window.clearTimeout(lightningTimerRef.current);
      lightningTimerRef.current = null;
    }
    soundEngine.stopBgMusic();
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    setIsBotThinking(false);
    setFloatingDeltas([]);
    setChopCallout(null);
    setChopLightning(null);
    setSpeeches([]);
    setReactions([]);
    setDealtCount(0);
    setFlyingTarget(null);
    setGameState(createEmptyState());
  };

  if (gameState.phase === 'WELCOME' || gameState.players.length !== 4) {
    return (
      <WelcomeScreen
        initialName="Cao Thủ Miền Nam"
        initialGender="Nam"
        onStart={handleStartGame}
      />
    );
  }

  return (
    <GameTable
      phase={gameState.phase}
      dealtCount={dealtCount}
      flyingTarget={flyingTarget}
      flyingSerial={flyingSerial}
      players={gameState.players}
      currentTurnIndex={gameState.currentTurnIndex}
      lastPlayedByIndex={gameState.lastPlayedByIndex}
      activeTrickCombo={gameState.activeTrickCombo}
      messyDiscardPile={gameState.messyDiscardPile}
      accumulatedChopDebt={gameState.accumulatedChopDebt}
      mustIncludeThreeSpades={gameState.mustIncludeThreeSpades}
      roundNumber={gameState.roundNumber}
      isBotThinking={isBotThinking}
      chopCallout={chopCallout}
      chopLightning={chopLightning}
      floatingDeltas={floatingDeltas}
      speeches={speeches}
      reactions={reactions}
      roundSummary={gameState.roundSummary}
      refundQueue={gameState.refundQueue}
      soundEnabled={gameState.soundEnabled}
      isZoomed={isZoomed}
      onStartDeal={handleStartDealClick}
      onHumanPlay={(cards) => executePlayMove(gameState.currentTurnIndex, cards)}
      onHumanPass={() => executePassMove(gameState.currentTurnIndex)}
      onHumanSort={handleHumanSort}
      onNextRound={handleNextRound}
      onAcknowledgeRefund={handleAcknowledgeRefund}
      onToggleSound={handleToggleSound}
      onToggleFullscreen={toggleWindowSize}
      onConfirmExitReset={handleConfirmExitReset}
    />
  );
}
