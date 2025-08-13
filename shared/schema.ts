import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const gameSession = pgTable("game_session", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  playerId: varchar("player_id").notNull(),
  bankroll: decimal("bankroll", { precision: 10, scale: 2 }).notNull(),
  initialBankroll: decimal("initial_bankroll", { precision: 10, scale: 2 }).notNull(),
  gameState: varchar("game_state").notNull(), // 'comeout' | 'point'
  point: integer("point"),
  totalRolls: integer("total_rolls").default(0),
  sessionStartTime: timestamp("session_start_time").defaultNow(),
  sessionEndTime: timestamp("session_end_time"),
  isActive: boolean("is_active").default(true),
});

export const gameBet = pgTable("game_bet", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").references(() => gameSession.id).notNull(),
  betType: varchar("bet_type").notNull(), // 'pass-line', 'dont-pass', 'come', 'field', etc.
  betNumber: integer("bet_number"), // for place bets, come bets on specific numbers
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const diceRoll = pgTable("dice_roll", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").references(() => gameSession.id).notNull(),
  die1: integer("die1").notNull(),
  die2: integer("die2").notNull(),
  total: integer("total").notNull(),
  rollType: varchar("roll_type").notNull(), // 'comeout' | 'point'
  pointAtRoll: integer("point_at_roll"),
  winningBets: jsonb("winning_bets"),
  losingBets: jsonb("losing_bets"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertGameSessionSchema = createInsertSchema(gameSession).omit({
  id: true,
  sessionStartTime: true,
});

export const insertGameBetSchema = createInsertSchema(gameBet).omit({
  id: true,
  createdAt: true,
});

export const insertDiceRollSchema = createInsertSchema(diceRoll).omit({
  id: true,
  createdAt: true,
});

export type GameSession = typeof gameSession.$inferSelect;
export type InsertGameSession = z.infer<typeof insertGameSessionSchema>;
export type GameBet = typeof gameBet.$inferSelect;
export type InsertGameBet = z.infer<typeof insertGameBetSchema>;
export type DiceRoll = typeof diceRoll.$inferSelect;
export type InsertDiceRoll = z.infer<typeof insertDiceRollSchema>;

// Game state types
export type BetType = 
  | 'pass-line'
  | 'dont-pass'
  | 'come'
  | 'dont-come'
  | 'field'
  | 'place-4'
  | 'place-5'
  | 'place-6'
  | 'place-8'
  | 'place-9'
  | 'place-10'
  | 'any-seven'
  | 'any-craps'
  | 'hard-4'
  | 'hard-6'
  | 'hard-8'
  | 'hard-10'
  | 'hop-bets';

export type GameState = 'comeout' | 'point';

export type ChipValue = 1 | 5 | 25 | 100 | 500;
