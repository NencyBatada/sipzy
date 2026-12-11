import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { LandingScreen } from './components/LandingScreen';
import { PlayerSetup } from './games/SipAndDare/PlayerSetup';
import { ChallengeScreen } from './games/SipAndDare/ChallengeScreen';
import { TruthOrTruth } from './games/TruthOrTruth/TruthOrTruth';
import { SpyGame } from '../app/games/SpyGame/SpyGame';
import { HeistGame } from './games/HeistGame/HeistGame';
import { SpicyDares } from './games/SpicyDares/SpicyDares';
import { DumbCharades } from './games/DumbCharades/DumbCharades';
import { AgeGate } from './components/AgeGate';
import { PrivacyPolicy } from './components/PrivacyPolicy';
import { PageMeta } from './components/PageMeta';

// Game id (from LandingScreen) -> URL
export const GAME_ROUTES: Record<string, string> = {
  'sip-dare': '/sip-and-dare',
  'truth-truth': '/truth-or-truth',
  'spy-game': '/spyfall',
  'heist-game': '/imposter',
  'spicy-dares': '/spicy-dares',
  'dumb-charades': '/dumb-charades',
};

function AppRoutes() {
  const navigate = useNavigate();

  const [players, setPlayers] = useState<string[]>(() => {
    const saved = localStorage.getItem('app_players');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('app_players', JSON.stringify(players));
  }, [players]);

  const handleGameSelect = (gameId: string) => {
    const path = GAME_ROUTES[gameId];
    if (path) navigate(path);
  };

  const handleStartGame = (playerList: string[]) => {
    setPlayers(playerList);
    navigate('/sip-and-dare/play');
  };

  const handleBackToLanding = () => {
    localStorage.removeItem('app_screen'); // legacy key from before routing
    localStorage.removeItem('app_players');
    localStorage.removeItem('game_player_index');
    localStorage.removeItem('game_current_challenge');
    setPlayers([]);
    navigate('/');
  };

  return (
    <>
    <PageMeta />
    <Routes>
      <Route path="/" element={<LandingScreen onGameSelect={handleGameSelect} />} />
      <Route
        path="/sip-and-dare"
        element={<PlayerSetup onStart={handleStartGame} onBack={handleBackToLanding} />}
      />
      <Route
        path="/sip-and-dare/play"
        element={
          players.length > 0
            ? <ChallengeScreen players={players} onHome={handleBackToLanding} />
            : <Navigate to="/sip-and-dare" replace />
        }
      />
      <Route path="/truth-or-truth" element={<TruthOrTruth onHome={handleBackToLanding} />} />
      <Route path="/spyfall" element={<SpyGame onHome={handleBackToLanding} />} />
      <Route path="/imposter" element={<HeistGame onHome={handleBackToLanding} />} />
      <Route path="/dumb-charades" element={<DumbCharades onHome={handleBackToLanding} />} />
      <Route
        path="/spicy-dares"
        element={<AgeGate onDecline={handleBackToLanding}><SpicyDares onHome={handleBackToLanding} /></AgeGate>}
      />
      <Route path="/privacy" element={<PrivacyPolicy onHome={() => navigate('/')} />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
