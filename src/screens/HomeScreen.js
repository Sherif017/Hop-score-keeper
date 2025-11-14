import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import StorageService from '../services/StorageService';

const HomeScreen = ({ navigation }) => {
  const [stats, setStats] = useState({ totalMatches: 0, finishedMatches: 0 });

  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [])
  );

  const loadStats = async () => {
    try {
      const data = await StorageService.getStats();
      setStats(data);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleNewMatch = () => {
    navigation.navigate('Game');
  };

  return (
    <ScrollView style={styles.container}>
      {/* Nouveau Match */}
      <TouchableOpacity
        style={styles.newMatchCard}
        onPress={handleNewMatch}
        activeOpacity={0.8}
      >
        <View style={styles.iconContainer}>
          <Icon name="add" size={40} color="#fff" />
        </View>
        <Text style={styles.newMatchTitle}>Nouveau Match</Text>
        <Text style={styles.newMatchSubtitle}>Commencer à compter</Text>
      </TouchableOpacity>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{stats.totalMatches}</Text>
          <Text style={styles.statLabel}>Matchs totaux</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{stats.finishedMatches}</Text>
          <Text style={styles.statLabel}>Matchs terminés</Text>
        </View>
      </View>

      {/* Infos */}
      <View style={styles.infoCard}>
        <Icon name="information-circle" size={24} color="#1B5E4C" />
        <Text style={styles.infoText}>
          HOP Score Keeper te permet de compter les matchs de padel en temps
          réel. Gère les points, les games et les sets automatiquement.
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  newMatchCard: {
    backgroundColor: '#1B5E4C',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  newMatchTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  newMatchSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1B5E4C',
  },
  statLabel: {
    fontSize: 12,
    color: '#999',
    marginTop: 8,
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});

export default HomeScreen;