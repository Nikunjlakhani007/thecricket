import React, { useContext, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Dimensions,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

import { AuctionContext } from '../contexts/AuctionContext';

const { width } = Dimensions.get('window');

export default function TeamsScreen() {
  const { auctionState } = useContext(AuctionContext);
  const [selectedTeam, setSelectedTeam] = useState(auctionState.teams[0]);
  const [activeTab, setActiveTab] = useState('overview');

  const calculateTeamStrength = (team) => {
    if (team.players.length === 0) return 0;

    const totalRating = team.players.reduce((sum, player) => {
      const stats = player.stats;
      const playerRating =
        (stats.batting + stats.bowling + stats.fielding + stats.experience + stats.form) / 5;
      return sum + playerRating;
    }, 0);

    return Math.round(totalRating / team.players.length);
  };

  const getTeamBalance = (team) => {
    const categories = { Batsman: 0, Bowler: 0, 'All-rounder': 0, Wicketkeeper: 0 };
    team.players.forEach((player) => {
      categories[player.category]++;
    });
    return categories;
  };

  const renderTeamSelector = () => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.teamSelector}>
      {auctionState.teams.map((team) => (
        <TouchableOpacity
          key={team.id}
          style={[styles.teamTab, selectedTeam.id === team.id && styles.teamTabActive]}
          onPress={() => setSelectedTeam(team)}
        >
          <Text
            style={[styles.teamTabText, selectedTeam.id === team.id && styles.teamTabTextActive]}
          >
            {team.name}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  const renderTabButtons = () => (
    <View style={styles.tabContainer}>
      {['overview', 'players', 'budget'].map((tab) => (
        <TouchableOpacity
          key={tab}
          style={[styles.tabButton, activeTab === tab && styles.tabButtonActive]}
          onPress={() => setActiveTab(tab)}
        >
          <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderOverview = () => {
    const teamStrength = calculateTeamStrength(selectedTeam);
    const balance = getTeamBalance(selectedTeam);
    const budgetUsage = (selectedTeam.totalSpent / selectedTeam.budget) * 100;

    return (
      <ScrollView style={styles.contentContainer}>
        {/* Team Stats */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{selectedTeam.players.length}</Text>
            <Text style={styles.statLabel}>Players</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{teamStrength}</Text>
            <Text style={styles.statLabel}>Team Strength</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{selectedTeam.remainingSlots}</Text>
            <Text style={styles.statLabel}>Slots Left</Text>
          </View>
        </View>

        {/* Budget Overview */}
        <View style={styles.budgetCard}>
          <Text style={styles.cardTitle}>Budget Overview</Text>
          <View style={styles.budgetInfo}>
            <View style={styles.budgetItem}>
              <Text style={styles.budgetLabel}>Total Budget</Text>
              <Text style={styles.budgetValue}>₹{selectedTeam.budget}L</Text>
            </View>
            <View style={styles.budgetItem}>
              <Text style={styles.budgetLabel}>Spent</Text>
              <Text style={styles.budgetValue}>₹{selectedTeam.totalSpent}L</Text>
            </View>
            <View style={styles.budgetItem}>
              <Text style={styles.budgetLabel}>Remaining</Text>
              <Text style={styles.budgetValue}>
                ₹{selectedTeam.budget - selectedTeam.totalSpent}L
              </Text>
            </View>
          </View>
          <View style={styles.progressContainer}>
            <View style={styles.progressBackground}>
              <View style={[styles.progressBar, { width: `${budgetUsage}%` }]} />
            </View>
            <Text style={styles.progressText}>{budgetUsage.toFixed(1)}% used</Text>
          </View>
        </View>

        {/* Team Balance */}
        <View style={styles.balanceCard}>
          <Text style={styles.cardTitle}>Team Balance</Text>
          <View style={styles.balanceGrid}>
            {Object.entries(balance).map(([category, count]) => (
              <View key={category} style={styles.balanceItem}>
                <Text style={styles.balanceCategory}>{category}</Text>
                <Text style={styles.balanceCount}>{count}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    );
  };

  const renderPlayers = () => (
    <ScrollView style={styles.contentContainer}>
      {selectedTeam.players.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No players in this team yet</Text>
          <Text style={styles.emptySubtext}>Start bidding to build your squad</Text>
        </View>
      ) : (
        <View style={styles.playersGrid}>
          {selectedTeam.players.map((player, index) => (
            <View key={player.id} style={styles.playerCard}>
              <View style={styles.playerHeader}>
                <Text style={styles.playerName} numberOfLines={1}>
                  {player.name}
                </Text>
                <Text style={styles.playerPrice}>₹{player.currentPrice || player.basePrice}L</Text>
              </View>
              <Text style={styles.playerCategory}>{player.category}</Text>
              <View style={styles.playerStats}>
                <View style={styles.statRow}>
                  <Text style={styles.statLabel}>BAT</Text>
                  <Text style={styles.statValue}>{player.stats.batting}</Text>
                </View>
                <View style={styles.statRow}>
                  <Text style={styles.statLabel}>BOWL</Text>
                  <Text style={styles.statValue}>{player.stats.bowling}</Text>
                </View>
                <View style={styles.statRow}>
                  <Text style={styles.statLabel}>FLD</Text>
                  <Text style={styles.statValue}>{player.stats.fielding}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );

  const renderBudget = () => {
    const allTeams = auctionState.teams.sort((a, b) => b.totalSpent - a.totalSpent);

    return (
      <ScrollView style={styles.contentContainer}>
        <View style={styles.budgetComparison}>
          <Text style={styles.cardTitle}>Budget Comparison</Text>
          {allTeams.map((team, index) => {
            const usage = (team.totalSpent / team.budget) * 100;
            const isSelected = team.id === selectedTeam.id;

            return (
              <View
                key={team.id}
                style={[styles.budgetTeam, isSelected && styles.budgetTeamSelected]}
              >
                <View style={styles.budgetTeamHeader}>
                  <Text style={styles.budgetTeamName}>
                    {index + 1}. {team.name}
                  </Text>
                  <Text style={styles.budgetTeamSpent}>₹{team.totalSpent}L</Text>
                </View>
                <View style={styles.budgetTeamProgress}>
                  <View style={styles.progressBackground}>
                    <View style={[styles.progressBar, { width: `${usage}%` }]} />
                  </View>
                  <Text style={styles.budgetTeamUsage}>{usage.toFixed(1)}%</Text>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient colors={['#0B1426', '#1a2332', '#0B1426']} style={styles.background}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>TEAM MANAGEMENT</Text>
          <Text style={styles.subtitle}>Squad Overview & Budget</Text>
        </View>

        {/* Team Selector */}
        {renderTeamSelector()}

        {/* Tab Navigation */}
        {renderTabButtons()}

        {/* Content */}
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'players' && renderPlayers()}
        {activeTab === 'budget' && renderBudget()}
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    flex: 1,
  },
  header: {
    paddingTop: 20,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#00D4FF',
    fontFamily: 'Orbitron',
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 14,
    color: '#C0C8D4',
    marginTop: 5,
    fontFamily: 'Inter',
  },
  teamSelector: {
    marginHorizontal: 20,
    marginVertical: 15,
  },
  teamTab: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: 'rgba(192, 200, 212, 0.1)',
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#C0C8D4',
  },
  teamTabActive: {
    backgroundColor: '#00D4FF',
    borderColor: '#00D4FF',
  },
  teamTabText: {
    fontSize: 14,
    color: '#C0C8D4',
    fontFamily: 'Inter',
  },
  teamTabTextActive: {
    color: '#0B1426',
    fontWeight: 'bold',
    fontFamily: 'Inter-Bold',
  },
  tabContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 20,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: 'rgba(192, 200, 212, 0.1)',
    marginHorizontal: 5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#C0C8D4',
  },
  tabButtonActive: {
    backgroundColor: '#00D4FF',
    borderColor: '#00D4FF',
  },
  tabText: {
    fontSize: 14,
    color: '#C0C8D4',
    fontFamily: 'Inter',
  },
  tabTextActive: {
    color: '#0B1426',
    fontWeight: 'bold',
    fontFamily: 'Inter-Bold',
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(0, 212, 255, 0.1)',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginHorizontal: 5,
    borderWidth: 1,
    borderColor: '#00D4FF',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#00D4FF',
    fontFamily: 'JetBrains',
  },
  statLabel: {
    fontSize: 12,
    color: '#C0C8D4',
    marginTop: 5,
    fontFamily: 'Inter',
  },
  budgetCard: {
    backgroundColor: 'rgba(192, 200, 212, 0.1)',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#C0C8D4',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 15,
    fontFamily: 'Inter-Bold',
  },
  budgetInfo: {
    marginBottom: 15,
  },
  budgetItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  budgetLabel: {
    fontSize: 14,
    color: '#C0C8D4',
    fontFamily: 'Inter',
  },
  budgetValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontFamily: 'Inter-Bold',
  },
  progressContainer: {
    marginTop: 10,
  },
  progressBackground: {
    height: 8,
    backgroundColor: 'rgba(192, 200, 212, 0.2)',
    borderRadius: 4,
    marginBottom: 5,
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#00FF88',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: '#C0C8D4',
    textAlign: 'center',
    fontFamily: 'Inter',
  },
  balanceCard: {
    backgroundColor: 'rgba(192, 200, 212, 0.1)',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#C0C8D4',
  },
  balanceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  balanceItem: {
    width: '48%',
    backgroundColor: 'rgba(0, 212, 255, 0.1)',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#00D4FF',
  },
  balanceCategory: {
    fontSize: 12,
    color: '#C0C8D4',
    marginBottom: 5,
    fontFamily: 'Inter',
  },
  balanceCount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#00D4FF',
    fontFamily: 'JetBrains',
  },
  playersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  playerCard: {
    width: '48%',
    backgroundColor: 'rgba(192, 200, 212, 0.1)',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#C0C8D4',
  },
  playerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  playerName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
    flex: 1,
    fontFamily: 'Inter-Bold',
  },
  playerPrice: {
    fontSize: 12,
    color: '#00FF88',
    fontFamily: 'JetBrains',
  },
  playerCategory: {
    fontSize: 12,
    color: '#FFB800',
    marginBottom: 10,
    fontFamily: 'Inter',
  },
  playerStats: {
    marginTop: 5,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 3,
  },
  statLabel: {
    fontSize: 10,
    color: '#C0C8D4',
    fontFamily: 'Inter',
  },
  statValue: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#00D4FF',
    fontFamily: 'JetBrains',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
    fontFamily: 'Inter-Bold',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#C0C8D4',
    textAlign: 'center',
    fontFamily: 'Inter',
  },
  budgetComparison: {
    backgroundColor: 'rgba(192, 200, 212, 0.1)',
    borderRadius: 15,
    padding: 20,
    borderWidth: 1,
    borderColor: '#C0C8D4',
  },
  budgetTeam: {
    marginBottom: 15,
    padding: 15,
    borderRadius: 10,
    backgroundColor: 'rgba(0, 212, 255, 0.05)',
  },
  budgetTeamSelected: {
    backgroundColor: 'rgba(0, 212, 255, 0.2)',
    borderWidth: 1,
    borderColor: '#00D4FF',
  },
  budgetTeamHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  budgetTeamName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontFamily: 'Inter-Bold',
  },
  budgetTeamSpent: {
    fontSize: 14,
    color: '#00FF88',
    fontFamily: 'JetBrains',
  },
  budgetTeamProgress: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  budgetTeamUsage: {
    fontSize: 12,
    color: '#C0C8D4',
    marginLeft: 10,
    fontFamily: 'Inter',
  },
});
