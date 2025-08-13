import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { GameSession, GameBet, DiceRoll, BetType, ChipValue } from '@shared/schema';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { adjustBetAmount } from '@/lib/craps-rules';

export interface CrapsGameState {
  session: GameSession | null;
  selectedChip: ChipValue;
  isRolling: boolean;
  activeBets: GameBet[];
  recentRolls: DiceRoll[];
}

export function useCrapsGame(playerId: string = 'player1') {
  const [selectedChip, setSelectedChip] = useState<ChipValue>(5);
  const [isRolling, setIsRolling] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Get active session
  const { data: session, isLoading: sessionLoading } = useQuery({
    queryKey: ['/api/game/session/player', playerId],
    enabled: !!playerId,
  });

  // Get active bets
  const { data: activeBets = [] } = useQuery({
    queryKey: ['/api/game/bets', session?.id],
    enabled: !!session?.id,
  });

  // Get recent rolls
  const { data: recentRolls = [] } = useQuery({
    queryKey: ['/api/game/rolls', session?.id],
    enabled: !!session?.id,
  });

  // Create new session mutation
  const createSessionMutation = useMutation({
    mutationFn: async (bankroll: number) => {
      const response = await apiRequest('POST', '/api/game/session', {
        playerId,
        bankroll: bankroll.toString(),
        initialBankroll: bankroll.toString(),
        gameState: 'comeout',
        point: null,
        totalRolls: 0,
        isActive: true,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/game/session/player', playerId] });
      toast({
        title: "Game Started",
        description: "New craps game session created!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create game session",
        variant: "destructive",
      });
    },
  });

  // Place bet mutation
  const placeBetMutation = useMutation({
    mutationFn: async ({ betType, amount }: { betType: BetType; amount: number }) => {
      if (!session) throw new Error('No active session');
      
      const adjustedAmount = adjustBetAmount(betType, amount);
      
      const response = await apiRequest('POST', '/api/game/bet', {
        sessionId: session.id,
        betType,
        amount: adjustedAmount.toString(),
        chipValue: selectedChip,
        isActive: true,
      });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/game/bets', session?.id] });
      queryClient.invalidateQueries({ queryKey: ['/api/game/session/player', playerId] });
      
      if (data.adjustedAmount !== parseFloat(data.bet.amount)) {
        toast({
          title: "Bet Adjusted",
          description: `Bet amount adjusted to $${data.adjustedAmount} for optimal payout`,
        });
      } else {
        toast({
          title: "Bet Placed",
          description: `$${data.bet.amount} bet placed on ${data.bet.betType}`,
        });
      }
    },
    onError: (error: any) => {
      toast({
        title: "Bet Failed",
        description: error.message || "Failed to place bet",
        variant: "destructive",
      });
    },
  });

  // Roll dice mutation
  const rollDiceMutation = useMutation({
    mutationFn: async () => {
      if (!session) throw new Error('No active session');
      
      setIsRolling(true);
      
      const response = await apiRequest('POST', '/api/game/roll', {
        sessionId: session.id,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setTimeout(() => setIsRolling(false), 600); // Match animation duration
      
      queryClient.invalidateQueries({ queryKey: ['/api/game/session/player', playerId] });
      queryClient.invalidateQueries({ queryKey: ['/api/game/bets', session?.id] });
      queryClient.invalidateQueries({ queryKey: ['/api/game/rolls', session?.id] });
      
      // Show win/loss notifications
      if (data.winningBets.length > 0) {
        const totalWin = data.winningBets.reduce((sum: number, bet: any) => sum + bet.payout, 0);
        toast({
          title: "Winner!",
          description: `You won $${totalWin.toFixed(2)}!`,
          variant: "default",
        });
      }
      
      if (data.losingBets.length > 0) {
        const totalLoss = data.losingBets.reduce((sum: number, bet: any) => sum + parseFloat(bet.amount), 0);
        toast({
          title: "Better luck next time",
          description: `Lost $${totalLoss.toFixed(2)}`,
          variant: "destructive",
        });
      }
      
      // Check if bankroll is exhausted
      if (data.session.bankroll <= 0) {
        toast({
          title: "Game Over",
          description: "Your bankroll has been exhausted. Start a new game to continue playing.",
          variant: "destructive",
        });
      }
    },
    onError: (error: any) => {
      setIsRolling(false);
      toast({
        title: "Roll Failed",
        description: error.message || "Failed to roll dice",
        variant: "destructive",
      });
    },
  });

  // Clear bets mutation
  const clearBetsMutation = useMutation({
    mutationFn: async () => {
      if (!session) throw new Error('No active session');
      
      const response = await apiRequest('DELETE', `/api/game/bets/${session.id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/game/bets', session?.id] });
      toast({
        title: "Bets Cleared",
        description: "All bets have been removed from the table",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to clear bets",
        variant: "destructive",
      });
    },
  });

  const startNewGame = useCallback((bankroll: number) => {
    createSessionMutation.mutate(bankroll);
  }, [createSessionMutation]);

  const placeBet = useCallback((betType: BetType, amount?: number) => {
    const betAmount = amount || selectedChip;
    placeBetMutation.mutate({ betType, amount: betAmount });
  }, [placeBetMutation, selectedChip]);

  const rollDice = useCallback(() => {
    rollDiceMutation.mutate();
  }, [rollDiceMutation]);

  const clearBets = useCallback(() => {
    clearBetsMutation.mutate();
  }, [clearBetsMutation]);

  const totalBetsAmount = activeBets.reduce((sum, bet) => sum + parseFloat(bet.amount), 0);

  return {
    // State
    session,
    selectedChip,
    isRolling,
    activeBets,
    recentRolls,
    totalBetsAmount,
    isLoading: sessionLoading,

    // Actions
    setSelectedChip,
    startNewGame,
    placeBet,
    rollDice,
    clearBets,

    // Mutation states
    isCreatingSession: createSessionMutation.isPending,
    isPlacingBet: placeBetMutation.isPending,
    isClearingBets: clearBetsMutation.isPending,
  };
}
