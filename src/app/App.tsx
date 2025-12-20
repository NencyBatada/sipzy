import { useState } from 'react';
import { LandingScreen } from './components/LandingScreen';
import { PlayerSetup } from './components/PlayerSetup';
import { ChallengeScreen } from './components/ChallengeScreen';

type Screen = 'landing' | 'setup' | 'game';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('landing');
  const [players, setPlayers] = useState<string[]>([]);

  const handleGameSelect = (gameId: string) => {
    if (gameId === 'sip-dare') {
      setCurrentScreen('setup');
    }
  };

  const handleStartGame = (playerList: string[]) => {
    setPlayers(playerList);
    setCurrentScreen('game');
  };

  const handleBackToLanding = () => {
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
    </>
  );
}
