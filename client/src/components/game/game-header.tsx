import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/craps-rules";
import { GameSession } from "@shared/schema";
import { cn } from "@/lib/utils";

interface GameHeaderProps {
  session: GameSession | null;
  onSetBankroll: () => void;
  onShowHelp: () => void;
}

export function GameHeader({ session, onSetBankroll, onShowHelp }: GameHeaderProps) {
  return (
    <header className="bg-black/80 backdrop-blur-sm border-b border-casino-gold/30 p-4" data-testid="game-header">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <div className="flex items-center space-x-6">
          <h1 className="text-3xl font-orbitron font-bold text-casino-gold" data-testid="game-title">
            <i className="fas fa-dice mr-3"></i>
            LAS VEGAS CRAPS
          </h1>
          <div className="text-white/70 text-sm" data-testid="game-subtitle">
            No Minimums • Authentic Vegas Rules
          </div>
        </div>
        
        <div className="flex items-center space-x-6">
          {/* Bankroll Display */}
          <div className="bg-casino-green/20 border border-casino-gold/50 rounded-lg px-6 py-3" data-testid="bankroll-display">
            <div className="text-casino-gold text-sm font-medium">BANKROLL</div>
            <div className="text-white font-orbitron text-2xl font-bold" data-testid="bankroll-amount">
              {session ? formatCurrency(parseFloat(session.bankroll)) : '$0.00'}
            </div>
          </div>
          
          {/* Set Bankroll Button */}
          <Button 
            onClick={onSetBankroll}
            className={cn(
              "bg-casino-gold hover:bg-yellow-500 text-black font-semibold transition-all duration-300",
              (!session || parseFloat(session.bankroll) <= 0) && "animate-pulse ring-4 ring-casino-gold/50 scale-110"
            )}
            data-testid="button-set-bankroll"
          >
            {(!session || parseFloat(session.bankroll) <= 0) ? '🎲 Set Bankroll to Play' : 'Set Bankroll'}
          </Button>
          
          {/* Help Button */}
          <Button 
            onClick={onShowHelp}
            variant="secondary"
            className="bg-gray-700 hover:bg-gray-600 text-white transition-colors"
            data-testid="button-help"
          >
            <i className="fas fa-question-circle mr-2"></i>Rules
          </Button>
        </div>
      </div>
    </header>
  );
}
