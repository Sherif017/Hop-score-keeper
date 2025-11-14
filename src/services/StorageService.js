import AsyncStorage from '@react-native-async-storage/async-storage';

const MATCHES_KEY = '@PadelScoreKeeper/matches';
const CURRENT_MATCH_KEY = '@PadelScoreKeeper/current_match';

export class StorageService {
  // Sauvegarder un match
  static async saveMatch(match) {
    try {
      const existingMatches = await this.getAllMatches();
      const matchIndex = existingMatches.findIndex((m) => m.id === match.id);

      if (matchIndex > -1) {
        // Mettre à jour le match existant
        existingMatches[matchIndex] = match;
      } else {
        // Ajouter un nouveau match
        existingMatches.push(match);
      }

      await AsyncStorage.setItem(MATCHES_KEY, JSON.stringify(existingMatches));
      console.log('✅ Match sauvegardé:', match.id, match.matchStatus);
      return match;
    } catch (error) {
      console.error('❌ Error saving match:', error);
      throw error;
    }
  }

  // Obtenir tous les matchs
  static async getAllMatches() {
    try {
      const matches = await AsyncStorage.getItem(MATCHES_KEY);
      return matches ? JSON.parse(matches) : [];
    } catch (error) {
      console.error('❌ Error getting matches:', error);
      return [];
    }
  }

  // Obtenir un match par ID
  static async getMatchById(matchId) {
    try {
      const matches = await this.getAllMatches();
      return matches.find((m) => m.id === matchId);
    } catch (error) {
      console.error('❌ Error getting match:', error);
      return null;
    }
  }

  // Supprimer un match
  static async deleteMatch(matchId) {
    try {
      const matches = await this.getAllMatches();
      const filteredMatches = matches.filter((m) => m.id !== matchId);
      await AsyncStorage.setItem(MATCHES_KEY, JSON.stringify(filteredMatches));
      console.log('✅ Match supprimé:', matchId);
    } catch (error) {
      console.error('❌ Error deleting match:', error);
      throw error;
    }
  }

  // Sauvegarder le match actuel
  static async saveCurrentMatch(match) {
    try {
      // S'assurer que le match est en cours
      if (match.matchStatus !== 'ongoing') {
        console.warn('⚠️ Tentative de sauvegarder un match non-ongoing:', match.matchStatus);
        await AsyncStorage.removeItem(CURRENT_MATCH_KEY);
        return;
      }
      
      await AsyncStorage.setItem(CURRENT_MATCH_KEY, JSON.stringify(match));
      console.log('✅ Current match sauvegardé:', match.id);
    } catch (error) {
      console.error('❌ Error saving current match:', error);
      throw error;
    }
  }

  // Récupérer le match actuel (SEULEMENT si en cours)
  static async getCurrentMatch() {
    try {
      const match = await AsyncStorage.getItem(CURRENT_MATCH_KEY);
      
      if (!match) {
        console.log('ℹ️ Aucun match courant trouvé');
        return null;
      }

      const parsedMatch = JSON.parse(match);
      console.log('ℹ️ Match trouvé:', parsedMatch.id, 'Status:', parsedMatch.matchStatus);

      // IMPORTANT: Retourner SEULEMENT si le match est "ongoing"
      if (parsedMatch && parsedMatch.matchStatus === 'ongoing') {
        console.log('✅ Match ongoing retourné');
        return parsedMatch;
      } else {
        console.log('⚠️ Match n\'est pas ongoing, suppression...');
        // Supprimer les matchs finished du current_match
        await AsyncStorage.removeItem(CURRENT_MATCH_KEY);
        return null;
      }
    } catch (error) {
      console.error('❌ Error getting current match:', error);
      return null;
    }
  }

  // Nettoyer le match actuel
  static async clearCurrentMatch() {
    try {
      console.log('🗑️  Suppression du match courant...');
      await AsyncStorage.removeItem(CURRENT_MATCH_KEY);
      
      // Vérifier que c'est bien supprimé
      const checkMatch = await AsyncStorage.getItem(CURRENT_MATCH_KEY);
      if (checkMatch === null) {
        console.log('✅ Match courant supprimé avec succès');
      } else {
        console.error('❌ ERREUR: Match courant n\'a pas été supprimé!');
      }
    } catch (error) {
      console.error('❌ Error clearing current match:', error);
      throw error;
    }
  }

  // Statistiques
  static async getStats() {
    try {
      const matches = await this.getAllMatches();
      const totalMatches = matches.length;
      const finishedMatches = matches.filter((m) => m.matchStatus === 'finished').length;

      return {
        totalMatches,
        finishedMatches,
        ongoingMatches: totalMatches - finishedMatches,
      };
    } catch (error) {
      console.error('❌ Error getting stats:', error);
      return { totalMatches: 0, finishedMatches: 0, ongoingMatches: 0 };
    }
  }
}

export default StorageService;