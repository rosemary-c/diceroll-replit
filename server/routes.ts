import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertGameSessionSchema, insertGameBetSchema, insertDiceRollSchema } from "@shared/schema";
import { z } from "zod";
import { calculateBetOutcomes, validateBetAmount, adjustBetAmount } from "../client/src/lib/craps-rules";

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

// Helper function to import craps rules (will be available after frontend files are created)
function calculateBetOutcomes(activeBets: any[], total: number, gameState: any, point: any, die1: number, die2: number) {
  // This will be implemented in the frontend craps-rules file and imported here
  // For now, return basic structure
  return {
    winningBets: [],
    losingBets: [],
    newGameState: gameState,
    newPoint: point,
  };
}

function validateBetAmount(betType: string, amount: number): boolean {
  return amount > 0;
}

function adjustBetAmount(betType: string, amount: number): number {
  // Smart bet adjustments for place bets
  if ((betType === 'place-6' || betType === 'place-8') && amount % 6 !== 0) {
    return Math.ceil(amount / 6) * 6;
  }
  return amount;
}
