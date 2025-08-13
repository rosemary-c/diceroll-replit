import { useState } from "react";
import { useCrapsGame } from "@/hooks/use-craps-game";
import { GameHeader } from "@/components/game/game-header";
import { ChipTray } from "@/components/game/chip-tray";
import { CrapsTable } from "@/components/game/craps-table";
import { GameStats } from "@/components/game/game-stats";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function CrapsGame() {
  const [showBankrollModal, setShowBankrollModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [bankrollAmount, setBankrollAmount] = useState('1000');

  const {
    session,
    selectedChip,
    isRolling,
    activeBets,
    recentRolls,
    totalBetsAmount,
    isLoading,
    setSelectedChip,
    startNewGame,
    placeBet,
    rollDice,
    clearBets,
    isCreatingSession,
    isPlacingBet,
    isClearingBets,
  } = useCrapsGame();

  const handleSetBankroll = () => {
    const amount = parseFloat(bankrollAmount);
    if (amount > 0) {
      startNewGame(amount);
      setShowBankrollModal(false);
    }
  };

  const handleNewGame = () => {
    setShowBankrollModal(true);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-casino-dark flex items-center justify-center">
        <div className="text-casino-gold text-xl font-orbitron">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-w-[1400px] min-h-screen bg-gradient-to-b from-casino-dark to-gray-900" data-testid="craps-game">
      
      <GameHeader
        session={session}
        onSetBankroll={() => setShowBankrollModal(true)}
        onShowHelp={() => setShowHelpModal(true)}
      />

      <div className="flex">
        <ChipTray
          selectedChip={selectedChip}
          onChipSelect={setSelectedChip}
          onClearBets={clearBets}
          isClearingBets={isClearingBets}
        />

        <CrapsTable
          session={session}
          activeBets={activeBets}
          recentRolls={recentRolls}
          isRolling={isRolling}
          isPlacingBet={isPlacingBet}
          onPlaceBet={placeBet}
          onRollDice={rollDice}
        />

        <GameStats
          session={session}
          recentRolls={recentRolls}
          totalBetsAmount={totalBetsAmount}
          onNewGame={handleNewGame}
        />
      </div>

      {/* Set Bankroll Modal */}
      <Modal isOpen={showBankrollModal} onClose={() => setShowBankrollModal(false)} data-testid="bankroll-modal">
        <h3 className="text-casino-gold font-bold text-xl mb-4 text-center" data-testid="bankroll-modal-title">
          Set Your Bankroll
        </h3>
        <div className="space-y-4">
          <div>
            <Label htmlFor="bankroll-input" className="text-white block mb-2">
              Enter Amount:
            </Label>
            <Input
              id="bankroll-input"
              type="number"
              value={bankrollAmount}
              onChange={(e) => setBankrollAmount(e.target.value)}
              placeholder="1000.00"
              min="1"
              step="0.01"
              className="bg-gray-800 border-gray-600 text-white font-orbitron text-lg"
              data-testid="input-bankroll"
            />
          </div>
          <div className="flex space-x-2">
            <Button 
              variant="secondary"
              onClick={() => setShowBankrollModal(false)}
              className="flex-1 bg-gray-600 hover:bg-gray-700 text-white"
              data-testid="button-cancel-bankroll"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSetBankroll}
              disabled={isCreatingSession || !bankrollAmount || parseFloat(bankrollAmount) <= 0}
              className="flex-1 bg-casino-gold hover:bg-yellow-500 text-black font-semibold"
              data-testid="button-confirm-bankroll"
            >
              {isCreatingSession ? 'Creating...' : 'Set Bankroll'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Help Modal */}
      <Modal 
        isOpen={showHelpModal} 
        onClose={() => setShowHelpModal(false)}
        className="max-w-4xl"
        data-testid="help-modal"
      >
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-casino-gold font-bold text-2xl" data-testid="help-modal-title">
            Craps Rules & Betting Guide
          </h3>
          <Button 
            variant="ghost"
            onClick={() => setShowHelpModal(false)}
            className="text-white hover:text-casino-gold text-2xl p-2"
            data-testid="button-close-help"
          >
            ✕
          </Button>
        </div>
        
        <div className="grid md:grid-cols-2 gap-6 text-white">
          <div>
            <h4 className="text-casino-gold font-semibold text-lg mb-3">Basic Game Flow</h4>
            <ul className="space-y-2 text-sm">
              <li>• <strong>Come Out Roll:</strong> First roll of a new game</li>
              <li>• <strong>Point:</strong> Number (4,5,6,8,9,10) rolled on come out</li>
              <li>• <strong>Winner:</strong> 7 or 11 on come out, or point before 7</li>
              <li>• <strong>Loser:</strong> 2, 3, or 12 on come out, or 7 before point</li>
            </ul>
            
            <h4 className="text-casino-gold font-semibold text-lg mb-3 mt-6">Line Bets</h4>
            <ul className="space-y-2 text-sm">
              <li>• <strong>Pass Line:</strong> Wins on 7/11, loses on 2/3/12</li>
              <li>• <strong>Don't Pass:</strong> Opposite of Pass Line</li>
              <li>• <strong>Come:</strong> Like Pass Line after point is set</li>
              <li>• <strong>Don't Come:</strong> Opposite of Come bet</li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-casino-gold font-semibold text-lg mb-3">Place Bets</h4>
            <ul className="space-y-2 text-sm">
              <li>• <strong>Place 4/10:</strong> Pays 9:5</li>
              <li>• <strong>Place 5/9:</strong> Pays 7:5</li>
              <li>• <strong>Place 6/8:</strong> Pays 7:6</li>
            </ul>
            
            <h4 className="text-casino-gold font-semibold text-lg mb-3 mt-6">Proposition Bets</h4>
            <ul className="space-y-2 text-sm">
              <li>• <strong>Field:</strong> 2,3,4,9,10,11,12 (2&12 pay double)</li>
              <li>• <strong>Any 7:</strong> Pays 4:1</li>
              <li>• <strong>Any Craps:</strong> Pays 7:1</li>
              <li>• <strong>Hard Ways:</strong> Both dice same number</li>
            </ul>
            
            <h4 className="text-casino-gold font-semibold text-lg mb-3 mt-6">Game Features</h4>
            <ul className="space-y-2 text-sm">
              <li>• No minimum bets required</li>
              <li>• Can roll dice without betting</li>
              <li>• Smart bet correction (e.g., $5→$6 for 6/8)</li>
              <li>• Automatic chip color-up</li>
            </ul>
          </div>
        </div>
      </Modal>
    </div>
  );
}
