import {
  Card,
  CardCombo,
  ComboType,
  InstantWinType,
  Rank,
  Suit,
  ThoiItem,
} from '../types/game';

export const RANK_LABELS: Record<Rank, string> = {
  3: '3',
  4: '4',
  5: '5',
  6: '6',
  7: '7',
  8: '8',
  9: '9',
  10: '10',
  11: 'J',
  12: 'Q',
  13: 'K',
  14: 'A',
  15: '2',
};

export const SUIT_SYMBOLS: Record<Suit, string> = {
  [Suit.Spade]: '♠',
  [Suit.Club]: '♣',
  [Suit.Diamond]: '♦',
  [Suit.Heart]: '♥',
};

export const SUIT_NAMES: Record<Suit, string> = {
  [Suit.Spade]: 'Bích',
  [Suit.Club]: 'Chuồn',
  [Suit.Diamond]: 'Rô',
  [Suit.Heart]: 'Cơ',
};

export function createDeck(): Card[] {
  const deck: Card[] = [];
  const ranks: Rank[] = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
  const suits: Suit[] = [Suit.Spade, Suit.Club, Suit.Diamond, Suit.Heart];

  for (const rank of ranks) {
    for (const suit of suits) {
      deck.push({
        id: `${rank}-${suit}`,
        rank,
        suit,
      });
    }
  }
  return deck;
}

export function shuffleDeck(deck: Card[]): Card[] {
  const copy = [...deck];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function compareCards(a: Card, b: Card): number {
  if (a.rank !== b.rank) return a.rank - b.rank;
  return a.suit - b.suit;
}

export function sortCards(cards: Card[]): Card[] {
  return [...cards].sort(compareCards);
}

/**
 * Smart sort for ZingPlay "Xếp Bài" button: toggles or organizes pairs/straights then singles.
 */
export function smartSortCards(cards: Card[]): Card[] {
  const sorted = sortCards(cards);
  const rankGroups = new Map<Rank, Card[]>();
  for (const c of sorted) {
    const arr = rankGroups.get(c.rank) || [];
    arr.push(c);
    rankGroups.set(c.rank, arr);
  }

  // Extract 4-of-a-kind, triples, pairs, then straights/singles for clean visual grouping
  const groups: Card[] = [];
  const leftovers: Card[] = [];

  for (const [, group] of rankGroups.entries()) {
    if (group.length >= 2) {
      groups.push(...group);
    } else {
      leftovers.push(...group);
    }
  }

  return [...sortCards(leftovers), ...groups];
}

export function isThreeOfSpades(card: Card): boolean {
  return card.rank === 3 && card.suit === Suit.Spade;
}

export function isRedSuit(suit: Suit): boolean {
  return suit === Suit.Diamond || suit === Suit.Heart;
}

export function getInstantWinLabel(type: InstantWinType): string {
  switch (type) {
    case 'DRAGON_STRAIGHT':
      return 'Sảnh Rồng Từ 3 Tới Ách';
    case 'FIVE_PAIR_SEQ':
      return '5 Đôi Thông Liền Nhau';
    case 'SIX_PAIRS':
      return '6 Đôi Bất Kỳ';
    case 'FOUR_TWOS':
      return 'Tứ Quý Heo';
    case 'FOUR_THREES':
      return 'Tứ Quý 3';
  }
}

/**
 * Check all 5 Tới Trắng conditions specified by traditional rules & prompt:
 * 1. Sảnh 13 lá từ 3 tới Ách (contains all 12 ranks 3..14, or 13 consecutive 3..15)
 * 2. 5 đôi liền nhau (5 consecutive pairs excluding 2)
 * 3. 6 đôi (any 6 pairs; 4 of a kind counts as 2 pairs)
 * 4. Tứ quý Heo (four 2s)
 * 5. Tứ quý 3 (four 3s)
 */
export function detectInstantWin(hand: Card[]): InstantWinType | null {
  if (hand.length !== 13) return null;

  const rankCounts = new Map<Rank, number>();
  for (const c of hand) {
    rankCounts.set(c.rank, (rankCounts.get(c.rank) || 0) + 1);
  }

  // 4. Tứ quý Heo
  if ((rankCounts.get(15) || 0) === 4) {
    return 'FOUR_TWOS';
  }

  // 5. Tứ quý 3
  if ((rankCounts.get(3) || 0) === 4) {
    return 'FOUR_THREES';
  }

  // 1. Sảnh 13 lá từ 3 tới Ách (all ranks 3..14 present)
  let hasAllThreeToAce = true;
  for (let r = 3; r <= 14; r++) {
    if (!rankCounts.has(r as Rank)) {
      hasAllThreeToAce = false;
      break;
    }
  }
  if (hasAllThreeToAce) {
    return 'DRAGON_STRAIGHT';
  }

  // 2. 5 đôi liền nhau (ranks 3..14)
  let consecPairs = 0;
  for (let r = 3; r <= 14; r++) {
    if ((rankCounts.get(r as Rank) || 0) >= 2) {
      consecPairs++;
      if (consecPairs >= 5) {
        return 'FIVE_PAIR_SEQ';
      }
    } else {
      consecPairs = 0;
    }
  }

  // 3. 6 đôi
  let totalPairs = 0;
  for (const count of rankCounts.values()) {
    totalPairs += Math.floor(count / 2);
  }
  if (totalPairs >= 6) {
    return 'SIX_PAIRS';
  }

  return null;
}

/**
 * Classifies a selected set of cards into a valid Tiến Lên Miền Nam combination, or null if invalid.
 */
export function classifyCombo(rawCards: Card[]): CardCombo | null {
  if (!rawCards || rawCards.length === 0) return null;
  const cards = sortCards(rawCards);
  const len = cards.length;

  // Single
  if (len === 1) {
    return {
      type: 'SINGLE',
      cards,
      mainRank: cards[0].rank,
      maxSuit: cards[0].suit,
      length: 1,
    };
  }

  // Pair
  if (len === 2) {
    if (cards[0].rank === cards[1].rank) {
      return {
        type: 'PAIR',
        cards,
        mainRank: cards[0].rank,
        maxSuit: cards[1].suit,
        length: 2,
      };
    }
    return null;
  }

  // Triple
  if (len === 3) {
    if (cards[0].rank === cards[1].rank && cards[1].rank === cards[2].rank) {
      return {
        type: 'TRIPLE',
        cards,
        mainRank: cards[0].rank,
        maxSuit: cards[2].suit,
        length: 3,
      };
    }
  }

  // Four of a kind
  if (len === 4) {
    if (
      cards[0].rank === cards[1].rank &&
      cards[1].rank === cards[2].rank &&
      cards[2].rank === cards[3].rank
    ) {
      return {
        type: 'FOUR_OF_KIND',
        cards,
        mainRank: cards[0].rank,
        maxSuit: cards[3].suit,
        length: 4,
      };
    }
  }

  // Straight (>= 3 cards, no 2s allowed)
  if (len >= 3) {
    const hasTwo = cards.some((c) => c.rank === 15);
    if (!hasTwo) {
      let isStraight = true;
      for (let i = 1; i < len; i++) {
        if (cards[i].rank !== cards[i - 1].rank + 1) {
          isStraight = false;
          break;
        }
      }
      if (isStraight) {
        return {
          type: 'STRAIGHT',
          cards,
          mainRank: cards[len - 1].rank,
          maxSuit: cards[len - 1].suit,
          length: len,
        };
      }
    }
  }

  // 3 Đôi Thông (6 cards) or 4 Đôi Thông (8 cards), no 2s allowed
  if (len === 6 || len === 8) {
    const hasTwo = cards.some((c) => c.rank === 15);
    if (!hasTwo) {
      let allPairs = true;
      for (let i = 0; i < len; i += 2) {
        if (cards[i].rank !== cards[i + 1].rank) {
          allPairs = false;
          break;
        }
      }
      if (allPairs) {
        let consec = true;
        for (let i = 2; i < len; i += 2) {
          if (cards[i].rank !== cards[i - 2].rank + 1) {
            consec = false;
            break;
          }
        }
        if (consec) {
          const type: ComboType = len === 6 ? 'THREE_PAIR_SEQ' : 'FOUR_PAIR_SEQ';
          return {
            type,
            cards,
            mainRank: cards[len - 1].rank,
            maxSuit: cards[len - 1].suit,
            length: len,
          };
        }
      }
    }
  }

  return null;
}

export function getComboLabel(combo: CardCombo): string {
  switch (combo.type) {
    case 'SINGLE':
      return combo.mainRank === 15 ? 'Heo' : 'Rác';
    case 'PAIR':
      return combo.mainRank === 15 ? 'Đôi Heo' : 'Đôi';
    case 'TRIPLE':
      return 'Sám Cô';
    case 'STRAIGHT':
      return `Sảnh ${combo.length} Lá`;
    case 'THREE_PAIR_SEQ':
      return '3 Đôi Thông';
    case 'FOUR_OF_KIND':
      return 'Tứ Quý';
    case 'FOUR_PAIR_SEQ':
      return '4 Đôi Thông';
  }
}

function compareSameComboPower(a: CardCombo, b: CardCombo): number {
  if (a.mainRank !== b.mainRank) return a.mainRank - b.mainRank;
  return a.maxSuit - b.maxSuit;
}

export function isChopPlay(play: CardCombo, tableCombo: CardCombo | null): boolean {
  if (!tableCombo) return false;
  if (play.type === 'THREE_PAIR_SEQ') {
    return (
      (tableCombo.type === 'SINGLE' && tableCombo.mainRank === 15) ||
      tableCombo.type === 'THREE_PAIR_SEQ'
    );
  }
  if (play.type === 'FOUR_OF_KIND') {
    return (
      (tableCombo.type === 'SINGLE' && tableCombo.mainRank === 15) ||
      (tableCombo.type === 'PAIR' && tableCombo.mainRank === 15) ||
      tableCombo.type === 'THREE_PAIR_SEQ' ||
      tableCombo.type === 'FOUR_OF_KIND'
    );
  }
  if (play.type === 'FOUR_PAIR_SEQ') {
    return (
      (tableCombo.type === 'SINGLE' && tableCombo.mainRank === 15) ||
      (tableCombo.type === 'PAIR' && tableCombo.mainRank === 15) ||
      tableCombo.type === 'THREE_PAIR_SEQ' ||
      tableCombo.type === 'FOUR_OF_KIND' ||
      tableCombo.type === 'FOUR_PAIR_SEQ'
    );
  }
  return false;
}

export function canBeat(
  play: CardCombo,
  tableCombo: CardCombo | null,
  mustIncludeThreeSpades: boolean
): boolean {
  if (mustIncludeThreeSpades) {
    const has3S = play.cards.some(isThreeOfSpades);
    if (!has3S) return false;
  }

  if (!tableCombo) return true;

  // Standard matching type
  if (play.type === tableCombo.type) {
    if (play.type === 'STRAIGHT' && play.length !== tableCombo.length) {
      return false;
    }
    return compareSameComboPower(play, tableCombo) > 0;
  }

  // Special Chop rules (Chặt / Chặt Chồng)
  if (play.type === 'THREE_PAIR_SEQ') {
    if (tableCombo.type === 'SINGLE' && tableCombo.mainRank === 15) {
      return true;
    }
  }

  if (play.type === 'FOUR_OF_KIND') {
    if (tableCombo.type === 'SINGLE' && tableCombo.mainRank === 15) return true;
    if (tableCombo.type === 'PAIR' && tableCombo.mainRank === 15) return true;
    if (tableCombo.type === 'THREE_PAIR_SEQ') return true;
  }

  if (play.type === 'FOUR_PAIR_SEQ') {
    if (tableCombo.type === 'SINGLE' && tableCombo.mainRank === 15) return true;
    if (tableCombo.type === 'PAIR' && tableCombo.mainRank === 15) return true;
    if (tableCombo.type === 'THREE_PAIR_SEQ') return true;
    if (tableCombo.type === 'FOUR_OF_KIND') return true;
  }

  return false;
}

/**
 * Exact Chop Penalty pricing from prompt:
 * - Heo đen (♠/♣): $5
 * - Heo đỏ (♦/♥): $10
 * - Đôi heo: sum of both 2s
 * - 3 đôi thông: $10 (bị trừ như heo đỏ)
 * - Tứ quý: $20 (bị trừ như 2 heo đỏ)
 * - 4 đôi thông: $20
 * Plus accumulatedChopDebt if Chặt Chồng!
 */
export function getComboBaseChopValue(combo: CardCombo): number {
  if (combo.type === 'SINGLE' && combo.mainRank === 15) {
    return isRedSuit(combo.cards[0].suit) ? 10 : 5;
  }
  if (combo.type === 'PAIR' && combo.mainRank === 15) {
    return combo.cards.reduce((sum, c) => sum + (isRedSuit(c.suit) ? 10 : 5), 0);
  }
  if (combo.type === 'THREE_PAIR_SEQ') {
    return 10;
  }
  if (combo.type === 'FOUR_OF_KIND') {
    return 20;
  }
  if (combo.type === 'FOUR_PAIR_SEQ') {
    return 20;
  }
  return 0;
}

export function calculateChopTransfer(
  choppedCombo: CardCombo,
  accumulatedDebt: number
): { transferAmount: number; nextDebt: number } {
  const baseValue = getComboBaseChopValue(choppedCombo);
  if (accumulatedDebt > 0) {
    // Chặt chồng: accumulate previous chop + this combo's penalty
    const total = accumulatedDebt + baseValue;
    return { transferAmount: total, nextDebt: total };
  }
  return { transferAmount: baseValue, nextDebt: baseValue };
}

/**
 * Computes Thối Heo / Thối Hàng penalty on remaining cards when round finishes.
 * - Tứ Quý: $20
 * - 4 Đôi Thông: $20
 * - 3 Đôi Thông: $10
 * - Heo Đỏ: $10 each
 * - Heo Đen: $5 each
 */
export function calculateThoiPenalty(hand: Card[]): { total: number; items: ThoiItem[] } {
  if (hand.length === 0) return { total: 0, items: [] };

  let remaining = sortCards(hand);
  const items: ThoiItem[] = [];

  // Group by rank
  const groupByRank = (cards: Card[]) => {
    const map = new Map<Rank, Card[]>();
    for (const c of cards) {
      const arr = map.get(c.rank) || [];
      arr.push(c);
      map.set(c.rank, arr);
    }
    return map;
  };

  // 1. Extract Tứ Quý first (including Tứ Quý 2!)
  let map = groupByRank(remaining);
  for (const [rank, cards] of map.entries()) {
    if (cards.length === 4) {
      const label = rank === 15 ? 'Thối Tứ Quý Heo' : `Thối Tứ Quý ${RANK_LABELS[rank]}`;
      items.push({ label, amount: 20 });
      const usedIds = new Set(cards.map((c) => c.id));
      remaining = remaining.filter((c) => !usedIds.has(c.id));
    }
  }

  // 2. Extract 4 Đôi Thông or 3 Đôi Thông (excluding 2)
  map = groupByRank(remaining);
  let seqRanks: Rank[] = [];
  const extractPairSeqs = () => {
    for (let r = 3; r <= 14; r++) {
      const group = map.get(r as Rank);
      if (group && group.length >= 2) {
        seqRanks.push(r as Rank);
      } else {
        if (seqRanks.length >= 4) {
          const used = seqRanks.slice(0, 4).flatMap((rk) => (map.get(rk) || []).slice(0, 2));
          const usedIds = new Set(used.map((c) => c.id));
          items.push({ label: 'Thối 4 Đôi Thông', amount: 20 });
          remaining = remaining.filter((c) => !usedIds.has(c.id));
          return true;
        } else if (seqRanks.length === 3) {
          const used = seqRanks.flatMap((rk) => (map.get(rk) || []).slice(0, 2));
          const usedIds = new Set(used.map((c) => c.id));
          items.push({ label: 'Thối 3 Đôi Thông', amount: 10 });
          remaining = remaining.filter((c) => !usedIds.has(c.id));
          return true;
        }
        seqRanks = [];
      }
    }
    if (seqRanks.length >= 4) {
      const used = seqRanks.slice(0, 4).flatMap((rk) => (map.get(rk) || []).slice(0, 2));
      const usedIds = new Set(used.map((c) => c.id));
      items.push({ label: 'Thối 4 Đôi Thông', amount: 20 });
      remaining = remaining.filter((c) => !usedIds.has(c.id));
      return true;
    } else if (seqRanks.length === 3) {
      const used = seqRanks.flatMap((rk) => (map.get(rk) || []).slice(0, 2));
      const usedIds = new Set(used.map((c) => c.id));
      items.push({ label: 'Thối 3 Đôi Thông', amount: 10 });
      remaining = remaining.filter((c) => !usedIds.has(c.id));
      return true;
    }
    return false;
  };

  while (extractPairSeqs()) {
    map = groupByRank(remaining);
    seqRanks = [];
  }

  // 3. Remaining individual 2s (Heo)
  for (const c of remaining) {
    if (c.rank === 15) {
      if (isRedSuit(c.suit)) {
        items.push({ label: `Thối Heo Đỏ (${SUIT_SYMBOLS[c.suit]})`, amount: 10 });
      } else {
        items.push({ label: `Thối Heo Đen (${SUIT_SYMBOLS[c.suit]})`, amount: 5 });
      }
    }
  }

  const total = items.reduce((sum, item) => sum + item.amount, 0);
  return { total, items };
}

/**
 * Generates all valid playable combinations from a hand given the current table combo.
 */
export function findAllValidPlays(
  hand: Card[],
  tableCombo: CardCombo | null,
  mustIncludeThreeSpades: boolean
): CardCombo[] {
  const sorted = sortCards(hand);
  const results: CardCombo[] = [];

  const rankMap = new Map<Rank, Card[]>();
  for (const c of sorted) {
    const arr = rankMap.get(c.rank) || [];
    arr.push(c);
    rankMap.set(c.rank, arr);
  }

  const addIfValid = (cards: Card[]) => {
    const combo = classifyCombo(cards);
    if (combo && canBeat(combo, tableCombo, mustIncludeThreeSpades)) {
      results.push(combo);
    }
  };

  // 1. Singles
  if (!tableCombo || tableCombo.type === 'SINGLE') {
    for (const c of sorted) {
      addIfValid([c]);
    }
  }

  // 2. Pairs
  if (!tableCombo || tableCombo.type === 'PAIR') {
    for (const cards of rankMap.values()) {
      if (cards.length >= 2) {
        for (let i = 0; i < cards.length; i++) {
          for (let j = i + 1; j < cards.length; j++) {
            addIfValid([cards[i], cards[j]]);
          }
        }
      }
    }
  }

  // 3. Triples
  if (!tableCombo || tableCombo.type === 'TRIPLE') {
    for (const cards of rankMap.values()) {
      if (cards.length >= 3) {
        for (let i = 0; i < cards.length; i++) {
          for (let j = i + 1; j < cards.length; j++) {
            for (let k = j + 1; k < cards.length; k++) {
              addIfValid([cards[i], cards[j], cards[k]]);
            }
          }
        }
      }
    }
  }

  // 4. Straights (length 3..12, ranks 3..14)
  if (!tableCombo || tableCombo.type === 'STRAIGHT') {
    const targetLen = tableCombo ? tableCombo.length : null;
    const minLen = targetLen ?? 3;
    const maxLen = targetLen ?? 12;

    for (let startRank = 3; startRank <= 14 - minLen + 1; startRank++) {
      for (let len = minLen; len <= maxLen; len++) {
        if (startRank + len - 1 > 14) break;
        const rankBuckets: Card[][] = [];
        let ok = true;
        for (let r = startRank; r < startRank + len; r++) {
          const bucket = rankMap.get(r as Rank);
          if (!bucket || bucket.length === 0) {
            ok = false;
            break;
          }
          rankBuckets.push(bucket);
        }
        if (!ok) continue;

        // Generate representative straights:
        // If beating a straight, try strongest top card and lowest rest, plus lowest all
        // When leading or hinting, generate combinations (capped reasonably so we don't blow up)
        const pickCombinations = (idx: number, acc: Card[]) => {
          if (idx === rankBuckets.length) {
            addIfValid(acc);
            return;
          }
          const bucket = rankBuckets[idx];
          if (idx === rankBuckets.length - 1 || mustIncludeThreeSpades) {
            // Try all suits for highest card (and first card when 3♠ might be needed)
            for (const c of bucket) {
              pickCombinations(idx + 1, [...acc, c]);
            }
          } else {
            pickCombinations(idx + 1, [...acc, bucket[0]]);
          }
        };
        pickCombinations(0, []);
      }
    }
  }

  // 5. Four of a kind (always check when leading OR when chopping 2 / đôi 2 / 3 đôi thông / tứ quý)
  if (
    !tableCombo ||
    tableCombo.type === 'FOUR_OF_KIND' ||
    tableCombo.type === 'THREE_PAIR_SEQ' ||
    ((tableCombo.type === 'SINGLE' || tableCombo.type === 'PAIR') && tableCombo.mainRank === 15)
  ) {
    for (const cards of rankMap.values()) {
      if (cards.length === 4) {
        addIfValid(cards);
      }
    }
  }

  // 6. 3 Đôi Thông (check when leading OR beating/chopping 2 / 3 đôi thông)
  if (
    !tableCombo ||
    tableCombo.type === 'THREE_PAIR_SEQ' ||
    (tableCombo.type === 'SINGLE' && tableCombo.mainRank === 15)
  ) {
    for (let start = 3; start <= 12; start++) {
      const b0 = rankMap.get(start as Rank);
      const b1 = rankMap.get((start + 1) as Rank);
      const b2 = rankMap.get((start + 2) as Rank);
      if (b0 && b0.length >= 2 && b1 && b1.length >= 2 && b2 && b2.length >= 2) {
        // Use highest pair on top to maximize chopping power, and lowest pair if needed
        const topPairs: Card[][] = [];
        for (let i = 0; i < b2.length; i++) {
          for (let j = i + 1; j < b2.length; j++) {
            topPairs.push([b2[i], b2[j]]);
          }
        }
        for (const tp of topPairs) {
          addIfValid([b0[0], b0[1], b1[0], b1[1], ...tp]);
        }
      }
    }
  }

  // 7. 4 Đôi Thông (check when leading OR beating/chopping 2 / đôi 2 / 3đt / tứ quý / 4đt)
  if (
    !tableCombo ||
    tableCombo.type === 'FOUR_PAIR_SEQ' ||
    tableCombo.type === 'FOUR_OF_KIND' ||
    tableCombo.type === 'THREE_PAIR_SEQ' ||
    ((tableCombo.type === 'SINGLE' || tableCombo.type === 'PAIR') && tableCombo.mainRank === 15)
  ) {
    for (let start = 3; start <= 11; start++) {
      const b0 = rankMap.get(start as Rank);
      const b1 = rankMap.get((start + 1) as Rank);
      const b2 = rankMap.get((start + 2) as Rank);
      const b3 = rankMap.get((start + 3) as Rank);
      if (
        b0 && b0.length >= 2 &&
        b1 && b1.length >= 2 &&
        b2 && b2.length >= 2 &&
        b3 && b3.length >= 2
      ) {
        for (let i = 0; i < b3.length; i++) {
          for (let j = i + 1; j < b3.length; j++) {
            addIfValid([b0[0], b0[1], b1[0], b1[1], b2[0], b2[1], b3[i], b3[j]]);
          }
        }
      }
    }
  }

  // Deduplicate by sorted card IDs
  const seen = new Set<string>();
  const unique: CardCombo[] = [];
  for (const combo of results) {
    const key = combo.cards.map((c) => c.id).join('|');
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(combo);
    }
  }

  return unique;
}
