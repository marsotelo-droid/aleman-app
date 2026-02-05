'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Word {
  id: string;
  wort: string;
  artikel: 'der' | 'die' | 'das';
  plural: string;
  espanol: string;
  beispiel: string;
  kategorie: string;
}

type Artikel = 'der' | 'die' | 'das';

interface GameState {
  currentWord: Word | null;
  score: number;
  streak: number;
  totalAnswered: number;
  lastAnswer: 'correct' | 'wrong' | null;
  showFeedback: boolean;
  selectedArtikel: Artikel | null;
}

const ARTIKEL_COLORS: Record<Artikel, { bg: string; gradient: string; text: string; glow: string }> = {
  der: {
    bg: 'bg-blue-500',
    gradient: 'from-blue-400 to-blue-600',
    text: 'text-blue-400',
    glow: 'shadow-blue-500/50',
  },
  die: {
    bg: 'bg-pink-500',
    gradient: 'from-pink-400 to-pink-600',
    text: 'text-pink-400',
    glow: 'shadow-pink-500/50',
  },
  das: {
    bg: 'bg-emerald-500',
    gradient: 'from-emerald-400 to-emerald-600',
    text: 'text-emerald-400',
    glow: 'shadow-emerald-500/50',
  },
};

export default function ArtikelGame() {
  const [words, setWords] = useState<Word[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [gameState, setGameState] = useState<GameState>({
    currentWord: null,
    score: 0,
    streak: 0,
    totalAnswered: 0,
    lastAnswer: null,
    showFeedback: false,
    selectedArtikel: null,
  });
  const [usedWordIds, setUsedWordIds] = useState<Set<string>>(new Set());
  const [gameComplete, setGameComplete] = useState(false);

  useEffect(() => {
    fetchVocabulary();
  }, []);

  const fetchVocabulary = async () => {
    try {
      const response = await fetch('/api/vocabulary');
      if (!response.ok) throw new Error('Error al cargar vocabulario');
      const data = await response.json();
      setWords(data);
      if (data.length > 0) {
        selectRandomWord(data, new Set());
      }
    } catch (err) {
      setError('No se pudo conectar con Notion. Verifica tu configuración.');
    } finally {
      setLoading(false);
    }
  };

  const selectRandomWord = (wordList: Word[], used: Set<string>) => {
    const availableWords = wordList.filter((w) => !used.has(w.id));
    if (availableWords.length === 0) {
      setGameComplete(true);
      return;
    }
    const randomIndex = Math.floor(Math.random() * availableWords.length);
    setGameState((prev) => ({
      ...prev,
      currentWord: availableWords[randomIndex],
      showFeedback: false,
      lastAnswer: null,
      selectedArtikel: null,
    }));
  };

  const handleArtikelSelect = (artikel: Artikel) => {
    if (gameState.showFeedback || !gameState.currentWord) return;

    const isCorrect = artikel === gameState.currentWord.artikel;
    
    setGameState((prev) => ({
      ...prev,
      selectedArtikel: artikel,
      lastAnswer: isCorrect ? 'correct' : 'wrong',
      showFeedback: true,
      score: isCorrect ? prev.score + (10 * (prev.streak + 1)) : prev.score,
      streak: isCorrect ? prev.streak + 1 : 0,
      totalAnswered: prev.totalAnswered + 1,
    }));

    setTimeout(() => {
      const newUsed = new Set(usedWordIds).add(gameState.currentWord!.id);
      setUsedWordIds(newUsed);
      selectRandomWord(words, newUsed);
    }, 1500);
  };

  const resetGame = () => {
    setUsedWordIds(new Set());
    setGameComplete(false);
    setGameState({
      currentWord: null,
      score: 0,
      streak: 0,
      totalAnswered: 0,
      lastAnswer: null,
      showFeedback: false,
      selectedArtikel: null,
    });
    selectRandomWord(words, new Set());
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <div className="w-16 h-16 border-4 border-white/20 border-t-white rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white/60 font-body">Cargando vocabulario desde Notion...</p>
        </motion.div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="glass-card rounded-2xl p-8 max-w-md text-center">
          <div className="text-4xl mb-4">⚠️</div>
          <h2 className="text-xl font-display font-semibold text-white mb-2">Error de conexión</h2>
          <p className="text-white/60 mb-4">{error}</p>
          <button
            onClick={fetchVocabulary}
            className="px-6 py-3 bg-white/10 hover:bg-white/20 rounded-xl text-white transition-colors"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  if (words.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="glass-card rounded-2xl p-8 max-w-md text-center">
          <div className="text-4xl mb-4">📝</div>
          <h2 className="text-xl font-display font-semibold text-white mb-2">Sin vocabulario</h2>
          <p className="text-white/60">Agrega palabras a tu base de Notion para empezar a jugar.</p>
        </div>
      </div>
    );
  }

  if (gameComplete) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="glass-card rounded-3xl p-10 max-w-md text-center"
        >
          <div className="text-6xl mb-6">🎉</div>
          <h2 className="text-3xl font-display font-bold text-white mb-4">¡Ronda completa!</h2>
          <div className="space-y-2 mb-8">
            <p className="text-white/80 text-lg">
              Puntuación: <span className="font-semibold text-white">{gameState.score}</span>
            </p>
            <p className="text-white/60">
              {gameState.totalAnswered} palabras practicadas
            </p>
          </div>
          <button
            onClick={resetGame}
            className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl text-white font-semibold text-lg hover:scale-105 transition-transform"
          >
            Jugar de nuevo
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header con puntuación */}
      <header className="p-6">
        <div className="max-w-2xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="font-display text-2xl font-bold text-white">Artikel-Spiel</h1>
            <p className="text-white/40 text-sm">der · die · das</p>
          </div>
          <div className="flex gap-6">
            <div className="text-right">
              <p className="text-white/40 text-xs uppercase tracking-wider">Puntos</p>
              <p className="font-display text-2xl font-bold text-white">{gameState.score}</p>
            </div>
            {gameState.streak > 1 && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="text-right"
              >
                <p className="text-white/40 text-xs uppercase tracking-wider">Racha</p>
                <p className="font-display text-2xl font-bold text-amber-400">🔥 {gameState.streak}</p>
              </motion.div>
            )}
          </div>
        </div>
      </header>

      {/* Área principal del juego */}
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-lg">
          <AnimatePresence mode="wait">
            {gameState.currentWord && (
              <motion.div
                key={gameState.currentWord.id}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -20, opacity: 0 }}
                className="space-y-8"
              >
                {/* Tarjeta de la palabra */}
                <motion.div
                  className={`glass-card rounded-3xl p-10 text-center relative overflow-hidden ${
                    gameState.lastAnswer === 'correct' ? 'correct-answer' : ''
                  } ${gameState.lastAnswer === 'wrong' ? 'wrong-answer' : ''}`}
                >
                  {/* Indicador de categoría */}
                  {gameState.currentWord.kategorie && (
                    <span className="absolute top-4 left-4 text-xs text-white/30 uppercase tracking-wider">
                      {gameState.currentWord.kategorie}
                    </span>
                  )}

                  {/* La palabra */}
                  <h2 className="font-display text-5xl md:text-6xl font-bold text-white mb-4">
                    {gameState.currentWord.wort}
                  </h2>

                  {/* Traducción */}
                  <p className="text-white/50 text-lg mb-2">{gameState.currentWord.espanol}</p>

                  {/* Feedback después de responder */}
                  <AnimatePresence>
                    {gameState.showFeedback && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="mt-6 space-y-2"
                      >
                        <p className={`text-xl font-semibold ${
                          gameState.lastAnswer === 'correct' 
                            ? 'text-emerald-400' 
                            : 'text-red-400'
                        }`}>
                          {gameState.lastAnswer === 'correct' ? '¡Correcto!' : 'Incorrecto'}
                        </p>
                        <p className={`text-2xl font-display font-bold ${
                          ARTIKEL_COLORS[gameState.currentWord.artikel].text
                        }`}>
                          {gameState.currentWord.artikel} {gameState.currentWord.wort}
                        </p>
                        {gameState.currentWord.plural && (
                          <p className="text-white/40 text-sm">
                            Plural: die {gameState.currentWord.plural}
                          </p>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>

                {/* Botones de artículos */}
                <div className="grid grid-cols-3 gap-4">
                  {(['der', 'die', 'das'] as Artikel[]).map((artikel) => {
                    const colors = ARTIKEL_COLORS[artikel];
                    const isSelected = gameState.selectedArtikel === artikel;
                    const isCorrect = gameState.showFeedback && artikel === gameState.currentWord?.artikel;
                    const isWrong = gameState.showFeedback && isSelected && !isCorrect;

                    return (
                      <motion.button
                        key={artikel}
                        onClick={() => handleArtikelSelect(artikel)}
                        disabled={gameState.showFeedback}
                        whileHover={!gameState.showFeedback ? { scale: 1.05 } : {}}
                        whileTap={!gameState.showFeedback ? { scale: 0.95 } : {}}
                        className={`
                          relative py-6 px-4 rounded-2xl font-display text-2xl font-bold text-white
                          transition-all duration-300
                          ${!gameState.showFeedback 
                            ? `bg-gradient-to-br ${colors.gradient} hover:shadow-lg hover:${colors.glow}` 
                            : isCorrect
                              ? `bg-gradient-to-br ${colors.gradient} shadow-lg ${colors.glow}`
                              : isWrong
                                ? 'bg-red-500/50'
                                : 'bg-white/5 text-white/30'
                          }
                          ${gameState.showFeedback ? 'cursor-default' : 'cursor-pointer'}
                        `}
                      >
                        {artikel}
                        {isCorrect && (
                          <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="absolute -top-2 -right-2 text-2xl"
                          >
                            ✓
                          </motion.span>
                        )}
                      </motion.button>
                    );
                  })}
                </div>

                {/* Progreso */}
                <div className="text-center">
                  <p className="text-white/30 text-sm">
                    {gameState.totalAnswered} de {words.length} palabras
                  </p>
                  <div className="mt-2 h-1 bg-white/10 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-blue-500 via-pink-500 to-emerald-500"
                      initial={{ width: 0 }}
                      animate={{ width: `${(gameState.totalAnswered / words.length) * 100}%` }}
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
