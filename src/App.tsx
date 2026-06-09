/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import CharacterCreation from './components/CharacterCreation';
import Dashboard from './components/Dashboard';
import StartScreen from './components/StartScreen';
import { Character, ChatMessage } from './types';
import { loadSave, createNewSave } from './utils/saveSystem';

export default function App() {
  const [gameState, setGameState] = useState<'start' | 'creation' | 'playing'>('start');
  const [currentSlotId, setCurrentSlotId] = useState<1 | 2 | 3 | null>(null);
  const [character, setCharacter] = useState<Character | null>(null);
  const [initialChatHistory, setInitialChatHistory] = useState<ChatMessage[]>([]);
  const [playtimeSeconds, setPlaytimeSeconds] = useState(0);

  const handleNewGame = (slotId: 1 | 2 | 3) => {
    setCurrentSlotId(slotId);
    setCharacter(null);
    setInitialChatHistory([]);
    setPlaytimeSeconds(0);
    setGameState('creation');
  };

  const handleLoadSave = (slotId: 1 | 2 | 3) => {
    const save = loadSave(slotId);
    if (save) {
      setCurrentSlotId(slotId);
      setCharacter(save.character);
      setInitialChatHistory(save.chatHistory || []);
      setPlaytimeSeconds(save.playtimeSeconds || 0);
      setGameState('playing');
    } else {
      alert("Error al cargar la partida.");
    }
  };

  const handleCharacterCreated = (newChar: Character) => {
    setCharacter(newChar);
    if (currentSlotId) {
      createNewSave(currentSlotId, newChar, []);
    }
    setGameState('playing');
  };

  const handleReset = () => {
    setCharacter(null);
    setCurrentSlotId(null);
    setGameState('start');
  };

  if (gameState === 'start') {
    return <StartScreen onLoadSave={handleLoadSave} onNewGame={handleNewGame} />;
  }

  if (gameState === 'creation') {
    return <CharacterCreation onComplete={handleCharacterCreated} onBack={() => setGameState('start')} />;
  }

  if (gameState === 'playing' && character && currentSlotId) {
    return (
      <Dashboard 
        character={character} 
        onReset={handleReset} 
        onUpdateCharacter={setCharacter} 
        initialChatHistory={initialChatHistory}
        currentSlotId={currentSlotId}
        initialPlaytime={playtimeSeconds}
      />
    );
  }

  return null;
}


