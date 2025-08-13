import { BetType } from "@shared/schema";
import { cn } from "@/lib/utils";
import { GameBet } from "@shared/schema";
import { CHIP_COLORS } from "@/lib/craps-rules";

interface BettingAreasProps {
  onPlaceBet: (betType: BetType) => void;
  activeBets: GameBet[];
  point: number | null;
  isPlacingBet: boolean;
  isDisabled?: boolean;
}

interface BetArea {
  type: BetType;
  label: string;
  className: string;
  payout?: string;
  testId: string;
}

function BetChips({ bets }: { bets: GameBet[] }) {
  if (bets.length === 0) return null;
  
  // Group bets by amount to stack chips
  const groupedBets = bets.reduce((acc, bet) => {
    const amount = parseFloat(bet.amount);
    if (!acc[amount]) acc[amount] = 0;
    acc[amount]++;
    return acc;
  }, {} as Record<number, number>);

  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
      <div className="flex space-x-1">
        {Object.entries(groupedBets).map(([amount, count]) => {
          // Determine chip color based on amount
          let chipValue = 1;
          if (parseFloat(amount) >= 500) chipValue = 500;
          else if (parseFloat(amount) >= 100) chipValue = 100;
          else if (parseFloat(amount) >= 25) chipValue = 25;
          else if (parseFloat(amount) >= 5) chipValue = 5;
          
          const colors = CHIP_COLORS[chipValue as keyof typeof CHIP_COLORS];
          
          return (
            <div key={amount} className="relative">
              {Array.from({ length: Math.min(count, 3) }).map((_, index) => (
                <div
                  key={index}
                  className={cn(
                    "w-6 h-6 rounded-full border-2 shadow-sm flex items-center justify-center text-xs font-bold absolute chip-bounce",
                    colors.bg,
                    colors.border,
                    colors.text
                  )}
                  style={{ 
                    top: `-${index * 2}px`,
                    zIndex: 10 + index,
                  }}
                >
                  ${amount}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function BettingAreas({ onPlaceBet, activeBets, point, isPlacingBet, isDisabled = false }: BettingAreasProps) {
  const getBetsForArea = (betType: BetType) => 
    activeBets.filter(bet => bet.betType === betType);

  return (
    <div className="relative h-full">
      {/* Layout matching the attached image */}
      
      {/* Pass Line - Bottom */}
      <div 
        className={cn(
          "absolute bottom-4 left-8 right-8 h-16 border-2 border-casino-gold bg-navy-900/80 cursor-pointer betting-area-hover transition-colors flex items-center justify-center",
          (isPlacingBet || isDisabled) && "pointer-events-none opacity-50"
        )}
        onClick={() => !isDisabled && onPlaceBet('pass-line')}
        data-testid="bet-area-pass-line"
      >
        <div className="flex justify-between w-full px-8">
          <span className="text-white font-bold text-lg">Pass Line</span>
          <span className="text-white font-bold text-lg">Pass Line</span>
        </div>
        <BetChips bets={getBetsForArea('pass-line')} />
      </div>

      {/* Don't Pass Bar - Above Pass Line */}
      <div 
        className={cn(
          "absolute bottom-24 left-1/2 transform -translate-x-1/2 w-72 h-12 border-2 border-casino-gold bg-navy-900/80 cursor-pointer betting-area-hover transition-colors flex items-center justify-center",
          (isPlacingBet || isDisabled) && "pointer-events-none opacity-50"
        )}
        onClick={() => !isDisabled && onPlaceBet('dont-pass')}
        data-testid="bet-area-dont-pass"
      >
        <span className="text-white font-bold">Don't Pass Bar</span>
        <div className="ml-2 w-4 h-4 border border-white grid grid-cols-2 gap-px">
          <div className="bg-white w-1 h-1"></div>
          <div className="bg-white w-1 h-1"></div>
          <div className="bg-white w-1 h-1"></div>
          <div className="bg-white w-1 h-1"></div>
        </div>
        <BetChips bets={getBetsForArea('dont-pass')} />
      </div>

      {/* Field Bet - Center */}
      <div 
        className={cn(
          "absolute bottom-40 left-1/2 transform -translate-x-1/2 w-96 h-16 border-2 border-casino-gold bg-navy-900/80 cursor-pointer betting-area-hover transition-colors flex items-center justify-center",
          (isPlacingBet || isDisabled) && "pointer-events-none opacity-50"
        )}
        onClick={() => !isDisabled && onPlaceBet('field')}
        data-testid="bet-area-field"
      >
        <div className="text-center">
          <div className="text-casino-gold font-bold text-lg mb-1">Field</div>
          <div className="flex items-center space-x-2 text-white font-semibold">
            <div className="w-6 h-6 rounded-full border-2 border-white flex items-center justify-center text-sm">2</div>
            <span>3 • 4 • 9 • 10 • 11</span>
            <div className="w-6 h-6 rounded-full border-2 border-white flex items-center justify-center text-sm">12</div>
          </div>
          <div className="text-xs text-gray-300 mt-1">Pays Double</div>
        </div>
        <BetChips bets={getBetsForArea('field')} />
      </div>

      {/* Come Bet - Large center area */}
      <div 
        className={cn(
          "absolute top-20 left-8 right-8 bottom-60 border-2 border-casino-gold bg-navy-900/80 cursor-pointer betting-area-hover transition-colors flex items-center justify-center",
          (isPlacingBet || isDisabled) && "pointer-events-none opacity-50"
        )}
        onClick={() => !isDisabled && onPlaceBet('come')}
        data-testid="bet-area-come"
      >
        <span className="text-white font-bold text-4xl">COME</span>
        <BetChips bets={getBetsForArea('come')} />
      </div>

      {/* Place Number Boxes - Top Row */}
      <div className="absolute top-4 left-8 right-8 flex justify-between">
        {[
          { type: 'place-4' as BetType, number: 4, odds: 'Odds: 2 to 1', place: 'Place: 9 to 5' },
          { type: 'place-5' as BetType, number: 5, odds: 'Odds: 3 to 2', place: 'Place: 7 to 5' },
          { type: 'place-6' as BetType, number: 6, odds: 'Odds: 6 to 5', place: 'Place: 7 to 6' },
          { type: 'place-8' as BetType, number: 8, odds: 'Odds: 6 to 5', place: 'Place: 7 to 6' },
          { type: 'place-9' as BetType, number: 9, odds: 'Odds: 3 to 2', place: 'Place: 7 to 5' },
          { type: 'place-10' as BetType, number: 10, odds: 'Odds: 2 to 1', place: 'Place: 9 to 5' },
        ].map((item) => {
          const bets = getBetsForArea(item.type);
          const isPoint = point === item.number;
          const numberText = item.number === 6 ? 'Six' : item.number === 8 ? 'Eight' : item.number === 9 ? 'Nine' : item.number.toString();
          
          return (
            <div key={item.type} className="relative">
              {/* Don't Come corners */}
              <div 
                className={cn(
                  "absolute -top-2 -left-2 w-8 h-8 border border-casino-gold bg-navy-900/80 cursor-pointer text-xs text-white flex items-center justify-center font-bold",
                  (isPlacingBet || isDisabled) && "pointer-events-none opacity-50"
                )}
                onClick={() => !isDisabled && onPlaceBet('dont-come')}
                data-testid={`bet-area-dont-come-${item.number}`}
              >
                Don't Come
              </div>
              <div 
                className={cn(
                  "absolute -top-2 -right-2 w-8 h-8 border border-casino-gold bg-navy-900/80 cursor-pointer text-xs text-white flex items-center justify-center font-bold",
                  (isPlacingBet || isDisabled) && "pointer-events-none opacity-50"
                )}
                onClick={() => !isDisabled && onPlaceBet('dont-come')}
                data-testid={`bet-area-dont-come-${item.number}-2`}
              >
                <div className="w-3 h-3 border border-white grid grid-cols-2 gap-px text-xs">
                  <div className="bg-white w-1 h-1"></div>
                  <div className="bg-white w-1 h-1"></div>
                  <div className="bg-white w-1 h-1"></div>
                  <div className="bg-white w-1 h-1"></div>
                </div>
              </div>
              
              {/* Main number box */}
              <div
                className={cn(
                  "w-20 h-16 border-2 border-casino-gold bg-navy-900/80 cursor-pointer betting-area-hover transition-colors flex flex-col items-center justify-center relative",
                  isPoint && "ring-2 ring-casino-gold bg-casino-gold/20",
                  (isPlacingBet || isDisabled) && "pointer-events-none opacity-50"
                )}
                onClick={() => !isDisabled && onPlaceBet(item.type)}
                data-testid={`bet-area-place-${item.number}`}
              >
                <div className="text-xs text-gray-300 text-center">{item.odds}</div>
                <div className="text-casino-gold font-bold text-2xl">{numberText}</div>
                <div className="text-xs text-gray-300 text-center">{item.place}</div>
                <BetChips bets={bets} />
                {isPoint && (
                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-casino-gold rounded-full border-2 border-black flex items-center justify-center">
                    <span className="text-black font-bold text-xs">ON</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Proposition Bets Area - Right Side */}
      <div className="absolute top-20 right-4 w-48 space-y-2">
        <div className="text-casino-gold font-bold text-center mb-4 text-lg">PROPOSITION BETS</div>
        
        <div className="grid grid-cols-2 gap-2">
          {[
            { type: 'any-seven' as BetType, label: 'ANY 7', payout: '4:1', testId: 'bet-area-any-seven' },
            { type: 'any-craps' as BetType, label: 'CRAPS\n2-3-12', payout: '7:1', testId: 'bet-area-any-craps' },
            { type: 'hard-4' as BetType, label: 'HARD 4', payout: '7:1', testId: 'bet-area-hard-4' },
            { type: 'hard-6' as BetType, label: 'HARD 6', payout: '9:1', testId: 'bet-area-hard-6' },
            { type: 'hard-8' as BetType, label: 'HARD 8', payout: '9:1', testId: 'bet-area-hard-8' },
            { type: 'hard-10' as BetType, label: 'HARD 10', payout: '7:1', testId: 'bet-area-hard-10' },
          ].map((prop) => {
            const bets = getBetsForArea(prop.type);
            
            return (
              <div
                key={prop.type}
                className={cn(
                  "h-16 border border-casino-gold bg-navy-900/80 cursor-pointer betting-area-hover transition-colors flex flex-col items-center justify-center text-center relative rounded",
                  (isPlacingBet || isDisabled) && "pointer-events-none opacity-50"
                )}
                onClick={() => !isDisabled && onPlaceBet(prop.type)}
                data-testid={prop.testId}
              >
                <span className="text-white text-xs font-semibold whitespace-pre-line">
                  {prop.label}
                </span>
                <span className="text-casino-gold text-xs font-bold">{prop.payout}</span>
                <BetChips bets={bets} />
              </div>
            );
          })}
        </div>
      </div>

      {/* Disabled overlay */}
      {isDisabled && (
        <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="text-center text-white bg-casino-dark/90 p-8 rounded-lg border-2 border-casino-gold max-w-md">
            <div className="text-3xl font-bold text-casino-gold mb-4">🎲 Welcome to Craps!</div>
            <div className="text-lg mb-2">Set your bankroll to start playing</div>
            <div className="text-sm text-gray-300">Click "Set Bankroll" in the header above</div>
          </div>
        </div>
      )}
    </div>
  );
}
