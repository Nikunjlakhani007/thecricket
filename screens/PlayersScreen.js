import React, { useContext, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Dimensions,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

import { AuctionContext } from '../contexts/AuctionContext';
import PlayerCard from '../components/PlayerCard';

const { width } = Dimensions.get('window');

export default function PlayersScreen() {
  const { auctionState } = useContext(AuctionContext);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('name');
  const [showFilters, setShowFilters] = useState(false);

  const categories = ['All', 'Batsman', 'Bowler', 'All-rounder', 'Wicketkeeper'];
  const sortOptions = [
    { key: 'name', label: 'Name' },
    { key: 'price', label: 'Base Price' },
    { key: 'rating', label: 'Overall Rating' },
    { key: 'age', label: 'Age' },
  ];

  const getOverallRating = (player) => {
    const stats = player.stats;
    return Math.round(
      (stats.batting + stats.bowling + stats.fielding + stats.experience + stats.form) / 5,
    );
  };

  const filteredAndSortedPlayers = auctionState.players
    .filter((player) => {
      const matchesSearch =
        player.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        player.nationality.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || player.category === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'price':
          return b.basePrice - a.basePrice;
        case 'rating':
          return getOverallRating(b) - getOverallRating(a);
        case 'age':
          return a.age - b.age;
        default:
          return 0;
      }
    });

  const renderCategoryFilter = () => (
    <View style={styles.filterContainer}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
        {categories.map((category) => (
          <TouchableOpacity
            key={category}
            style={[
              styles.categoryButton,
              selectedCategory === category && styles.categoryButtonActive,
            ]}
            onPress={() => setSelectedCategory(category)}
          >
            <Text
              style={[
                styles.categoryText,
                selectedCategory === category && styles.categoryTextActive,
              ]}
            >
              {category}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderSortOptions = () => (
    <View style={styles.sortContainer}>
      <Text style={styles.sortLabel}>Sort by:</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.sortScroll}>
        {sortOptions.map((option) => (
          <TouchableOpacity
            key={option.key}
            style={[styles.sortButton, sortBy === option.key && styles.sortButtonActive]}
            onPress={() => setSortBy(option.key)}
          >
            <Text style={[styles.sortText, sortBy === option.key && styles.sortTextActive]}>
              {option.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderPlayerCard = ({ item, index }) => (
    <Animated.View
      style={[
        styles.playerWrapper,
        {
          marginLeft: index === 0 ? 20 : 0,
          transform: [
            {
              translateY: new Animated.Value(50).interpolate({
                inputRange: [0, 1],
                outputRange: [50, 0],
              }),
            },
          ],
        },
      ]}
    >
      <PlayerCard
        player={item}
        isActive={false}
        onPress={() => console.log('Player selected:', item.name)}
      />
    </Animated.View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient colors={['#0B1426', '#1a2332', '#0B1426']} style={styles.background}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>PLAYER MARKET</Text>
          <Text style={styles.subtitle}>Available Players</Text>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search players..."
            placeholderTextColor="#C0C8D4"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          <TouchableOpacity
            style={styles.filterToggle}
            onPress={() => setShowFilters(!showFilters)}
          >
            <Text style={styles.filterIcon}>⚙️</Text>
          </TouchableOpacity>
        </View>

        {/* Filters */}
        {showFilters && (
          <Animated.View style={styles.filtersContainer}>
            {renderCategoryFilter()}
            {renderSortOptions()}
          </Animated.View>
        )}

        {/* Results Summary */}
        <View style={styles.resultsContainer}>
          <Text style={styles.resultsText}>{filteredAndSortedPlayers.length} players found</Text>
        </View>

        {/* Players Grid */}
        <FlatList
          data={filteredAndSortedPlayers}
          renderItem={renderPlayerCard}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.playersList}
          ListEmptyComponent={() => (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No players found</Text>
              <Text style={styles.emptySubtext}>Try adjusting your search or filters</Text>
            </View>
          )}
        />

        {/* Player Stats Summary */}
        <View style={styles.statsContainer}>
          <Text style={styles.statsTitle}>Market Summary</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{auctionState.players.length}</Text>
              <Text style={styles.statLabel}>Total Players</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>
                {auctionState.players.filter((p) => p.status === 'Available').length}
              </Text>
              <Text style={styles.statLabel}>Available</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>
                {auctionState.players.filter((p) => p.status === 'Sold').length}
              </Text>
              <Text style={styles.statLabel}>Sold</Text>
            </View>
          </View>
        </View>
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginVertical: 15,
  },
  searchInput: {
    flex: 1,
    backgroundColor: 'rgba(192, 200, 212, 0.1)',
    color: '#FFFFFF',
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#00D4FF',
    fontFamily: 'Inter',
  },
  filterToggle: {
    width: 44,
    height: 44,
    backgroundColor: 'rgba(0, 212, 255, 0.2)',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
    borderWidth: 1,
    borderColor: '#00D4FF',
  },
  filterIcon: {
    fontSize: 18,
  },
  filtersContainer: {
    marginHorizontal: 20,
    marginBottom: 15,
  },
  filterContainer: {
    marginBottom: 15,
  },
  categoryScroll: {
    marginBottom: 10,
  },
  categoryButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(192, 200, 212, 0.1)',
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#C0C8D4',
  },
  categoryButtonActive: {
    backgroundColor: '#00D4FF',
    borderColor: '#00D4FF',
  },
  categoryText: {
    fontSize: 12,
    color: '#C0C8D4',
    fontFamily: 'Inter',
  },
  categoryTextActive: {
    color: '#0B1426',
    fontWeight: 'bold',
    fontFamily: 'Inter-Bold',
  },
  sortContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sortLabel: {
    fontSize: 12,
    color: '#C0C8D4',
    marginRight: 10,
    fontFamily: 'Inter',
  },
  sortScroll: {
    flex: 1,
  },
  sortButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    backgroundColor: 'rgba(192, 200, 212, 0.1)',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#C0C8D4',
  },
  sortButtonActive: {
    backgroundColor: '#FFB800',
    borderColor: '#FFB800',
  },
  sortText: {
    fontSize: 11,
    color: '#C0C8D4',
    fontFamily: 'Inter',
  },
  sortTextActive: {
    color: '#0B1426',
    fontWeight: 'bold',
    fontFamily: 'Inter-Bold',
  },
  resultsContainer: {
    marginHorizontal: 20,
    marginBottom: 10,
  },
  resultsText: {
    fontSize: 12,
    color: '#C0C8D4',
    fontFamily: 'Inter',
  },
  playersList: {
    paddingHorizontal: 0,
  },
  playerWrapper: {
    marginRight: 15,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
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
  statsContainer: {
    marginHorizontal: 20,
    marginTop: 20,
  },
  statsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 15,
    fontFamily: 'Inter-Bold',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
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
});
