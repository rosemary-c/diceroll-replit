import { 
  type GameSession, 
  type InsertGameSession,
  type GameBet,
  type InsertGameBet,
  type DiceRoll,
  type InsertDiceRoll
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Game Session methods
  createGameSession(session: InsertGameSession): Promise<GameSession>;
  getGameSession(id: string): Promise<GameSession | undefined>;
  updateGameSession(id: string, updates: Partial<GameSession>): Promise<GameSession | undefined>;
  getActiveGameSession(playerId: string): Promise<GameSession | undefined>;
  
  // Game Bet methods
  createGameBet(bet: InsertGameBet): Promise<GameBet>;
  getActiveBetsForSession(sessionId: string): Promise<GameBet[]>;
  updateGameBet(id: string, updates: Partial<GameBet>): Promise<GameBet | undefined>;
  clearBetsForSession(sessionId: string): Promise<void>;
  
  // Dice Roll methods
  createDiceRoll(roll: InsertDiceRoll): Promise<DiceRoll>;
  getRollsForSession(sessionId: string, limit?: number): Promise<DiceRoll[]>;
  getLastRoll(sessionId: string): Promise<DiceRoll | undefined>;
}

export class MemStorage implements IStorage {
  private gameSessions: Map<string, GameSession>;
  private gameBets: Map<string, GameBet>;
  private diceRolls: Map<string, DiceRoll>;

  constructor() {
    this.gameSessions = new Map();
    this.gameBets = new Map();
    this.diceRolls = new Map();
  }

  async createGameSession(insertSession: InsertGameSession): Promise<GameSession> {
    const id = randomUUID();
    const session: GameSession = {
      ...insertSession,
      id,
      sessionStartTime: new Date(),
      sessionEndTime: null,
    };
    this.gameSessions.set(id, session);
    return session;
  }

  async getGameSession(id: string): Promise<GameSession | undefined> {
    return this.gameSessions.get(id);
  }

  async updateGameSession(id: string, updates: Partial<GameSession>): Promise<GameSession | undefined> {
    const session = this.gameSessions.get(id);
    if (!session) return undefined;
    
    const updatedSession = { ...session, ...updates };
    this.gameSessions.set(id, updatedSession);
    return updatedSession;
  }

  async getActiveGameSession(playerId: string): Promise<GameSession | undefined> {
    return Array.from(this.gameSessions.values()).find(
      session => session.playerId === playerId && session.isActive
    );
  }

  async createGameBet(insertBet: InsertGameBet): Promise<GameBet> {
    const id = randomUUID();
    const bet: GameBet = {
      ...insertBet,
      id,
      createdAt: new Date(),
    };
    this.gameBets.set(id, bet);
    return bet;
  }

  async getActiveBetsForSession(sessionId: string): Promise<GameBet[]> {
    return Array.from(this.gameBets.values()).filter(
      bet => bet.sessionId === sessionId && bet.isActive
    );
  }

  async updateGameBet(id: string, updates: Partial<GameBet>): Promise<GameBet | undefined> {
    const bet = this.gameBets.get(id);
    if (!bet) return undefined;
    
    const updatedBet = { ...bet, ...updates };
    this.gameBets.set(id, updatedBet);
    return updatedBet;
  }

  async clearBetsForSession(sessionId: string): Promise<void> {
    for (const [id, bet] of this.gameBets.entries()) {
      if (bet.sessionId === sessionId) {
        this.gameBets.set(id, { ...bet, isActive: false });
      }
    }
  }

  async createDiceRoll(insertRoll: InsertDiceRoll): Promise<DiceRoll> {
    const id = randomUUID();
    const roll: DiceRoll = {
      ...insertRoll,
      id,
      createdAt: new Date(),
    };
    this.diceRolls.set(id, roll);
    return roll;
  }

  async getRollsForSession(sessionId: string, limit = 10): Promise<DiceRoll[]> {
    const rolls = Array.from(this.diceRolls.values())
      .filter(roll => roll.sessionId === sessionId)
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime())
      .slice(0, limit);
    return rolls;
  }

  async getLastRoll(sessionId: string): Promise<DiceRoll | undefined> {
    const rolls = await this.getRollsForSession(sessionId, 1);
    return rolls[0];
  }
}

export const storage = new MemStorage();
