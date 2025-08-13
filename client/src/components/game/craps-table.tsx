import { GameSession, GameBet, DiceRoll, BetType } from "@shared/schema";
import { BettingAreas } from "./betting-areas";
import { Dice } from "./dice";

interface CrapsTableProps {
  session: GameSession | null;
  activeBets: GameBet[];
  recentRolls: DiceRoll[];
  isRolling: boolean;
  isPlacingBet: boolean;
  onPlaceBet: (betType: BetType) => void;
  onRollDice: () => void;
}

export function CrapsTable({ 
  session, 
  activeBets, 
  recentRolls, 
  isRolling, 
  isPlacingBet,
  onPlaceBet, 
  onRollDice 
}: CrapsTableProps) {
  const lastRoll = recentRolls[0];
  const canRoll = !!session && session.isActive;

  return (
    <div className="flex-1 p-6" data-testid="craps-table">
      <div className="bg-felt-green rounded-lg border-4 border-casino-gold/50 shadow-2xl overflow-hidden felt-texture">
        
        {/* Game Status Bar */}
        <div className="bg-black/80 p-4 flex justify-between items-center" data-testid="game-status">
          <div className="flex items-center space-x-6">
            <div className="text-casino-gold font-semibold" data-testid="shooter-info">
              SHOOTER: <span className="text-white">Player 1</span>
            </div>
            <div className="text-casino-gold font-semibold" data-testid="game-state">
              GAME STATE: <span className="text-white">
                {session?.gameState === 'comeout' ? 'Come Out Roll' : 'Point Phase'}
              </span>
            </div>
            {session?.point && (
              <div className="text-casino-gold font-semibold" data-testid="point-display">
                POINT: <span className="text-white font-orbitron text-xl">{session.point}</span>
              </div>
            )}
          </div>
          
          {/* Dice Area */}
          <Dice
            die1={lastRoll?.die1 || 6}
            die2={lastRoll?.die2 || 5}
            isRolling={isRolling}
            onRoll={onRollDice}
            canRoll={canRoll}
          />
        </div>

        {/* Main Table Layout */}
        <div className="relative h-[600px] bg-felt-green p-6" data-testid="table-layout">
          <BettingAreas
            onPlaceBet={onPlaceBet}
            activeBets={activeBets}
            point={session?.point || null}
            isPlacingBet={isPlacingBet}
            isDisabled={!session || parseFloat(session.bankroll) <= 0}
          />
        </div>
      </div>
    </div>
  );
}
