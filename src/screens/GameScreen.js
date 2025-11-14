import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import useMatch from '../hooks/useMatch';
import StorageService from '../services/StorageService';

const GameScreen = ({ navigation }) => {
  const [matchStarted, setMatchStarted] = useState(false);
  const [currentMatchId, setCurrentMatchId] = useState(null);
  const { match, formattedMatch, createMatch, addPoint, undoPoint } = useMatch(currentMatchId);

  // Au montage et quand on revient à cet écran
  useEffect(() => {
    checkIfMatchExists();
    
    const unsubscribe = navigation.addListener('focus', () => {
      checkIfMatchExists();
    });

    return unsubscribe;
  }, [navigation]);

  const checkIfMatchExists = async () => {
    try {
      const existingMatch = await StorageService.getCurrentMatch();
      
      if (existingMatch && existingMatch.matchStatus === 'ongoing') {
        console.log('✅ Match existe et est ongoing');
        setMatchStarted(true);
        setCurrentMatchId(existingMatch.id);
      } else {
        console.log('❌ Pas de match ongoing');
        setMatchStarted(false);
        setCurrentMatchId(null);
      }
    } catch (error) {
      console.error('Erreur checkIfMatchExists:', error);
      setMatchStarted(false);
      setCurrentMatchId(null);
    }
  };

  const handleStartMatch = () => {
    Alert.alert(
      'Choix du mode',
      'Voulez-vous jouer en solo ou en double?',
      [
        {
          text: 'Solo',
          onPress: () => promptPlayerNames('solo'),
        },
        {
          text: 'Double',
          onPress: () => promptPlayerNames('double'),
        },
      ]
    );
  };

  const promptPlayerNames = (mode) => {
    if (mode === 'double') {
      promptDoubleTeams();
    } else {
      promptSoloPlayers();
    }
  };

  const promptSoloPlayers = () => {
    Alert.prompt(
      'Joueur 1',
      'Entrez le nom du premier joueur',
      [
        {
          text: 'Annuler',
          onPress: () => {},
          style: 'cancel',
        },
        {
          text: 'Suivant',
          onPress: (player1) => {
            if (player1) {
              Alert.prompt(
                'Joueur 2',
                'Entrez le nom du deuxième joueur',
                [
                  {
                    text: 'Annuler',
                    onPress: () => {},
                    style: 'cancel',
                  },
                  {
                    text: 'Créer',
                    onPress: async (player2) => {
                      if (player2) {
                        const newMatch = await createMatch(player1, player2, 'solo');
                        setCurrentMatchId(newMatch.id);
                        setMatchStarted(true);
                      }
                    },
                  },
                ]
              );
            }
          },
        },
      ]
    );
  };

  const promptDoubleTeams = () => {
    Alert.prompt(
      'Joueur 1 - Équipe A',
      'Entrez le nom du premier joueur',
      [
        {
          text: 'Annuler',
          onPress: () => {},
          style: 'cancel',
        },
        {
          text: 'Suivant',
          onPress: (p1) => {
            if (p1) {
              Alert.prompt(
                'Joueur 2 - Équipe A',
                'Entrez le nom du deuxième joueur',
                [
                  {
                    text: 'Annuler',
                    onPress: () => {},
                    style: 'cancel',
                  },
                  {
                    text: 'Suivant',
                    onPress: (p2) => {
                      if (p2) {
                        Alert.prompt(
                          'Joueur 1 - Équipe B',
                          'Entrez le nom du premier joueur',
                          [
                            {
                              text: 'Annuler',
                              onPress: () => {},
                              style: 'cancel',
                            },
                            {
                              text: 'Suivant',
                              onPress: (p3) => {
                                if (p3) {
                                  Alert.prompt(
                                    'Joueur 2 - Équipe B',
                                    'Entrez le nom du deuxième joueur',
                                    [
                                      {
                                        text: 'Annuler',
                                        onPress: () => {},
                                        style: 'cancel',
                                      },
                                      {
                                        text: 'Créer',
                                        onPress: async (p4) => {
                                          if (p4) {
                                            const equipeA = `${p1} & ${p2}`;
                                            const equipeB = `${p3} & ${p4}`;
                                            const newMatch = await createMatch(equipeA, equipeB, 'double');
                                            setCurrentMatchId(newMatch.id);
                                            setMatchStarted(true);
                                          }
                                        },
                                      },
                                    ]
                                  );
                                }
                              },
                            },
                          ]
                        );
                      }
                    },
                  },
                ]
              );
            }
          },
        },
      ]
    );
  };

  const handleEndMatch = async () => {
    Alert.alert('Terminer le match?', 'Cette action ne peut pas être annulée', [
      {
        text: 'Annuler',
        onPress: () => {},
      },
      {
        text: 'Terminer',
        onPress: async () => {
          if (match) {
            let winner = null;
            if (match.player1.sets > match.player2.sets) {
              winner = 1;
            } else if (match.player2.sets > match.player1.sets) {
              winner = 2;
            }

            const finishedMatch = {
              ...match,
              matchStatus: 'finished',
              winner: winner,
              updatedAt: new Date().toISOString(),
            };

            // Sauvegarder le match terminé
            await StorageService.saveMatch(finishedMatch);
            
            // Supprimer le match courant
            await StorageService.clearCurrentMatch();
            
            // Réinitialiser l'état LOCAL
            setCurrentMatchId(null);
            setMatchStarted(false);
            
            // Naviguer vers History
            navigation.navigate('History');
          }
        },
      },
    ]);
  };

  // ========== AFFICHAGE ==========
  
  // État 1: Pas de match (affiche "Match")
  if (!matchStarted) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyContainer}>
          <Icon name="trophy-outline" size={64} color="#ccc" />
          <Text style={styles.emptyText}>Pas de match</Text>
          <TouchableOpacity
            style={styles.startButton}
            onPress={handleStartMatch}
          >
            <Text style={styles.startButtonText}>Commencer un match</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // État 2: Match en cours (affiche les scores)
  if (!match || !formattedMatch) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyContainer}>
          <Text style={styles.loadingText}>Chargement...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const p1 = formattedMatch.player1;
  const p2 = formattedMatch.player2;
  const currentSet = formattedMatch.currentSet;
  const pointsDisplay = formattedMatch.pointsDisplay;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.modeLabel}>
          {formattedMatch.mode === 'double' ? '🔴 Double' : '🟢 Solo'}
        </Text>
        <Text style={styles.setInfo}>
          Set {currentSet + 1} • Jeu {formattedMatch.currentGames.p1}-
          {formattedMatch.currentGames.p2}
        </Text>
      </View>

      <TouchableOpacity
        style={[styles.playerSection, styles.player1]}
        onPress={() => addPoint(1)}
        activeOpacity={0.7}
      >
        <Text style={styles.playerName}>{p1.name}</Text>
        <View style={styles.setContainer}>
          <Text style={styles.setScore}>{p1.sets}</Text>
          <Text style={styles.setLabel}>Sets</Text>
        </View>
        <View style={styles.gamesContainer}>
          {p1.games.map((games, idx) => (
            <Text key={idx} style={styles.gamesScore}>
              {games}
            </Text>
          ))}
        </View>
        <Text style={styles.pointsScore}>{pointsDisplay.p1}</Text>
        <View style={styles.scoreButtons}>
          <TouchableOpacity
            style={styles.plusButton}
            onPress={() => addPoint(1)}
          >
            <Text style={styles.buttonText}>+1</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.minusButton}
            onPress={undoPoint}
          >
            <Text style={styles.buttonText}>-</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>

      <View style={styles.divider} />

      <TouchableOpacity
        style={[styles.playerSection, styles.player2]}
        onPress={() => addPoint(2)}
        activeOpacity={0.7}
      >
        <Text style={styles.pointsScore}>{pointsDisplay.p2}</Text>
        <View style={styles.scoreButtons}>
          <TouchableOpacity
            style={styles.minusButton}
            onPress={undoPoint}
          >
            <Text style={styles.buttonText}>-</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.plusButton}
            onPress={() => addPoint(2)}
          >
            <Text style={styles.buttonText}>+1</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.gamesContainer}>
          {p2.games.map((games, idx) => (
            <Text key={idx} style={styles.gamesScore}>
              {games}
            </Text>
          ))}
        </View>
        <View style={styles.setContainer}>
          <Text style={styles.setScore}>{p2.sets}</Text>
          <Text style={styles.setLabel}>Sets</Text>
        </View>
        <Text style={styles.playerName}>{p2.name}</Text>
      </TouchableOpacity>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={handleStartMatch}
        >
          <Icon name="add" size={24} color="#fff" />
          <Text style={styles.actionButtonText}>Nouveau</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.endButton]}
          onPress={handleEndMatch}
        >
          <Icon name="stop" size={24} color="#fff" />
          <Text style={styles.actionButtonText}>Terminer</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1B5E4C',
  },
  header: {
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    borderBottomWidth: 1,
  },
  modeLabel: {
    color: '#fff',
    fontSize: 12,
    opacity: 0.7,
    marginBottom: 4,
  },
  setInfo: {
    color: '#fff',
    fontSize: 14,
    opacity: 0.8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.6)',
    marginTop: 12,
  },
  loadingText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.6)',
  },
  startButton: {
    marginTop: 24,
    backgroundColor: '#FF6B4A',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 8,
  },
  startButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  playerSection: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 8,
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  player1: {
    backgroundColor: '#1B5E4C',
  },
  player2: {
    backgroundColor: '#1B5E4C',
  },
  playerName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  setContainer: {
    alignItems: 'center',
  },
  setScore: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  setLabel: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 12,
  },
  gamesContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  gamesScore: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
  },
  pointsScore: {
    color: '#fff',
    fontSize: 64,
    fontWeight: '700',
  },
  scoreButtons: {
    flexDirection: 'row',
    gap: 16,
  },
  plusButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FF6B4A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  minusButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#FF6B4A',
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  endButton: {
    backgroundColor: '#d64128',
  },
  actionButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});

export default GameScreen;