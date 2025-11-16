import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Image,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

export default function PlayerCard({ player, isActive, onPress, onLongPress }) {
  const [scaleAnim] = useState(new Animated.Value(1));
  const [pressed, setPressed] = useState(false);

  const handlePressIn = () => {
    setPressed(true);
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    setPressed(false);
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'Batsman':
        return '#00FF88';
      case 'Bowler':
        return '#FFB800';
      case 'All-rounder':
        return '#00D4FF';
      case 'Wicketkeeper':
        return '#FF6B6B';
      default:
        return '#C0C8D4';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Available':
        return '#00FF88';
      case 'Auctioning':
        return '#FFB800';
      case 'Sold':
        return '#FF4444';
      default:
        return '#C0C8D4';
    }
  };

  return (
    <Animated.View
      style={[
        styles.container,
        { transform: [{ scale: scaleAnim }] },
        isActive && styles.activeContainer,
      ]}
    >
      <TouchableOpacity
        onPress={onPress}
        onLongPress={onLongPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.9}
        style={styles.touchable}
      >
        <LinearGradient
          colors={[
            'rgba(192, 200, 212, 0.1)',
            'rgba(192, 200, 212, 0.05)',
            'rgba(0, 212, 255, 0.1)',
          ]}
          style={[styles.card, { borderColor: getCategoryColor(player.category) }]}
        >
          {/* Player Image */}
          <View style={styles.imageContainer}>
            <Image source={{ uri: player.photo }} style={styles.playerImage} resizeMode="cover" />
            <View
              style={[styles.categoryBadge, { backgroundColor: getCategoryColor(player.category) }]}
            >
              <Text style={styles.categoryText}>{player.category}</Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(player.status) }]}>
              <Text style={styles.statusText}>{player.status}</Text>
            </View>
          </View>

          {/* Player Info */}
          <View style={styles.infoContainer}>
            <Text style={styles.playerName} numberOfLines={1}>
              {player.name}
            </Text>
            <Text style={styles.nationality}>
              {player.nationality} • Age {player.age}
            </Text>

            {/* Price Information */}
            <View style={styles.priceContainer}>
              <Text style={styles.basePriceLabel}>Base Price:</Text>
              <Text style={styles.basePrice}>₹{player.basePrice}L</Text>
            </View>

            {player.currentPrice > 0 && (
              <View style={styles.currentPriceContainer}>
                <Text style={styles.currentPriceLabel}>Current Bid:</Text>
                <Text style={styles.currentPrice}>₹{player.currentPrice}L</Text>
              </View>
            )}

            {/* Stats Preview */}
            <View style={styles.statsPreview}>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>BAT</Text>
                <Text style={[styles.statValue, { color: getCategoryColor('Batsman') }]}>
                  {player.stats.batting}
                </Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>BOWL</Text>
                <Text style={[styles.statValue, { color: getCategoryColor('Bowler') }]}>
                  {player.stats.bowling}
                </Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>FLD</Text>
                <Text style={[styles.statValue, { color: getCategoryColor('All-rounder') }]}>
                  {player.stats.fielding}
                </Text>
              </View>
            </View>
          </View>

          {/* Action Indicator */}
          {isActive && (
            <View style={styles.actionIndicator}>
              <View style={styles.pulseDot} />
              <Text style={styles.actionText}>LIVE</Text>
            </View>
          )}
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: width * 0.8,
    marginVertical: 10,
  },
  activeContainer: {
    width: width * 0.9,
    shadowColor: '#00D4FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 10,
  },
  touchable: {
    borderRadius: 15,
    overflow: 'hidden',
  },
  card: {
    borderRadius: 15,
    borderWidth: 1,
    padding: 15,
    position: 'relative',
  },
  imageContainer: {
    position: 'relative',
    marginBottom: 12,
  },
  playerImage: {
    width: '100%',
    height: 120,
    borderRadius: 10,
  },
  categoryBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#0B1426',
    fontFamily: 'Inter-Bold',
  },
  statusBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#0B1426',
    fontFamily: 'Inter-Bold',
  },
  infoContainer: {
    flex: 1,
  },
  playerName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
    fontFamily: 'Inter-Bold',
  },
  nationality: {
    fontSize: 12,
    color: '#C0C8D4',
    marginBottom: 8,
    fontFamily: 'Inter',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  basePriceLabel: {
    fontSize: 12,
    color: '#C0C8D4',
    marginRight: 8,
    fontFamily: 'Inter',
  },
  basePrice: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#00FF88',
    fontFamily: 'JetBrains',
  },
  currentPriceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  currentPriceLabel: {
    fontSize: 12,
    color: '#C0C8D4',
    marginRight: 8,
    fontFamily: 'Inter',
  },
  currentPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFB800',
    fontFamily: 'JetBrains',
  },
  statsPreview: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 10,
    color: '#C0C8D4',
    marginBottom: 2,
    fontFamily: 'Inter',
  },
  statValue: {
    fontSize: 14,
    fontWeight: 'bold',
    fontFamily: 'JetBrains',
  },
  actionIndicator: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 68, 68, 0.9)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  pulseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
    marginRight: 4,
  },
  actionText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontFamily: 'Inter-Bold',
  },
});
