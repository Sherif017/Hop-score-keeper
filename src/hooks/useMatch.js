import { useState, useCallback, useEffect } from 'react';
import PadelScoringEngine from '../engine/PadelScoringEngine';
import StorageService from '../services/StorageService';

export const useMatch = (matchId) => {
  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);

  // Charger le match au démarrage
  useEffect(() => {
    const loadMatch = async () => {
      try {
        if (matchId) {
          const loadedMatch = await StorageService.getMatchById(matchId);
          setMatch(loadedMatch);
        }
        setLoading(false);
      } catch (error) {
        console.error('Error loading match:', error);
        setLoading(false);
      }
    };

    loadMatch();
  }, [matchId]);

  // Créer un nouveau match
  const createMatch = useCallback(async (player1Name, player2Name, mode = 'solo') => {
    const newMatch = PadelScoringEngine.createMatch(player1Name, player2Name, mode);
    await StorageService.saveMatch(newMatch);
    await StorageService.saveCurrentMatch(newMatch);
    setMatch(newMatch);
    return newMatch;
  }, []);

  // Ajouter un point à un joueur
  const addPoint = useCallback(
    async (playerNumber) => {
      if (!match) return;

      const updatedMatch = PadelScoringEngine.addPoint(match, playerNumber);
      setMatch(updatedMatch);
      await StorageService.saveMatch(updatedMatch);
      await StorageService.saveCurrentMatch(updatedMatch);

      return updatedMatch;
    },
    [match]
  );

  // Annuler le dernier point
  const undoPoint = useCallback(async () => {
    if (!match) return;

    const updatedMatch = PadelScoringEngine.undoLastPoint(match);
    setMatch(updatedMatch);
    await StorageService.saveMatch(updatedMatch);
    await StorageService.saveCurrentMatch(updatedMatch);

    return updatedMatch;
  }, [match]);

  // Terminer le match
  const finishMatch = useCallback(async () => {
    if (!match) return;

    await StorageService.clearCurrentMatch();
    return match;
  }, [match]);

  // Obtenir l'affichage des points
  const getPointsDisplay = useCallback(() => {
    if (!match) return { p1: 0, p2: 0 };
    return PadelScoringEngine.getPointsDisplay(
      match.player1.points,
      match.player2.points
    );
  }, [match]);

  // Obtenir les infos formatées du match
  const getFormattedMatch = useCallback(() => {
    if (!match) return null;

    const currentSet = match.currentSet;
    const pointsDisplay = getPointsDisplay();

    return {
      ...match,
      pointsDisplay,
      currentGames: {
        p1: match.player1.games[currentSet] || 0,
        p2: match.player2.games[currentSet] || 0,
      },
      isDeuce: PadelScoringEngine.isDeuce(
        match.player1.points,
        match.player2.points
      ),
      isAdvantage: PadelScoringEngine.isAdvantage(
        match.player1.points,
        match.player2.points
      ),
    };
  }, [match, getPointsDisplay]);

  return {
    match,
    formattedMatch: getFormattedMatch(),
    loading,
    createMatch,
    addPoint,
    undoPoint,
    finishMatch,
    getPointsDisplay,
  };
};

export default useMatch;