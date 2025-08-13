import { cn } from "@/lib/utils";
import { DiceFace } from "./dice-face";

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
        <DiceFace 
          value={die1} 
          isRolling={isRolling}
          className="cursor-pointer transition-transform hover:scale-110"
        />
        <DiceFace 
          value={die2} 
          isRolling={isRolling}
          className="cursor-pointer transition-transform hover:scale-110"
        />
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
