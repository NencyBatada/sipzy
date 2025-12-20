import { useState, useEffect } from 'react';
import { LandingScreen } from './components/LandingScreen';
import { PlayerSetup } from './games/SipAndDare/PlayerSetup';
import { ChallengeScreen } from './games/SipAndDare/ChallengeScreen';
import { TruthOrTruth } from './games/TruthOrTruth/TruthOrTruth';

type Screen = 'landing' | 'setup' | 'game' | 'truth';

export default function App() {
  // 1. Initialize state from localStorage
  const [currentScreen, setCurrentScreen] = useState<Screen>(() => {
    return (localStorage.getItem('app_screen') as Screen) || 'landing';
  });

  const [players, setPlayers] = useState<string[]>(() => {
    const saved = localStorage.getItem('app_players');
    return saved ? JSON.parse(saved) : [];
  });

  // 2. Sync state to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('app_screen', currentScreen);
    localStorage.setItem('app_players', JSON.stringify(players));
  }, [currentScreen, players]);

  const handleGameSelect = (gameId: string) => {
    if (gameId === 'sip-dare') {
      setCurrentScreen('setup');
    } else if (gameId === 'truth-truth') {
      setCurrentScreen('truth');
    }
  };

  const handleStartGame = (playerList: string[]) => {
    setPlayers(playerList);
    setCurrentScreen('game');
  };

  const handleBackToLanding = () => {
    // Clear storage when explicitly exiting the game
    localStorage.removeItem('app_screen');
    localStorage.removeItem('app_players');
    localStorage.removeItem('game_player_index'); // From ChallengeScreen
    localStorage.removeItem('game_current_challenge'); // From ChallengeScreen

    setCurrentScreen('landing');
    setPlayers([]);
  };

  const handleBackToSetup = () => {
    setCurrentScreen('setup');
  };

  return (
    <>
      {currentScreen === 'landing' && (
        <LandingScreen onGameSelect={handleGameSelect} />
      )}

      {currentScreen === 'setup' && (
        <PlayerSetup
          onStart={handleStartGame}
          onBack={handleBackToLanding}
        />
      )}

      {currentScreen === 'game' && (
        <ChallengeScreen
          players={players}
          onHome={handleBackToLanding}
        />
      )}

      {/* 2. Add the Truth or Truth screen condition */}
      {currentScreen === 'truth' && (
        <TruthOrTruth 
          onHome={handleBackToLanding} 
        />
      )}
    </>
  );
}