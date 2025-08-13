import { BetType } from "@shared/schema";
import { cn } from "@/lib/utils";
import { GameBet } from "@shared/schema";
import { CHIP_COLORS } from "@/lib/craps-rules";

interface BettingAreasProps {
  onPlaceBet: (betType: BetType) => void;
  activeBets: GameBet[];
  point: number | null;
  isPlacingBet: boolean;
}

interface BetArea {
  type: BetType;
  label: string;
  className: string;
  payout?: string;
  testId: string;
}

const BET_AREAS: BetArea[] = [
  { type: 'pass-line', label: 'PASS LINE', className: 'absolute bottom-4 left-4 right-4 h-16', testId: 'bet-area-pass-line' },
  { type: 'dont-pass', label: 'DON\'T PASS BAR', className: 'absolute top-4 left-4 right-4 h-12', testId: 'bet-area-dont-pass' },
  { type: 'come', label: 'COME', className: 'absolute bottom-24 left-4 w-32 h-20', testId: 'bet-area-come' },
  { type: 'dont-come', label: 'DON\'T COME', className: 'absolute top-20 left-4 w-32 h-16', testId: 'bet-area-dont-come' },
  { type: 'field', label: 'FIELD\n2,3,4,9,10,11,12 | 2&12 Pay Double', className: 'absolute bottom-24 right-4 w-64 h-20', testId: 'bet-area-field' },
];

const PLACE_NUMBERS = [
  { type: 'place-4' as BetType, number: 4, payout: '9:5', testId: 'bet-area-place-4' },
  { type: 'place-5' as BetType, number: 5, payout: '7:5', testId: 'bet-area-place-5' },
  { type: 'place-6' as BetType, number: 6, payout: '7:6', testId: 'bet-area-place-6' },
  { type: 'place-8' as BetType, number: 8, payout: '7:6', testId: 'bet-area-place-8' },
  { type: 'place-9' as BetType, number: 9, payout: '7:5', testId: 'bet-area-place-9' },
  { type: 'place-10' as BetType, number: 10, payout: '9:5', testId: 'bet-area-place-10' },
];

const PROP_BETS = [
  { type: 'any-seven' as BetType, label: 'ANY 7', payout: '4:1', testId: 'bet-area-any-seven' },
  { type: 'any-craps' as BetType, label: 'CRAPS', payout: '7:1', testId: 'bet-area-any-craps' },
  { type: 'hard-4' as BetType, label: 'HARD 4', payout: '7:1', testId: 'bet-area-hard-4' },
  { type: 'hard-6' as BetType, label: 'HARD 6', payout: '9:1', testId: 'bet-area-hard-6' },
  { type: 'hard-8' as BetType, label: 'HARD 8', payout: '9:1', testId: 'bet-area-hard-8' },
  { type: 'hard-10' as BetType, label: 'HARD 10', payout: '7:1', testId: 'bet-area-hard-10' },
];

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

export function BettingAreas({ onPlaceBet, activeBets, point, isPlacingBet }: BettingAreasProps) {
  const getBetsForArea = (betType: BetType) => 
    activeBets.filter(bet => bet.betType === betType);

  return (
    <>
      {/* Main Betting Areas */}
      {BET_AREAS.map((area) => {
        const bets = getBetsForArea(area.type);
        
        return (
          <div
            key={area.type}
            className={cn(
              area.className,
              "border-2 border-white rounded-lg bg-black/10 cursor-pointer betting-area-hover transition-colors relative",
              isPlacingBet && "pointer-events-none opacity-50"
            )}
            onClick={() => onPlaceBet(area.type)}
            data-testid={area.testId}
          >
            <div className="flex items-center justify-center h-full">
              <span className="text-white font-bold text-center whitespace-pre-line">
                {area.label}
              </span>
            </div>
            <BetChips bets={bets} />
          </div>
        );
      })}

      {/* Place Numbers */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex space-x-2">
        {PLACE_NUMBERS.map((place) => {
          const bets = getBetsForArea(place.type);
          const isPoint = point === place.number;
          
          return (
            <div
              key={place.type}
              className={cn(
                "place-number w-16 h-20 border-2 border-white rounded-lg bg-black/10 cursor-pointer betting-area-hover transition-colors flex flex-col items-center justify-center relative",
                isPoint && "ring-2 ring-casino-gold bg-casino-gold/20",
                isPlacingBet && "pointer-events-none opacity-50"
              )}
              onClick={() => onPlaceBet(place.type)}
              data-testid={place.testId}
            >
              <span className="text-white font-bold text-2xl">{place.number}</span>
              <span className="text-white text-xs">{place.payout}</span>
              <BetChips bets={bets} />
              {isPoint && (
                <div className="absolute -top-2 -right-2 w-6 h-6 bg-casino-gold rounded-full border-2 border-black flex items-center justify-center">
                  <span className="text-black font-bold text-xs">ON</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Proposition Bets */}
      <div className="absolute top-1/2 right-4 transform -translate-y-1/2 w-48">
        <div className="text-white font-bold text-center mb-2" data-testid="prop-bets-title">
          PROPOSITION BETS
        </div>
        <div className="grid grid-cols-2 gap-2">
          {PROP_BETS.map((prop) => {
            const bets = getBetsForArea(prop.type);
            
            return (
              <div
                key={prop.type}
                className={cn(
                  "prop-bet h-12 border border-white rounded bg-black/10 cursor-pointer betting-area-hover transition-colors flex items-center justify-center text-center relative",
                  isPlacingBet && "pointer-events-none opacity-50"
                )}
                onClick={() => onPlaceBet(prop.type)}
                data-testid={prop.testId}
              >
                <span className="text-white text-xs font-semibold">
                  {prop.label}<br/>{prop.payout}
                </span>
                <BetChips bets={bets} />
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
