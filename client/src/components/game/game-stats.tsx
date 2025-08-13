import { GameSession, DiceRoll } from "@shared/schema";
import { formatCurrency } from "@/lib/craps-rules";
import { Button } from "@/components/ui/button";

interface GameStatsProps {
  session: GameSession | null;
  recentRolls: DiceRoll[];
  totalBetsAmount: number;
  onNewGame: () => void;
}

export function GameStats({ session, recentRolls, totalBetsAmount, onNewGame }: GameStatsProps) {
  const lastRoll = recentRolls[0];
  const sessionPL = session 
    ? parseFloat(session.bankroll) - parseFloat(session.initialBankroll)
    : 0;

  const getSessionTime = () => {
    if (!session?.sessionStartTime) return '00:00';
    
    const start = new Date(session.sessionStartTime);
    const now = new Date();
    const diff = Math.floor((now.getTime() - start.getTime()) / 1000);
    
    const minutes = Math.floor(diff / 60);
    const seconds = diff % 60;
    
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const formatTime = (date: Date | string | null) => {
    if (!date) return '--:--';
    return new Date(date).toLocaleTimeString('en-US', { 
      hour12: false, 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className="w-64 bg-black/60 border-l border-casino-gold/30 p-4" data-testid="game-stats">
      <h3 className="text-casino-gold font-semibold mb-4 text-center" data-testid="stats-title">
        GAME STATS
      </h3>
      
      {/* Total Bets */}
      <div className="bg-casino-green/20 border border-casino-gold/50 rounded-lg p-3 mb-4" data-testid="total-bets">
        <div className="text-casino-gold text-sm">Total Bets</div>
        <div className="text-white font-orbitron text-lg" data-testid="total-bets-amount">
          {formatCurrency(totalBetsAmount)}
        </div>
      </div>
      
      {/* Last Roll */}
      <div className="bg-gray-800 rounded-lg p-3 mb-4" data-testid="last-roll">
        <div className="text-casino-gold text-sm mb-2">Last Roll</div>
        <div className="flex items-center justify-between">
          <div className="text-white font-orbitron text-xl" data-testid="last-roll-total">
            {lastRoll ? lastRoll.total : '-'}
          </div>
          <div className="text-gray-400 text-sm" data-testid="last-roll-time">
            {formatTime(lastRoll?.createdAt)}
          </div>
        </div>
      </div>
      
      {/* Roll History */}
      <div className="mb-4" data-testid="roll-history">
        <div className="text-casino-gold text-sm mb-2">Recent Rolls</div>
        <div className="space-y-1 max-h-32 overflow-y-auto">
          {recentRolls.slice(0, 5).map((roll) => (
            <div key={roll.id} className="flex justify-between text-sm" data-testid={`roll-${roll.id}`}>
              <span className="text-white">{roll.total}</span>
              <span className="text-gray-400">{formatTime(roll.createdAt)}</span>
            </div>
          ))}
          {recentRolls.length === 0 && (
            <div className="text-gray-500 text-sm text-center" data-testid="no-rolls">
              No rolls yet
            </div>
          )}
        </div>
      </div>
      
      {/* Session Stats */}
      <div className="border-t border-gray-600 pt-4" data-testid="session-stats">
        <div className="text-casino-gold text-sm mb-2">Session</div>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-400">Rolls:</span>
            <span className="text-white" data-testid="session-rolls">
              {session?.totalRolls || 0}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Win/Loss:</span>
            <span 
              className={sessionPL >= 0 ? "text-green-400" : "text-red-400"}
              data-testid="session-pl"
            >
              {sessionPL >= 0 ? '+' : ''}{formatCurrency(sessionPL)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Time:</span>
            <span className="text-white" data-testid="session-time">
              {getSessionTime()}
            </span>
          </div>
        </div>
      </div>
      
      {/* Quick Actions */}
      <div className="mt-6 space-y-2">
        <Button 
          onClick={onNewGame}
          variant="secondary"
          className="w-full bg-gray-700 hover:bg-gray-600 text-white py-2 text-sm transition-colors"
          data-testid="button-new-game"
        >
          New Game
        </Button>
      </div>
    </div>
  );
}
