import { CHIP_VALUES, CHIP_COLORS, ChipValue } from "@/lib/craps-rules";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ChipTrayProps {
  selectedChip: ChipValue;
  onChipSelect: (chipValue: ChipValue) => void;
  onClearBets: () => void;
  isClearingBets: boolean;
}

const CHIP_LABELS = {
  1: 'WHITE',
  5: 'RED', 
  25: 'GREEN',
  100: 'BLACK',
  500: 'PURPLE',
};

export function ChipTray({ selectedChip, onChipSelect, onClearBets, isClearingBets }: ChipTrayProps) {
  return (
    <div className="w-48 bg-black/60 border-r border-casino-gold/30 p-4" data-testid="chip-tray">
      <h3 className="text-casino-gold font-semibold mb-4 text-center" data-testid="chip-tray-title">CHIP TRAY</h3>
      
      <div className="space-y-3">
        {CHIP_VALUES.map((chipValue) => {
          const colors = CHIP_COLORS[chipValue];
          const isSelected = selectedChip === chipValue;
          
          return (
            <div 
              key={chipValue}
              className={cn(
                "chip-stack relative cursor-pointer hover:scale-105 transition-transform",
                isSelected && "ring-2 ring-casino-gold"
              )}
              onClick={() => onChipSelect(chipValue)}
              data-testid={`chip-${chipValue}`}
            >
              <div className={cn(
                "w-12 h-12 rounded-full border-4 shadow-lg mx-auto flex items-center justify-center",
                colors.bg,
                colors.border
              )}>
                <span className={cn("font-bold text-xs", colors.text)}>
                  ${chipValue}
                </span>
              </div>
              <div className="text-center text-white text-xs mt-1" data-testid={`chip-label-${chipValue}`}>
                {CHIP_LABELS[chipValue]}
              </div>
            </div>
          );
        })}
      </div>
      
      <div className="mt-6 pt-4 border-t border-gray-600">
        <Button 
          onClick={onClearBets}
          disabled={isClearingBets}
          className="w-full bg-casino-red hover:bg-red-700 text-white py-2 text-sm transition-colors"
          data-testid="button-clear-bets"
        >
          {isClearingBets ? 'Clearing...' : 'Clear All Bets'}
        </Button>
      </div>
      
      {/* Selected Chip Display */}
      <div className="mt-4 text-center" data-testid="selected-chip-display">
        <div className="text-casino-gold text-xs">SELECTED</div>
        <div className={cn(
          "w-8 h-8 rounded-full border-2 mx-auto mt-1 flex items-center justify-center",
          CHIP_COLORS[selectedChip].bg,
          CHIP_COLORS[selectedChip].border
        )}>
          <span className={cn("font-bold text-xs", CHIP_COLORS[selectedChip].text)}>
            ${selectedChip}
          </span>
        </div>
      </div>
    </div>
  );
}
