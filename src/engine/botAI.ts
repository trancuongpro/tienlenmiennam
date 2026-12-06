import { Card, CardCombo, Rank } from '../types/game';
import {
  canBeat,
  classifyCombo,
  createDeck,
  findAllValidPlays,
  getComboBaseChopValue,
  isChopPlay,
  sortCards,
} from './tienLenRules';

export interface BotDecisionInput {
  botHand: Card[];
  tableCombo: CardCombo | null;
  playedCardsHistory: Card[];
  opponentCardCounts: number[]; // remaining card counts of active opponents
  finishedCount?: number; // 0 = racing for Nhất, 1 = racing for Nhì, 2 = 1v1 racing for Ba (avoid Tư)
  mustIncludeThreeSpades: boolean;
  accumulatedChopDebt: number;
  hardwareThreads?: number;
}

export interface CardMemory {
  unseenCards: Card[];
  unseenByRank: Map<Rank, Card[]>;
  // High-card tracking specifically for Heo (2), Ách (A), Già (K), Đầm (Q)
  unseenTwos: Card[];
  unseenAces: Card[];
  unseenKings: Card[];
  unseenQueens: Card[];
  playedTwosCount: number;
  playedAcesCount: number;
  playedKingsCount: number;
  playedQueensCount: number;
  // Chop bomb possibility outside our hand
  oppCanHoldFourOfKind: boolean;
  oppCanHoldThreePairSeq: boolean;
  oppCanHoldFourPairSeq: boolean;
}

export interface OptimalPlan {
  minTurns: number;
  deadSingles: number;
  bossCombos: number;
  guaranteedSweep: boolean;
  controlScore: number;
  thoiRiskPenalty: number;
  chopPowerCards: Set<string>;
}

/**
 * Builds complete blind Card Memory from botHand + playedCardsHistory,
 * explicitly tracking every 2 (Heo), A (Ách), K (Già), and Q (Đầm) that has been played or remains unseen.
 */
export function buildCardMemory(
  botHand: Card[],
  playedCardsHistory: Card[],
  maxOppCards: number
): CardMemory {
  const handIds = new Set(botHand.map((c) => c.id));
  const playedIds = new Set(playedCardsHistory.map((c) => c.id));

  const fullDeck = createDeck();
  const unseenCards: Card[] = [];
  const unseenByRank = new Map<Rank, Card[]>();

  let playedTwosCount = 0;
  let playedAcesCount = 0;
  let playedKingsCount = 0;
  let playedQueensCount = 0;

  for (const c of playedCardsHistory) {
    if (c.rank === 15) playedTwosCount++;
    else if (c.rank === 14) playedAcesCount++;
    else if (c.rank === 13) playedKingsCount++;
    else if (c.rank === 12) playedQueensCount++;
  }

  for (const c of fullDeck) {
    if (!handIds.has(c.id) && !playedIds.has(c.id)) {
      unseenCards.push(c);
      const arr = unseenByRank.get(c.rank) || [];
      arr.push(c);
      unseenByRank.set(c.rank, arr);
    }
  }

  const unseenTwos = unseenByRank.get(15) || [];
  const unseenAces = unseenByRank.get(14) || [];
  const unseenKings = unseenByRank.get(13) || [];
  const unseenQueens = unseenByRank.get(12) || [];

  // Check if any opponent could realistically hold chop bombs given unseen cards & hand sizes
  let oppCanHoldFourOfKind = false;
  if (maxOppCards >= 4) {
    for (let r = 3; r <= 14; r++) {
      if ((unseenByRank.get(r as Rank)?.length || 0) === 4) {
        oppCanHoldFourOfKind = true;
        break;
      }
    }
  }

  let oppCanHoldThreePairSeq = false;
  let oppCanHoldFourPairSeq = false;
  if (maxOppCards >= 6) {
    let seq = 0;
    for (let r = 3; r <= 14; r++) {
      if ((unseenByRank.get(r as Rank)?.length || 0) >= 2) {
        seq++;
        if (seq >= 3) oppCanHoldThreePairSeq = true;
        if (seq >= 4 && maxOppCards >= 8) oppCanHoldFourPairSeq = true;
      } else {
        seq = 0;
      }
    }
  }

  return {
    unseenCards,
    unseenByRank,
    unseenTwos,
    unseenAces,
    unseenKings,
    unseenQueens,
    playedTwosCount,
    playedAcesCount,
    playedKingsCount,
    playedQueensCount,
    oppCanHoldFourOfKind,
    oppCanHoldThreePairSeq,
    oppCanHoldFourPairSeq,
  };
}

/**
 * Exact card-counting Boss detector:
 * Uses remembered played cards (Heo, Ách, K, Đầm, etc.) to know for certain
 * whether a combo cannot be beaten by ANY unseen card/combo!
 */
export function isComboUnbeatableByMemory(
  combo: CardCombo,
  memory: CardMemory,
  maxOpponentHand: number
): boolean {
  const { unseenCards, unseenByRank } = memory;

  if (combo.type === 'SINGLE') {
    const higherSingle = unseenCards.some(
      (c) =>
        c.rank > combo.mainRank ||
        (c.rank === combo.mainRank && c.suit > combo.maxSuit)
    );
    if (higherSingle) return false;
    // Even if highest single (e.g. 2♥ or A♥ when all 2s played), check if 2 could be chopped
    if (combo.mainRank === 15) {
      if (
        memory.oppCanHoldThreePairSeq ||
        memory.oppCanHoldFourOfKind ||
        memory.oppCanHoldFourPairSeq
      ) {
        return false;
      }
    }
    return true;
  }

  if (combo.type === 'PAIR') {
    for (const [rank, group] of unseenByRank.entries()) {
      if (group.length >= 2) {
        if (rank > combo.mainRank) return false;
        if (rank === combo.mainRank && group[group.length - 1].suit > combo.maxSuit) {
          return false;
        }
      }
    }
    if (combo.mainRank === 15 && (memory.oppCanHoldFourOfKind || memory.oppCanHoldFourPairSeq)) {
      return false;
    }
    return true;
  }

  if (combo.type === 'TRIPLE') {
    if (maxOpponentHand < 3) return true;
    for (const [rank, group] of unseenByRank.entries()) {
      if (group.length >= 3 && rank > combo.mainRank) return false;
    }
    return true;
  }

  if (combo.type === 'STRAIGHT') {
    if (maxOpponentHand < combo.length) return true;
    const len = combo.length;
    const minStart = combo.mainRank - len + 1;
    for (let start = minStart; start <= 14 - len + 1; start++) {
      const topRank = (start + len - 1) as Rank;
      if (topRank < combo.mainRank) continue;
      let canForm = true;
      for (let r = start; r < start + len; r++) {
        const bucket = unseenByRank.get(r as Rank);
        if (!bucket || bucket.length === 0) {
          canForm = false;
          break;
        }
        if (r === topRank && topRank === combo.mainRank) {
          if (!bucket.some((c) => c.suit > combo.maxSuit)) {
            canForm = false;
            break;
          }
        }
      }
      if (canForm) return false;
    }
    return true;
  }

  if (combo.type === 'FOUR_PAIR_SEQ') {
    if (maxOpponentHand < 8) return true;
    return !memory.oppCanHoldFourPairSeq;
  }

  if (combo.type === 'FOUR_OF_KIND') {
    if (memory.oppCanHoldFourPairSeq) return false;
    for (let r = combo.mainRank + 1; r <= 14; r++) {
      if ((unseenByRank.get(r as Rank)?.length || 0) === 4) return false;
    }
    return true;
  }

  if (combo.type === 'THREE_PAIR_SEQ') {
    if (memory.oppCanHoldFourOfKind || memory.oppCanHoldFourPairSeq) return false;
    if (maxOpponentHand < 6) return true;
    for (let start = combo.mainRank - 2; start <= 12; start++) {
      const b0 = unseenByRank.get(start as Rank);
      const b1 = unseenByRank.get((start + 1) as Rank);
      const b2 = unseenByRank.get((start + 2) as Rank);
      if (b0 && b0.length >= 2 && b1 && b1.length >= 2 && b2 && b2.length >= 2) {
        const topRank = (start + 2) as Rank;
        if (topRank > combo.mainRank) return false;
        if (topRank === combo.mainRank && b2[b2.length - 1].suit > combo.maxSuit) return false;
      }
    }
    return true;
  }

  return false;
}

/**
 * Superhuman Exact Optimal Hand Partitioning Solver:
 * Evaluates true minimum turns to shed a hand, detects protected Chop Bombs,
 * counts Boss controls based on Memory, and checks Guaranteed Win Chains ("Đường Về Hết Bài").
 */
export function solveOptimalHandPlan(
  cards: Card[],
  memory: CardMemory,
  maxOppCards: number
): OptimalPlan {
  if (cards.length === 0) {
    return {
      minTurns: 0,
      deadSingles: 0,
      bossCombos: 0,
      guaranteedSweep: true,
      controlScore: 150,
      thoiRiskPenalty: 0,
      chopPowerCards: new Set<string>(),
    };
  }

  let rem = sortCards(cards);
  const chopPowerCards = new Set<string>();

  // Identify Chop Power sets upfront so bot knows what Hàng Chặt it owns
  const rankMapFull = new Map<Rank, Card[]>();
  for (const c of rem) {
    const arr = rankMapFull.get(c.rank) || [];
    arr.push(c);
    rankMapFull.set(c.rank, arr);
  }
  for (const group of rankMapFull.values()) {
    if (group.length === 4) {
      group.forEach((c) => chopPowerCards.add(c.id));
    }
  }
  let seqRun: Rank[] = [];
  for (let r = 3; r <= 14; r++) {
    if ((rankMapFull.get(r as Rank)?.length || 0) >= 2) {
      seqRun.push(r as Rank);
    } else {
      if (seqRun.length >= 3) {
        seqRun.forEach((rk) =>
          (rankMapFull.get(rk) || []).slice(0, 2).forEach((c) => chopPowerCards.add(c.id))
        );
      }
      seqRun = [];
    }
  }
  if (seqRun.length >= 3) {
    seqRun.forEach((rk) =>
      (rankMapFull.get(rk) || []).slice(0, 2).forEach((c) => chopPowerCards.add(c.id))
    );
  }

  // Exact DFS Partitioner over <= 13 cards (fast memoized bitmask/key search)
  // Generates clean natural groups from lowest-card anchor to avoid combinatorial explosion
  const memo = new Map<string, { turns: number; combos: CardCombo[] }>();

  const partitionBest = (hand: Card[]): { turns: number; combos: CardCombo[] } => {
    if (hand.length === 0) return { turns: 0, combos: [] };
    if (hand.length === 1) {
      const single = classifyCombo(hand)!;
      return { turns: 1, combos: [single] };
    }

    const key = hand.map((c) => c.id).join(',');
    const cached = memo.get(key);
    if (cached) return cached;

    // Anchor on the first (lowest) card to partition uniquely & fast!
    const anchor = hand[0];
    const rMap = new Map<Rank, Card[]>();
    for (const c of hand) {
      const arr = rMap.get(c.rank) || [];
      arr.push(c);
      rMap.set(c.rank, arr);
    }

    const options: CardCombo[] = [];
    const anchorRankGroup = rMap.get(anchor.rank) || [anchor];

    // Option A: Single anchor
    options.push(classifyCombo([anchor])!);

    // Option B: Pair / Triple / Quad with anchor
    if (anchorRankGroup.length >= 2) {
      options.push(classifyCombo([anchor, anchorRankGroup[1]])!);
      if (anchorRankGroup.length >= 3) {
        options.push(classifyCombo(anchorRankGroup.slice(0, 3))!);
      }
      if (anchorRankGroup.length === 4) {
        options.push(classifyCombo(anchorRankGroup)!);
      }
    }

    // Option C: Straights starting at anchor.rank (if rank <= 12)
    if (anchor.rank <= 12) {
      const chain: Card[] = [anchor];
      for (let nextR = anchor.rank + 1; nextR <= 14; nextR++) {
        const g = rMap.get(nextR as Rank);
        if (!g || g.length === 0) break;
        chain.push(g[0]);
        if (chain.length >= 3) {
          const st = classifyCombo(chain);
          if (st) options.push(st);
        }
      }
    }

    // Option D: 3 Đôi Thông / 4 Đôi Thông starting at anchor.rank
    if (anchor.rank <= 12 && anchorRankGroup.length >= 2) {
      const pairChain: Card[] = [anchorRankGroup[0], anchorRankGroup[1]];
      let pairsCount = 1;
      for (let nextR = anchor.rank + 1; nextR <= 14; nextR++) {
        const g = rMap.get(nextR as Rank);
        if (!g || g.length < 2) break;
        pairChain.push(g[0], g[1]);
        pairsCount++;
        if (pairsCount === 3 || pairsCount === 4) {
          const seqCombo = classifyCombo(pairChain);
          if (seqCombo) options.push(seqCombo);
        }
      }
    }

    let bestResult: { turns: number; combos: CardCombo[] } = {
      turns: hand.length,
      combos: hand.map((c) => classifyCombo([c])!),
    };

    // Prefer fewer turns; tie-break by fewer singles & stronger boss combos
    for (const opt of options) {
      const usedIds = new Set(opt.cards.map((c) => c.id));
      const rest = hand.filter((c) => !usedIds.has(c.id));
      const sub = partitionBest(rest);
      const totalTurns = 1 + sub.turns;

      if (totalTurns < bestResult.turns) {
        bestResult = { turns: totalTurns, combos: [opt, ...sub.combos] };
      } else if (totalTurns === bestResult.turns) {
        const newCombos = [opt, ...sub.combos];
        const newSingles = newCombos.filter((cb) => cb.type === 'SINGLE' && cb.mainRank < 14).length;
        const oldSingles = bestResult.combos.filter((cb) => cb.type === 'SINGLE' && cb.mainRank < 14).length;
        if (newSingles < oldSingles) {
          bestResult = { turns: totalTurns, combos: newCombos };
        }
      }
    }

    memo.set(key, bestResult);
    return bestResult;
  };

  const bestPlan = partitionBest(rem);

  let deadSingles = 0;
  let bossCombos = 0;
  let controlScore = 0;
  let thoiRiskPenalty = 0;

  for (const combo of bestPlan.combos) {
    const isBoss = isComboUnbeatableByMemory(combo, memory, maxOppCards);
    if (isBoss) {
      bossCombos++;
      controlScore += 18;
    }

    if (combo.type === 'SINGLE') {
      if (combo.mainRank < 12 && !isBoss) {
        deadSingles++;
        controlScore -= (12 - combo.mainRank) * 0.45;
      } else if (combo.mainRank === 15) {
        controlScore += isBoss ? 14 : 11;
        if (rem.length <= 4) thoiRiskPenalty += 7;
      } else if (combo.mainRank === 14) {
        // Memory-aware Ace value: much stronger when 2s are already played!
        controlScore += memory.unseenTwos.length === 0 ? 13 : 6 + memory.playedTwosCount * 1.4;
      } else if (combo.mainRank === 13) {
        // Memory-aware King value: stronger when 2s and Aces have come out!
        controlScore += 3 + (memory.playedTwosCount + memory.playedAcesCount) * 0.85;
      } else if (combo.mainRank === 12) {
        // Memory-aware Queen value
        controlScore += 1.5 + (memory.playedTwosCount + memory.playedAcesCount + memory.playedKingsCount) * 0.45;
      }
    } else if (combo.type === 'PAIR') {
      if (combo.mainRank === 15) {
        controlScore += 20;
        if (rem.length <= 4) thoiRiskPenalty += 10;
      } else if (combo.mainRank >= 13) {
        controlScore += 7 + memory.playedTwosCount * 1.2;
      } else {
        controlScore += 2;
      }
    } else if (combo.type === 'FOUR_OF_KIND' || combo.type === 'FOUR_PAIR_SEQ') {
      controlScore += memory.unseenTwos.length > 0 ? 25 : 10;
      if (rem.length <= 6) thoiRiskPenalty += 10;
    } else if (combo.type === 'THREE_PAIR_SEQ') {
      controlScore += memory.unseenTwos.length > 0 ? 19 : 7;
      if (rem.length <= 7) thoiRiskPenalty += 7;
    } else {
      controlScore += 4 + combo.mainRank * 0.35;
    }
  }

  // Guaranteed Sweep Check ("Đường Về Hết Bài"):
  // If Bot only needs N turns and at least N-1 of its combos are strictly unbeatable Boss plays!
  const guaranteedSweep =
    bestPlan.turns <= 1 || bossCombos >= bestPlan.turns - 1;

  return {
    minTurns: bestPlan.turns,
    deadSingles,
    bossCombos,
    guaranteedSweep,
    controlScore,
    thoiRiskPenalty,
    chopPowerCards,
  };
}

function runMonteCarloControlRollout(
  remainingHand: Card[],
  candidatePlay: CardCombo,
  unseenCards: Card[],
  opponentCardCounts: number[],
  iterations: number
): number {
  if (remainingHand.length === 0) return 1000;

  let winsControl = 0;
  const activeCounts = opponentCardCounts.filter((c) => c > 0);
  if (activeCounts.length === 0) return 500;

  for (let iter = 0; iter < iterations; iter++) {
    const pool = [...unseenCards];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    let cursor = 0;
    let anyoneCanBeat = false;
    for (const count of activeCounts) {
      const simHand = pool.slice(cursor, cursor + count);
      cursor += count;
      if (simHand.length === 0) continue;

      const simResponses = findAllValidPlays(simHand, candidatePlay, false);
      if (simResponses.length > 0) {
        anyoneCanBeat = true;
        break;
      }
    }

    if (!anyoneCanBeat) {
      winsControl += 1;
    }
  }

  return (winsControl / iterations) * 20;
}

/**
 * Superhuman Blind Tiến Lên Miền Nam AI ("Thuật Toán Siêu Nhân"):
 * - Strict card counting (tracks every 2, A, K, Q & suits played)
 * - Exact minimum-turn partitioning + Guaranteed Sweep detection ("Đường Về Hết Bài")
 * - Smart "Chiêu Dụ" (baiting 2s with K/A/Q when holding 3 Đôi Thông / Tứ Quý / 4 Đôi Thông)
 * - Rank optimization: fights for 1st (Nhất) or 2nd (Nhì), falls back cleanly to 3rd (Ba), avoids 4th/Cóng/Thối
 */
export function computeBestBotMove(input: BotDecisionInput): CardCombo | null {
  const {
    botHand,
    tableCombo,
    playedCardsHistory,
    opponentCardCounts,
    finishedCount = 0,
    mustIncludeThreeSpades,
    accumulatedChopDebt,
    hardwareThreads = 4,
  } = input;

  const validPlays = findAllValidPlays(botHand, tableCombo, mustIncludeThreeSpades);

  if (validPlays.length === 0) {
    return null;
  }

  // 0. Instant Win if any play clears the entire hand!
  for (const play of validPlays) {
    if (play.cards.length === botHand.length) {
      return play;
    }
  }

  const activeOppCounts = opponentCardCounts.filter((c) => c > 0);
  const minOppCards = Math.min(...activeOppCounts, 13);
  const maxOppCards = Math.max(...activeOppCounts, 1);
  const isOneVsOneForThird = finishedCount >= 2 || activeOppCounts.length === 1;
  const isRacingSecond = finishedCount === 1;
  const hasCongOpponent = activeOppCounts.some((c) => c === 13);

  const memory = buildCardMemory(botHand, playedCardsHistory, maxOppCards);
  const basePlan = solveOptimalHandPlan(botHand, memory, maxOppCards);

  const isEarlyOrMidGame = botHand.length >= 6 && minOppCards >= 5 && !isOneVsOneForThird;
  const isDangerEndgame = minOppCards <= 3;

  // Smart "Chiêu Dụ" condition: own chop bombs AND unseen Heo (2) still exist AND opponents aren't about to win in 1 turn
  const hasChopBomb = basePlan.chopPowerCards.size > 0;
  const canBaitSingleTwo = hasChopBomb && memory.unseenTwos.length > 0 && minOppCards >= 2;
  const hasBigBombForPairTwo =
    hasChopBomb &&
    validPlays.some((p) => p.type === 'FOUR_OF_KIND' || p.type === 'FOUR_PAIR_SEQ');

  // Check if Bot itself is at risk of Cóng (holding all 13 cards while someone is <= 5 cards)
  const botAtCongRisk = botHand.length === 13 && minOppCards <= 5;

  const iterations = Math.min(48, Math.max(18, hardwareThreads * 6));

  let bestScore = -Infinity;
  let bestPlay: CardCombo | null = tableCombo ? null : validPlays[0];

  // Strategic PASS evaluation ("Dưỡng bài" vs blocking vs escaping Cóng)
  let passScore = -9999;
  if (tableCombo) {
    passScore = 2.5;

    if (botAtCongRisk) {
      // Never pass and die Cóng (-20 USD + Thối)!
      passScore -= 400;
    }

    // Dưỡng bài: in early/mid game, let opponents fight over K/A/2 if it saves our boss cards or avoids breaking combos
    if (isEarlyOrMidGame && tableCombo.mainRank >= 13) {
      passScore += 11;
    }

    // If holding Hàng Chặt and table is J/Q/K/A single, slight incentive to see if next player drops 2
    if (canBaitSingleTwo && tableCombo.type === 'SINGLE' && tableCombo.mainRank >= 12 && tableCombo.mainRank <= 14) {
      passScore += 5;
    }

    // Urgently block when any opponent is low on cards OR in 1v1 for 3rd place!
    if (isDangerEndgame) {
      passScore -= minOppCards === 1 ? 85 : minOppCards === 2 ? 48 : 22;
    }
    if (isOneVsOneForThird) {
      passScore -= 18;
    }

    // If Bot already has a Guaranteed Win Path, never pass needlessly if we can take control now
    if (basePlan.guaranteedSweep && tableCombo.mainRank <= 14) {
      passScore -= 25;
    }
  }

  // Evaluate ALL distinct valid plays (smart sorting puts strong structural plays first, no missing wins!)
  for (const play of validPlays) {
    const usedIds = new Set(play.cards.map((c) => c.id));
    const remaining = botHand.filter((c) => !usedIds.has(c.id));
    const afterPlan = solveOptimalHandPlan(remaining, memory, maxOppCards);

    let score = 0;

    // 1. GUARANTEED WIN CHAIN ("Đường Về Hết Bài"): Huge priority if this play guarantees sweeping out!
    const playIsBoss = isComboUnbeatableByMemory(play, memory, maxOppCards);
    if (playIsBoss && afterPlan.guaranteedSweep) {
      score += 4000 - afterPlan.minTurns * 20;
    } else if (afterPlan.guaranteedSweep && !tableCombo) {
      score += 1800 - afterPlan.minTurns * 15;
    }

    // 2. Escape Cóng (13 cards -> shed immediately!)
    if (botAtCongRisk) {
      score += 360;
    }

    // 3. Structural Hand Optimization (True min-turn reduction + clearing dead singles)
    const turnsReduced = basePlan.minTurns - afterPlan.minTurns;
    score += turnsReduced * 16.5;
    score += play.cards.length * 4.5;

    const deadSinglesDelta = afterPlan.deadSingles - basePlan.deadSingles;
    score -= deadSinglesDelta * 9.5;

    // Rank Target Multiplier: faster shedding when racing for 2nd (Nhì) or 3rd (Ba)
    if (isRacingSecond || isOneVsOneForThird) {
      score += play.cards.length * 2.2 + turnsReduced * 4.5;
    }

    // 4. Protect Hàng Chặt (3 Đôi Thông / Tứ Quý / 4 Đôi Thông) unless chopping, finishing, or all 2s are gone!
    const isThisAChop = tableCombo !== null && isChopPlay(play, tableCombo);
    const breaksChopBomb =
      !isThisAChop &&
      remaining.length > 0 &&
      play.cards.some((c) => basePlan.chopPowerCards.has(c.id));

    if (breaksChopBomb) {
      // Only acceptable if all 2s are dead AND we're in endgame / 1v1 fighting to avoid Thối
      const allTwosDead = memory.unseenTwos.length === 0;
      score -= allTwosDead && (isOneVsOneForThird || botHand.length <= 8) ? 6 : 52;
    }

    // 5. Smart "Chiêu Dụ" (Baiting Heo with K / A / Q) when holding Hàng Chặt
    if (canBaitSingleTwo && !isThisAChop) {
      if (play.type === 'SINGLE' && play.mainRank >= 12 && play.mainRank <= 14) {
        // Especially K or A single forces opponents holding 2 to jump out!
        score += play.mainRank === 14 ? 26 : play.mainRank === 13 ? 22 : 12;
      }
      if (
        hasBigBombForPairTwo &&
        memory.unseenTwos.length >= 2 &&
        play.type === 'PAIR' &&
        play.mainRank >= 12 &&
        play.mainRank <= 14
      ) {
        score += 19;
      }
      // Do NOT lead with our own 2 when baiting opponents' 2s!
      if (!tableCombo && play.mainRank === 15) {
        score -= 36;
      }
    }

    // 6. Memory-Driven High Card Awareness (Heo, Ách, K, Đầm)
    if (!tableCombo) {
      // Leading freely
      if (play.type === 'STRAIGHT') {
        score += 12 + play.length * 2.8 - (isEarlyOrMidGame ? play.mainRank * 0.55 : 0);
      } else if (play.type === 'TRIPLE') {
        score += 10 - (isEarlyOrMidGame ? play.mainRank * 0.55 : 0);
      } else if (play.type === 'PAIR') {
        score += 7.5 - (isEarlyOrMidGame ? play.mainRank * 0.7 : play.mainRank * 0.25);
      } else if (play.type === 'SINGLE') {
        if (isEarlyOrMidGame) {
          // Dump low singles (3..10) before burning Q/K/A/2 unless baiting
          if (play.mainRank <= 10) {
            score += (11 - play.mainRank) * 1.45;
          } else if (!canBaitSingleTwo) {
            score -= (play.mainRank - 9) * 2.5;
          }
        } else {
          // Endgame: lead Boss Q/K/A/2 to seize uncontested control!
          if (playIsBoss && afterPlan.minTurns <= 3) {
            score += 24;
          } else {
            score -= play.mainRank * 0.65;
          }
        }
        // Avoid leading naked 2 early unless near finish
        if (play.mainRank === 15 && remaining.length > 2 && !isOneVsOneForThird) {
          score -= 28;
        }
      }
    } else {
      // Following: win cheaply, save higher K/A/2 if lower card wins, EXCEPT when blocking danger!
      score -= play.mainRank * (isEarlyOrMidGame ? 1.5 : 0.8);
      score -= play.maxSuit * 0.14;

      // Extra caution playing 2 early if chop bombs could exist outside our hand
      if (play.mainRank === 15 && !isDangerEndgame) {
        if (
          memory.oppCanHoldThreePairSeq ||
          memory.oppCanHoldFourOfKind ||
          memory.oppCanHoldFourPairSeq
        ) {
          // Safer to drop 2 when most 2s/cards are gone or in 1v1; risky early!
          score -= isEarlyOrMidGame ? 20 : 6;
        } else {
          // Memory confirms NO opponent can chop our 2!
          score += 6;
        }
      }

      // If all 2s are already out, A/K/Q become precious controls — don't waste A♥ if Q♠ wins!
      if (memory.unseenTwos.length === 0 && play.mainRank >= 12 && !isDangerEndgame) {
        score -= (play.mainRank - 11) * 1.6;
      }

      // CHẶT HEO / CHẶT CHỒNG: huge cash & tempo reward!
      if (isThisAChop) {
        const chopGain = getComboBaseChopValue(tableCombo) + accumulatedChopDebt;
        score += 36 + chopGain * 2.1;
      }
    }

    // 7. Thối Avoidance (especially critical in late game, 1v1 for Ba/Tư, or racing for Nhì)
    if (botHand.length <= 6 || isOneVsOneForThird) {
      const thoiFixed = basePlan.thoiRiskPenalty - afterPlan.thoiRiskPenalty;
      score += thoiFixed * (isOneVsOneForThird ? 3.8 : 2.8);
    }

    // 8. Endgame Domination, Blocking & Anti-Cóng Attack
    if (isDangerEndgame) {
      score += play.mainRank * 1.95;
      if (play.type === 'SINGLE' && minOppCards === 1) {
        score += play.mainRank * 2.6;
      }
      if (play.type === 'PAIR' && minOppCards === 2) {
        score += play.mainRank * 2.1;
      }
    } else if (hasCongOpponent && botHand.length <= 4) {
      score += play.mainRank * 1.4 + play.cards.length * 3.5;
    }

    // 9. Memory Boss Bonus + Unseen Monte Carlo Rollout
    if (playIsBoss) {
      score += afterPlan.minTurns <= 2 || isDangerEndgame ? 28 : 13;
    } else {
      score += runMonteCarloControlRollout(
        remaining,
        play,
        memory.unseenCards,
        opponentCardCounts,
        Math.min(iterations, 26)
      );
    }

    // 10. Reward remaining hand control (live 2s, live As when 2s played, live Ks/Qs)
    score += afterPlan.controlScore * 0.56;
    score += Math.random() * 0.25;

    if (score > bestScore) {
      bestScore = score;
      bestPlay = play;
    }
  }

  if (tableCombo && passScore > bestScore) {
    return null;
  }

  if (bestPlay) {
    const verified = classifyCombo(bestPlay.cards);
    if (verified && canBeat(verified, tableCombo, mustIncludeThreeSpades)) {
      return verified;
    }
  }

  return tableCombo ? null : validPlays[0];
}
