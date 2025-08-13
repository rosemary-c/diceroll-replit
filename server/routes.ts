import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertGameSessionSchema, insertGameBetSchema, insertDiceRollSchema } from "@shared/schema";
import { z } from "zod";
// Import craps rules functions - we'll implement them locally for server use
import { BetType, GameState, GameBet } from "@shared/schema";

const rollDiceSchema = z.object({
  sessionId: z.string(),
});

const placeBetSchema = insertGameBetSchema.extend({
  chipValue: z.number(),
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Create new game session
  app.post("/api/game/session", async (req, res) => {
    try {
      const sessionData = insertGameSessionSchema.parse(req.body);
      const session = await storage.createGameSession(sessionData);
      res.json(session);
    } catch (error) {
      res.status(400).json({ message: "Invalid session data", error });
    }
  });

  // Get game session
  app.get("/api/game/session/:id", async (req, res) => {
    try {
      const session = await storage.getGameSession(req.params.id);
      if (!session) {
        return res.status(404).json({ message: "Session not found" });
      }
      res.json(session);
    } catch (error) {
      res.status(500).json({ message: "Failed to get session", error });
    }
  });

  // Get active session for player
  app.get("/api/game/session/player/:playerId", async (req, res) => {
    try {
      const session = await storage.getActiveGameSession(req.params.playerId);
      if (!session) {
        return res.status(404).json({ message: "No active session found" });
      }
      res.json(session);
    } catch (error) {
      res.status(500).json({ message: "Failed to get session", error });
    }
  });

  // Update game session
  app.patch("/api/game/session/:id", async (req, res) => {
    try {
      const updates = req.body;
      const session = await storage.updateGameSession(req.params.id, updates);
      if (!session) {
        return res.status(404).json({ message: "Session not found" });
      }
      res.json(session);
    } catch (error) {
      res.status(500).json({ message: "Failed to update session", error });
    }
  });

  // Place bet
  app.post("/api/game/bet", async (req, res) => {
    try {
      const betData = placeBetSchema.parse(req.body);
      
      // Validate and adjust bet amount if needed
      const adjustedAmount = adjustBetAmount(betData.betType, betData.amount);
      if (!validateBetAmount(betData.betType, adjustedAmount)) {
        return res.status(400).json({ 
          message: "Invalid bet amount for this bet type",
          adjustedAmount 
        });
      }

      const bet = await storage.createGameBet({
        ...betData,
        amount: adjustedAmount.toString(),
      });
      
      res.json({ bet, adjustedAmount });
    } catch (error) {
      res.status(400).json({ message: "Invalid bet data", error });
    }
  });

  // Get active bets for session
  app.get("/api/game/bets/:sessionId", async (req, res) => {
    try {
      const bets = await storage.getActiveBetsForSession(req.params.sessionId);
      res.json(bets);
    } catch (error) {
      res.status(500).json({ message: "Failed to get bets", error });
    }
  });

  // Clear all bets for session
  app.delete("/api/game/bets/:sessionId", async (req, res) => {
    try {
      await storage.clearBetsForSession(req.params.sessionId);
      res.json({ message: "Bets cleared" });
    } catch (error) {
      res.status(500).json({ message: "Failed to clear bets", error });
    }
  });

  // Roll dice
  app.post("/api/game/roll", async (req, res) => {
    try {
      const { sessionId } = rollDiceSchema.parse(req.body);
      
      // Get current session
      const session = await storage.getGameSession(sessionId);
      if (!session) {
        return res.status(404).json({ message: "Session not found" });
      }

      // Generate dice roll
      const die1 = Math.floor(Math.random() * 6) + 1;
      const die2 = Math.floor(Math.random() * 6) + 1;
      const total = die1 + die2;

      // Get active bets
      const activeBets = await storage.getActiveBetsForSession(sessionId);

      // Calculate bet outcomes
      const { winningBets, losingBets, newGameState, newPoint } = calculateBetOutcomes(
        activeBets,
        total,
        session.gameState as any,
        session.point || undefined,
        die1,
        die2
      );

      // Create dice roll record
      const roll = await storage.createDiceRoll({
        sessionId,
        die1,
        die2,
        total,
        rollType: session.gameState,
        pointAtRoll: session.point,
        winningBets: winningBets as any,
        losingBets: losingBets as any,
      });

      // Update session state and bankroll
      let bankrollChange = 0;
      
      // Process winning bets
      for (const winningBet of winningBets) {
        bankrollChange += winningBet.payout;
        await storage.updateGameBet(winningBet.id, { isActive: false });
      }

      // Process losing bets
      for (const losingBet of losingBets) {
        bankrollChange -= parseFloat(losingBet.amount);
        await storage.updateGameBet(losingBet.id, { isActive: false });
      }

      // Update session
      const updatedSession = await storage.updateGameSession(sessionId, {
        gameState: newGameState,
        point: newPoint,
        bankroll: (parseFloat(session.bankroll) + bankrollChange).toString(),
        totalRolls: (session.totalRolls || 0) + 1,
        isActive: parseFloat(session.bankroll) + bankrollChange > 0,
      });

      res.json({
        roll,
        session: updatedSession,
        winningBets,
        losingBets,
        bankrollChange,
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to roll dice", error });
    }
  });

  // Get roll history for session
  app.get("/api/game/rolls/:sessionId", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const rolls = await storage.getRollsForSession(req.params.sessionId, limit);
      res.json(rolls);
    } catch (error) {
      res.status(500).json({ message: "Failed to get rolls", error });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Craps rules implementation on server side
interface BetOutcome {
  id: string;
  betType: BetType;
  amount: string;
  payout: number;
}

interface GameOutcome {
  winningBets: BetOutcome[];
  losingBets: BetOutcome[];
  newGameState: GameState;
  newPoint: number | null;
}

const BET_PAYOUTS: Record<BetType, number> = {
  'pass-line': 1,
  'dont-pass': 1,
  'come': 1,
  'dont-come': 1,
  'field': 1,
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

function calculateBetOutcomes(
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

      case 'come':
      case 'dont-come':
        // Come and don't come bets would need more complex handling based on come points
        // For now, treat similarly to pass/don't pass
        if (bet.betType === 'come') {
          if (total === 7 || total === 11) {
            isWinner = true;
            payout = betAmount * BET_PAYOUTS['come'];
          } else if (total === 2 || total === 3 || total === 12) {
            // Loser
          } else {
            continue; // Establish come point
          }
        } else { // dont-come
          if (total === 2 || total === 3) {
            isWinner = true;
            payout = betAmount * BET_PAYOUTS['dont-come'];
          } else if (total === 7 || total === 11) {
            // Loser
          } else if (total === 12) {
            continue; // Push
          } else {
            continue; // Establish come point
          }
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

function validateBetAmount(betType: BetType, amount: number): boolean {
  return amount > 0;
}

function adjustBetAmount(betType: BetType, amount: number): number {
  // Smart bet adjustments for place bets
  if ((betType === 'place-6' || betType === 'place-8') && amount % 6 !== 0) {
    return Math.ceil(amount / 6) * 6;
  }
  if ((betType === 'place-5' || betType === 'place-9') && amount % 5 !== 0) {
    return Math.ceil(amount / 5) * 5;
  }
  return amount;
}
