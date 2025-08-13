import { GameBet, BetType, GameState, ChipValue } from "@shared/schema";

export interface BetOutcome {
  id: string;
  betType: BetType;
  amount: string;
  payout: number;
}

export interface GameOutcome {
  winningBets: BetOutcome[];
  losingBets: BetOutcome[];
  newGameState: GameState;
  newPoint: number | null;
}

export const BET_PAYOUTS: Record<BetType, number> = {
  'pass-line': 1,
  'dont-pass': 1,
  'come': 1,
  'dont-come': 1,
  'field': 1, // Variable based on number
  'place-4': 9/5,
  'place-5': 7/5,
  'place-6': 7/6,
  'place-8': 7/6,
  'place-9': 7/5,
  'place-10': 9/5,
  'any-seven': 4,
  'any-craps': 7,
  'hard-4': 7,
  'hard-6': 9,
  'hard-8': 9,
  'hard-10': 7,
};

export const CHIP_VALUES: ChipValue[] = [1, 5, 25, 100, 500];

export const CHIP_COLORS = {
  1: { bg: 'bg-white', border: 'border-gray-300', text: 'text-black' },
  5: { bg: 'bg-red-600', border: 'border-red-800', text: 'text-white' },
  25: { bg: 'bg-green-600', border: 'border-green-800', text: 'text-white' },
  100: { bg: 'bg-black', border: 'border-gray-700', text: 'text-white' },
  500: { bg: 'bg-purple-600', border: 'border-purple-800', text: 'text-white' },
};

export function calculateBetOutcomes(
  activeBets: GameBet[],
  total: number,
  gameState: GameState,
  point: number | undefined,
  die1: number,
  die2: number
): GameOutcome {
  const winningBets: BetOutcome[] = [];
  const losingBets: BetOutcome[] = [];
  let newGameState = gameState;
  let newPoint = point || null;

  const isHardWay = die1 === die2;
  const isComingOut = gameState === 'comeout';

  for (const bet of activeBets) {
    const betAmount = parseFloat(bet.amount);
    let isWinner = false;
    let payout = 0;

    switch (bet.betType) {
      case 'pass-line':
        if (isComingOut) {
          if (total === 7 || total === 11) {
            isWinner = true;
            payout = betAmount * BET_PAYOUTS['pass-line'];
          } else if (total === 2 || total === 3 || total === 12) {
            // Loser
          } else {
            // Point is established - bet stays active
            continue;
          }
        } else {
          if (total === point) {
            isWinner = true;
            payout = betAmount * BET_PAYOUTS['pass-line'];
          } else if (total === 7) {
            // Loser
          } else {
            // Bet stays active
            continue;
          }
        }
        break;

      case 'dont-pass':
        if (isComingOut) {
          if (total === 2 || total === 3) {
            isWinner = true;
            payout = betAmount * BET_PAYOUTS['dont-pass'];
          } else if (total === 7 || total === 11) {
            // Loser
          } else if (total === 12) {
            // Push - bet stays active
            continue;
          } else {
            // Point is established - bet stays active
            continue;
          }
        } else {
          if (total === 7) {
            isWinner = true;
            payout = betAmount * BET_PAYOUTS['dont-pass'];
          } else if (total === point) {
            // Loser
          } else {
            // Bet stays active
            continue;
          }
        }
        break;

      case 'field':
        if ([2, 3, 4, 9, 10, 11, 12].includes(total)) {
          isWinner = true;
          if (total === 2 || total === 12) {
            payout = betAmount * 2; // Double pay for 2 and 12
          } else {
            payout = betAmount * BET_PAYOUTS['field'];
          }
        }
        break;

      case 'place-4':
        if (total === 4) {
          isWinner = true;
          payout = betAmount * BET_PAYOUTS['place-4'];
        } else if (total === 7) {
          // Loser
        } else {
          continue;
        }
        break;

      case 'place-5':
        if (total === 5) {
          isWinner = true;
          payout = betAmount * BET_PAYOUTS['place-5'];
        } else if (total === 7) {
          // Loser
        } else {
          continue;
        }
        break;

      case 'place-6':
        if (total === 6) {
          isWinner = true;
          payout = betAmount * BET_PAYOUTS['place-6'];
        } else if (total === 7) {
          // Loser
        } else {
          continue;
        }
        break;

      case 'place-8':
        if (total === 8) {
          isWinner = true;
          payout = betAmount * BET_PAYOUTS['place-8'];
        } else if (total === 7) {
          // Loser
        } else {
          continue;
        }
        break;

      case 'place-9':
        if (total === 9) {
          isWinner = true;
          payout = betAmount * BET_PAYOUTS['place-9'];
        } else if (total === 7) {
          // Loser
        } else {
          continue;
        }
        break;

      case 'place-10':
        if (total === 10) {
          isWinner = true;
          payout = betAmount * BET_PAYOUTS['place-10'];
        } else if (total === 7) {
          // Loser
        } else {
          continue;
        }
        break;

      case 'any-seven':
        if (total === 7) {
          isWinner = true;
          payout = betAmount * BET_PAYOUTS['any-seven'];
        }
        break;

      case 'any-craps':
        if (total === 2 || total === 3 || total === 12) {
          isWinner = true;
          payout = betAmount * BET_PAYOUTS['any-craps'];
        }
        break;

      case 'hard-4':
        if (total === 4) {
          if (isHardWay) {
            isWinner = true;
            payout = betAmount * BET_PAYOUTS['hard-4'];
          } else {
            // Soft 4 - bet loses
          }
        } else if (total === 7) {
          // 7 out - bet loses
        } else {
          continue;
        }
        break;

      case 'hard-6':
        if (total === 6) {
          if (isHardWay) {
            isWinner = true;
            payout = betAmount * BET_PAYOUTS['hard-6'];
          } else {
            // Soft 6 - bet loses
          }
        } else if (total === 7) {
          // 7 out - bet loses
        } else {
          continue;
        }
        break;

      case 'hard-8':
        if (total === 8) {
          if (isHardWay) {
            isWinner = true;
            payout = betAmount * BET_PAYOUTS['hard-8'];
          } else {
            // Soft 8 - bet loses
          }
        } else if (total === 7) {
          // 7 out - bet loses
        } else {
          continue;
        }
        break;

      case 'hard-10':
        if (total === 10) {
          if (isHardWay) {
            isWinner = true;
            payout = betAmount * BET_PAYOUTS['hard-10'];
          } else {
            // Soft 10 - bet loses
          }
        } else if (total === 7) {
          // 7 out - bet loses
        } else {
          continue;
        }
        break;

      default:
        continue;
    }

    if (isWinner) {
      winningBets.push({
        id: bet.id,
        betType: bet.betType,
        amount: bet.amount,
        payout,
      });
    } else {
      losingBets.push({
        id: bet.id,
        betType: bet.betType,
        amount: bet.amount,
        payout: 0,
      });
    }
  }

  // Determine new game state
  if (isComingOut) {
    if (total === 7 || total === 11 || total === 2 || total === 3 || total === 12) {
      // Game stays in come out
      newGameState = 'comeout';
      newPoint = null;
    } else {
      // Point is established
      newGameState = 'point';
      newPoint = total;
    }
  } else {
    if (total === 7 || total === point) {
      // 7 out or point made - back to come out
      newGameState = 'comeout';
      newPoint = null;
    }
    // Otherwise stay in point phase
  }

  return {
    winningBets,
    losingBets,
    newGameState,
    newPoint,
  };
}

export function validateBetAmount(betType: BetType, amount: number): boolean {
  if (amount <= 0) return false;
  
  // Special validations for specific bet types
  switch (betType) {
    case 'place-6':
    case 'place-8':
      return amount % 6 === 0; // Must be divisible by 6 for proper payout
    default:
      return true;
  }
}

export function adjustBetAmount(betType: BetType, amount: number): number {
  switch (betType) {
    case 'place-6':
    case 'place-8':
      // Round up to nearest multiple of 6
      return Math.ceil(amount / 6) * 6;
    default:
      return amount;
  }
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

export function getOptimalChipCombination(amount: number): Record<ChipValue, number> {
  const result: Record<ChipValue, number> = { 1: 0, 5: 0, 25: 0, 100: 0, 500: 0 };
  let remaining = amount;

  // Work from highest denomination down
  const sortedChips = [...CHIP_VALUES].sort((a, b) => b - a);
  
  for (const chipValue of sortedChips) {
    if (remaining >= chipValue) {
      const count = Math.floor(remaining / chipValue);
      result[chipValue] = count;
      remaining -= count * chipValue;
    }
  }

  return result;
}
