import { cn } from "@/lib/utils";

interface DiceProps {
  die1: number;
  die2: number;
  isRolling: boolean;
  onRoll: () => void;
  canRoll: boolean;
}

export function Dice({ die1, die2, isRolling, onRoll, canRoll }: DiceProps) {
  return (
    <div className="flex items-center space-x-4" data-testid="dice-container">
      <div className="flex space-x-2">
        <div 
          className={cn(
            "dice w-12 h-12 bg-white rounded-lg border-2 border-gray-300 flex items-center justify-center shadow-lg cursor-pointer transition-transform",
            isRolling ? "dice-rolling" : "hover:scale-110"
          )}
          data-testid="die-1"
        >
          <span className="text-black font-bold text-lg" data-testid="die-1-value">
            {die1}
          </span>
        </div>
        <div 
          className={cn(
            "dice w-12 h-12 bg-white rounded-lg border-2 border-gray-300 flex items-center justify-center shadow-lg cursor-pointer transition-transform",
            isRolling ? "dice-rolling" : "hover:scale-110"
          )}
          data-testid="die-2"
        >
          <span className="text-black font-bold text-lg" data-testid="die-2-value">
            {die2}
          </span>
        </div>
      </div>
      
      <button 
        onClick={onRoll}
        disabled={!canRoll || isRolling}
        className={cn(
          "bg-casino-red hover:bg-red-700 text-white font-bold px-6 py-3 rounded-lg transition-colors shadow-lg",
          (!canRoll || isRolling) && "opacity-50 cursor-not-allowed"
        )}
        data-testid="button-roll-dice"
      >
        <i className="fas fa-dice mr-2"></i>
        {isRolling ? 'ROLLING...' : 'ROLL DICE'}
      </button>
    </div>
  );
}
