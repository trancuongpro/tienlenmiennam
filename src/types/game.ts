export enum Suit {
  Spade = 0, // Bích ♠
  Club = 1,  // Chuồn ♣
  Diamond = 2, // Rô ♦
  Heart = 3, // Cơ ♥
}

export type Rank = 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15; // 11=J, 12=Q, 13=K, 14=A, 15=2

export interface Card {
  id: string;
  rank: Rank;
  suit: Suit;
}

export type ComboType =
  | 'SINGLE'
  | 'PAIR'
  | 'TRIPLE'
  | 'STRAIGHT'
  | 'THREE_PAIR_SEQ'
  | 'FOUR_OF_KIND'
  | 'FOUR_PAIR_SEQ';

export interface CardCombo {
  type: ComboType;
  cards: Card[];
  mainRank: Rank;
  maxSuit: Suit;
  length: number;
}

export type InstantWinType =
  | 'DRAGON_STRAIGHT'
  | 'FIVE_PAIR_SEQ'
  | 'SIX_PAIRS'
  | 'FOUR_TWOS'
  | 'FOUR_THREES';

export type Gender = 'Nam' | 'Nữ';

export type SeatPosition = 'south' | 'west' | 'north' | 'east';

export interface Player {
  id: string;
  name: string;
  gender: Gender;
  avatar: string;
  money: number;
  hand: Card[];
  isHuman: boolean;
  position: SeatPosition;
  finishRank: number | null; // 1 = Nhất, 2 = Nhì, 3 = Ba, 4 = Tư
  passedInTrick: boolean;
}

export interface DiscardedMessyCard {
  card: Card;
  xOffset: number; // percentage or px offset around center
  yOffset: number;
  rotation: number;
  zIndex: number;
}

export interface FloatingMoneyDelta {
  id: string;
  playerId: string;
  amount: number;
  label: string;
}

export interface ThoiItem {
  label: string;
  amount: number;
}

export interface PlayerRoundSummary {
  playerId: string;
  name: string;
  gender: Gender;
  avatar: string;
  finishRank: number;
  rankReward: number;
  isCong?: boolean;
  congPenalty?: number;
  thoiPenalty: number;
  thoiItems: ThoiItem[];
  chopNet: number;
  totalRoundDelta: number;
  finalMoney: number;
}

export interface RoundSummary {
  isInstantWin: boolean;
  instantWinType: InstantWinType | null;
  instantWinLabel: string | null;
  winnerId: string;
  players: PlayerRoundSummary[];
}

export interface RefundNotice {
  id: string;
  kind: 'HUMAN_REFUND' | 'BOT_REPLACED';
  playerName: string;
  gender: Gender;
  previousMoney: number;
  newPlayerName?: string;
  newGender?: Gender;
  newAvatar?: string;
}

export type ReactionType =
  | 'LAUGH'
  | 'CRY'
  | 'ANGRY_SHAKE'
  | 'LAUGHING_CAT'
  | 'SECOND_PLACE'
  | 'SAD_FACE'
  | 'HAPPY_FIRE'
  | 'HAPPY_COOL'
  | 'HAPPY_WINK'
  | 'HAPPY_CHEER'
  | 'ANNOYED_GRUMPY'
  | 'ANNOYED_SWEAT'
  | 'ANNOYED_EYEROLL'
  | 'ANNOYED_SIGH';

export interface ChopLightningNotice {
  id: string;
  label: string;
}

export interface PlayerSpeech {
  id: string;
  playerId: string;
  text: string;
}

export interface PlayerReaction {
  id: string;
  playerId: string;
  type: ReactionType;
}

export type GamePhase =
  | 'WELCOME'
  | 'READY_TO_DEAL'
  | 'DEALING'
  | 'PLAYING'
  | 'ROUND_END';

export interface PersistedGameState {
  version: number;
  phase: GamePhase;
  players: Player[];
  currentTurnIndex: number;
  lastPlayedByIndex: number | null;
  activeTrickCombo: CardCombo | null;
  messyDiscardPile: DiscardedMessyCard[];
  playedCardsHistory: Card[];
  accumulatedChopDebt: number;
  mustIncludeThreeSpades: boolean;
  roundNumber: number;
  lastWinnerIndex: number | null;
  chopNetByPlayer: Record<string, number>;
  congRecordsByPlayer?: Record<string, { congPenalty: number; thoiTotal: number; thoiItems: ThoiItem[] }>;
  roundSummary: RoundSummary | null;
  refundQueue: RefundNotice[];
  soundEnabled: boolean;
  isFreshSession?: boolean;
}
