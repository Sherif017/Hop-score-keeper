import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import StorageService from '../services/StorageService';

const HistoryScreen = ({ navigation }) => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      loadMatches();
    }, [])
  );

  const loadMatches = async () => {
    try {
      setLoading(true);
      const allMatches = await StorageService.getAllMatches();
      const sorted = allMatches.sort(
        (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
      );
      setMatches(sorted);
    } catch (error) {
      console.error('Error loading matches:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMatch = (matchId) => {
    Alert.alert('Supprimer le match?', 'Cette action ne peut pas être annulée', [
      {
        text: 'Annuler',
        onPress: () => {},
      },
      {
        text: 'Supprimer',
        onPress: async () => {
          await StorageService.deleteMatch(matchId);
          await loadMatches();
        },
        style: 'destructive',
      },
    ]);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return `Aujourd'hui à ${date.toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
      })}`;
    } else if (date.toDateString() === yesterday.toDateString()) {
      return `Hier à ${date.toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
      })}`;
    } else {
      return date.toLocaleDateString('fr-FR');
    }
  };

 const renderMatchItem = ({ item }) => {
  const isFinished = item.matchStatus === 'finished';
  const currentSet = item.currentSet;
  
  // Récupérer les scores finaux
  const p1Sets = item.player1.sets;
  const p2Sets = item.player2.sets;
  const p1Games = item.player1.games[currentSet] || 0;
  const p2Games = item.player2.games[currentSet] || 0;

  // Déterminer le gagnant basé sur les sets, puis les games
  let winner = null;
  if (p1Sets > p2Sets) {
    winner = 1;
  } else if (p2Sets > p1Sets) {
    winner = 2;
  } else if (p1Sets === p2Sets && p1Games > p2Games) {
    winner = 1;
  } else if (p1Sets === p2Sets && p2Games > p1Games) {
    winner = 2;
  }

  return (
    <View style={styles.matchCard}>
      <View style={styles.matchContent}>
        {/* Score Section */}
        <View style={styles.scoreSection}>
          <View style={styles.playerResult}>
            <View style={styles.playerHeader}>
              <Text style={styles.playerName}>{item.player1.name}</Text>
              {winner === 1 && <Icon name="trophy" size={16} color="#FF6B4A" />}
            </View>
            <View style={styles.scoreRow}>
              <Text style={[
                styles.setScore,
                winner === 1 && styles.winnerText,
              ]}>
                {p1Sets}
              </Text>
              <Text style={styles.scoreLabel}>sets</Text>
            </View>
            <View style={styles.scoreRow}>
              <Text style={styles.gameScore}>{p1Games}</Text>
              <Text style={styles.scoreLabel}>games</Text>
            </View>
          </View>
          <Text style={styles.divider}>-</Text>
          <View style={styles.playerResult}>
            <View style={styles.playerHeader}>
              <Text style={styles.playerName}>{item.player2.name}</Text>
              {winner === 2 && <Icon name="trophy" size={16} color="#FF6B4A" />}
            </View>
            <View style={styles.scoreRow}>
              <Text style={[
                styles.setScore,
                winner === 2 && styles.winnerText,
              ]}>
                {p2Sets}
              </Text>
              <Text style={styles.scoreLabel}>sets</Text>
            </View>
            <View style={styles.scoreRow}>
              <Text style={styles.gameScore}>{p2Games}</Text>
              <Text style={styles.scoreLabel}>games</Text>
            </View>
          </View>
        </View>

        {/* Info Section */}
        <View style={styles.infoSection}>
          <View style={styles.infoBadge}>
            <Icon
              name={isFinished ? 'checkmark-circle' : 'time'}
              size={14}
              color={isFinished ? '#4CAF50' : '#FFC107'}
            />
            <Text style={styles.infoBadgeText}>
              {isFinished ? 'Terminé' : 'En cours'}
            </Text>
          </View>
          <Text style={styles.dateText}>{formatDate(item.updatedAt)}</Text>
        </View>

        {/* Mode Badge */}
        <View style={styles.modeBadge}>
          <Text style={styles.modeText}>
            {item.mode === 'double' ? '🔴 Double' : '🟢 Solo'}
          </Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleDeleteMatch(item.id)}
      >
        <Icon name="trash" size={20} color="#FF6B4A" />
      </TouchableOpacity>
    </View>
  );
};

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContainer}>
          <Text style={styles.loadingText}>Chargement...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {matches.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Icon name="document-text-outline" size={48} color="#ccc" />
          <Text style={styles.emptyText}>Aucun match</Text>
          <Text style={styles.emptySubtext}>
            Vos matchs apparaîtront ici
          </Text>
        </View>
      ) : (
        <FlatList
          data={matches}
          renderItem={renderMatchItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#999',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#999',
    marginTop: 12,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#ccc',
    marginTop: 6,
  },
  listContainer: {
    padding: 12,
    gap: 12,
  },
  matchCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  matchContent: {
    flex: 1,
    gap: 12,
  },
  scoreSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  playerResult: {
    flex: 1,
    alignItems: 'center',
  },
  playerName: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
  },
  setScore: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1B5E4C',
  },
  winnerText: {
    color: '#FF6B4A',
  },
  divider: {
    fontSize: 16,
    color: '#ccc',
    marginHorizontal: 8,
  },
  infoSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: '#f5f5f5',
    borderRadius: 6,
  },
  infoBadgeText: {
    fontSize: 12,
    color: '#666',
  },
  dateText: {
    fontSize: 12,
    color: '#999',
  },
  deleteButton: {
    padding: 8,
    marginLeft: 12,
  },
  scoreRow: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 4,
},
gameScore: {
  fontSize: 14,
  fontWeight: 'bold',
  color: '#1B5E4C',
},
modeBadge: {
  marginTop: 8,
  paddingHorizontal: 8,
  paddingVertical: 4,
  backgroundColor: '#f0f0f0',
  borderRadius: 6,
  alignSelf: 'flex-start',
},
modeText: {
  fontSize: 11,
  color: '#666',
  fontWeight: '600',
},
playerHeader: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 6,
},
});

export default HistoryScreen;