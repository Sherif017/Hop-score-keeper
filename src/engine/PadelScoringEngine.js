/**
 * Logique du scoring au Padel
 * Points: 0 → 15 → 30 → 40 → Jeu (avec gestion du deuce)
 * Games: Premier à 6 games gagne le set (avec avance de 2)
 * Sets: Généralement 2 sets gagnants
 */

export class PadelScoringEngine {
  // Points en ordre
  static POINTS = [0, 15, 30, 40];
  static ADVANTAGE = 'AD';
  static GAME = 'GAME';

  // État initial d'un match
 // État initial d'un match
static createMatch(player1Name, player2Name, mode = 'solo') {
  return {
    id: Date.now().toString(),
    mode: mode, // 'solo' ou 'double'
    player1: {
      name: player1Name,
      sets: 0,
      games: [0],
      points: 0,
    },
    player2: {
      name: player2Name,
      sets: 0,
      games: [0],
      points: 0,
    },
    currentSet: 0,
    matchStatus: 'ongoing', // ongoing, finished
    winner: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

  // Convertir points numériques en affichage
  static formatPoints(points) {
    if (points < 4) {
      return this.POINTS[points];
    }
    return points; // Pour deuce/advantage
  }

  // Vérifier si c'est un deuce (40-40)
  static isDeuce(p1Points, p2Points) {
    return p1Points >= 3 && p2Points >= 3 && p1Points === p2Points;
  }

  // Vérifier si c'est un avantage
  static isAdvantage(p1Points, p2Points) {
    return p1Points >= 3 && p2Points >= 3 && p1Points !== p2Points;
  }

  // Obtenir l'affichage des points (0, 15, 30, 40, AD, ou display personnalisé)
  static getPointsDisplay(p1Points, p2Points) {
    if (this.isDeuce(p1Points, p2Points)) {
      return { p1: 'DEUCE', p2: 'DEUCE' };
    }

    if (this.isAdvantage(p1Points, p2Points)) {
      if (p1Points > p2Points) {
        return { p1: 'AD', p2: '40' };
      } else {
        return { p1: '40', p2: 'AD' };
      }
    }

    return {
      p1: this.formatPoints(p1Points),
      p2: this.formatPoints(p2Points),
    };
  }

  // Incrémenter le score d'un joueur
  static addPoint(match, playerNumber) {
    const updatedMatch = JSON.parse(JSON.stringify(match)); // Deep copy
    const currentSet = updatedMatch.currentSet;

    if (playerNumber === 1) {
      updatedMatch.player1.points += 1;
    } else {
      updatedMatch.player2.points += 1;
    }

    // Vérifier si quelqu'un gagne le jeu
    const { gameWinner, newMatch } = this.checkGameWinner(updatedMatch);

    if (gameWinner) {
      return this.endGame(newMatch, gameWinner);
    }

    return updatedMatch;
  }

  // Vérifier qui gagne le jeu
  static checkGameWinner(match) {
    const p1Points = match.player1.points;
    const p2Points = match.player2.points;

    // Besoin de 4 points et 2 points d'avance
    if (p1Points >= 4 && p1Points - p2Points >= 2) {
      return { gameWinner: 1, newMatch: match };
    }
    if (p2Points >= 4 && p2Points - p1Points >= 2) {
      return { gameWinner: 2, newMatch: match };
    }

    return { gameWinner: null, newMatch: match };
  }

  // Terminer un jeu et passer au suivant
  static endGame(match, winnerNumber) {
    const updatedMatch = JSON.parse(JSON.stringify(match));
    const currentSet = updatedMatch.currentSet;

    // Incrémenter les games du gagnant
    if (winnerNumber === 1) {
      updatedMatch.player1.games[currentSet] += 1;
    } else {
      updatedMatch.player2.games[currentSet] += 1;
    }

    // Réinitialiser les points pour le prochain jeu
    updatedMatch.player1.points = 0;
    updatedMatch.player2.points = 0;

    // Vérifier si quelqu'un gagne le set
    const { setWinner, finalMatch } = this.checkSetWinner(updatedMatch);

    if (setWinner) {
      return this.endSet(finalMatch, setWinner);
    }

    updatedMatch.updatedAt = new Date().toISOString();
    return updatedMatch;
  }

  // Vérifier qui gagne le set
  static checkSetWinner(match) {
    const currentSet = match.currentSet;
    const p1Games = match.player1.games[currentSet];
    const p2Games = match.player2.games[currentSet];

    // Besoin de 6 games et 2 de différence (ou 7-5)
    if (p1Games >= 6 && p1Games - p2Games >= 2) {
      return { setWinner: 1, finalMatch: match };
    }
    if (p2Games >= 6 && p2Games - p1Games >= 2) {
      return { setWinner: 2, finalMatch: match };
    }

    return { setWinner: null, finalMatch: match };
  }

  // Terminer un set
  static endSet(match, winnerNumber) {
    const updatedMatch = JSON.parse(JSON.stringify(match));

    if (winnerNumber === 1) {
      updatedMatch.player1.sets += 1;
    } else {
      updatedMatch.player2.sets += 1;
    }

    // Vérifier si le match est terminé (2 sets gagnants)
    if (updatedMatch.player1.sets === 2) {
      updatedMatch.matchStatus = 'finished';
      updatedMatch.winner = 1;
    } else if (updatedMatch.player2.sets === 2) {
      updatedMatch.matchStatus = 'finished';
      updatedMatch.winner = 2;
    } else {
      // Commencer le prochain set
      updatedMatch.currentSet += 1;
      updatedMatch.player1.games[updatedMatch.currentSet] = 0;
      updatedMatch.player2.games[updatedMatch.currentSet] = 0;
      updatedMatch.player1.points = 0;
      updatedMatch.player2.points = 0;
    }

    updatedMatch.updatedAt = new Date().toISOString();
    return updatedMatch;
  }

  // Annuler le dernier point
  static undoLastPoint(match) {
    if (match.player1.points === 0 && match.player2.points === 0) {
      // Impossible d'annuler, on est au début du jeu
      return match;
    }

    const updatedMatch = JSON.parse(JSON.stringify(match));

    if (updatedMatch.player1.points > updatedMatch.player2.points) {
      updatedMatch.player1.points -= 1;
    } else if (updatedMatch.player2.points > updatedMatch.player1.points) {
      updatedMatch.player2.points -= 1;
    } else {
      // Même nombre de points, annuler le dernier
      updatedMatch.player1.points -= 1;
    }

    return updatedMatch;
  }
}

export default PadelScoringEngine;