import { useState, useEffect } from 'react';
import { LandingScreen } from './components/LandingScreen';
import { PlayerSetup } from './games/SipAndDare/PlayerSetup';
import { ChallengeScreen } from './games/SipAndDare/ChallengeScreen';
import { TruthOrTruth } from './games/TruthOrTruth/TruthOrTruth';
import { SpyGame } from '../app/games/SpyGame/SpyGame';
import { HeistGame } from './games/HeistGame/HeistGame';
import { SpicyDares } from './games/SpicyDares/SpicyDares';

type Screen = 'landing' | 'setup' | 'game' | 'truth' | 'spy' | 'heist' | 'spicy';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>(() => {
    return (localStorage.getItem('app_screen') as Screen) || 'landing';
  });

  const [players, setPlayers] = useState<string[]>(() => {
    const saved = localStorage.getItem('app_players');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('app_screen', currentScreen);
    localStorage.setItem('app_players', JSON.stringify(players));
  }, [currentScreen, players]);

  const handleGameSelect = (gameId: string) => {
    if (gameId === 'sip-dare') {
      setCurrentScreen('setup');
    } else if (gameId === 'truth-truth') {
      setCurrentScreen('truth');
    } else if (gameId === 'spy-game') {
      setCurrentScreen('spy');
    } else if (gameId === 'heist-game') {
      setCurrentScreen('heist')
    } else if (gameId === 'spicy-dares') {
      setCurrentScreen('spicy')
    }
  };

  const handleStartGame = (playerList: string[]) => {
    setPlayers(playerList);
    setCurrentScreen('game');
  };

  const handleBackToLanding = () => {
    localStorage.removeItem('app_screen');
    localStorage.removeItem('app_players');
    localStorage.removeItem('game_player_index');
    localStorage.removeItem('game_current_challenge');

    setCurrentScreen('landing');
    setPlayers([]);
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

      {currentScreen === 'truth' && (
        <TruthOrTruth
          onHome={handleBackToLanding}
        />
      )}

      {currentScreen === 'spy' && (
        <SpyGame
          onHome={handleBackToLanding}
        />
      )}

      {currentScreen === 'heist' && (
        <HeistGame
          onHome={handleBackToLanding} />
      )}

      {currentScreen === 'spicy' && (
        <SpicyDares
          onHome={handleBackToLanding} />
      )}
    </>
  );
}