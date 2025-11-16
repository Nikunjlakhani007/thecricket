import React, { useContext, useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Dimensions,
  Image,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AuctionContext } from '../contexts/AuctionContext';
import Notifications from '../utils/notifications';
import Realtime from '../utils/realtime';
import PlayerCard from '../components/PlayerCard';
import BidInterface from '../components/BidInterface';
import TimerDisplay from '../components/TimerDisplay';
import StatsChart from '../components/StatsChart';

const { width, height } = Dimensions.get('window');

export default function AuctionScreen() {
  const { auctionState, setAuctionState, userSettings } = useContext(AuctionContext);
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const backgroundAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Start background animation
    Animated.loop(
      Animated.timing(backgroundAnim, {
        toValue: 1,
        duration: 10000,
        useNativeDriver: true,
      }),
    ).start();

    // Realtime connection or local simulation depending on userSettings.realtimeEnabled
    let interval;
    let wsInstance = null;

    const startRealtime = () => {
      try {
        // URL should be configurable by developer / environment. Keep local default for dev.
        const url = 'ws://192.168.1.2:4000';
        wsInstance = Realtime.connectRealtime(
          url,
          (msg) => {
            // Message handler uses functional updates to avoid stale closures
            if (!msg || !msg.type) return;
            if (msg.type === 'bid') {
              const payload = msg.payload || {};
              const incomingPrice = payload.price;
              setAuctionState((prev) => {
                if (!prev.currentPlayer) return prev;
                const newPrice =
                  typeof incomingPrice === 'number'
                    ? incomingPrice
                    : prev.currentPlayer.currentPrice;
                const updatedPlayers = prev.players.map((p) =>
                  p.id === prev.currentPlayer.id ? { ...p, currentPrice: newPrice } : p,
                );
                const updatedCurrent = { ...prev.currentPlayer, currentPrice: newPrice };
                const bidEntry = {
                  id: Date.now(),
                  player: prev.currentPlayer.name,
                  amount: newPrice,
                  bidder: 'Other',
                };
                const updatedHistory = [bidEntry, ...prev.bidHistory].slice(0, 10);

                // notify if user was previously highest
                if (prev.highestBidder === 'You' && userSettings && userSettings.bidNotifications) {
                  try {
                    Notifications.scheduleLocalNotificationAsync(
                      'You were outbid',
                      `${prev.currentPlayer.name} was bid to ₹${newPrice}L`,
                    );
                  } catch (e) {
                    console.warn('Notification schedule failed', e);
                  }
                }

                return {
                  ...prev,
                  players: updatedPlayers,
                  currentPlayer: updatedCurrent,
                  highestBidder: 'Other',
                  bidHistory: updatedHistory,
                };
              });
            } else if (msg.type === 'new-player') {
              setAuctionState((prev) => ({ ...prev, players: [msg.payload, ...prev.players] }));
            } else {
              // ignore other types (including ping)
            }
          },
          () => {
            /* onOpen */
          },
          (evt) => {
            /* onClose */
          },
          { maxRetries: 5, initialDelayMs: 1000, maxDelayMs: 10000, pingMs: 20000 },
        );
      } catch (e) {
        console.warn('Realtime connect error', e);
      }
    };

    const startSimulation = () => {
      interval = setInterval(() => {
        setAuctionState((prev) => {
          if (!(prev.isActive && prev.currentPlayer)) return prev;
          if (Math.random() <= 0.7) return prev;

          const increment = Math.floor(Math.random() * 50) + 10;
          const newPrice =
            (prev.currentPlayer.currentPrice || prev.currentPlayer.basePrice || 0) + increment;

          const updatedPlayers = prev.players.map((p) =>
            p.id === prev.currentPlayer.id ? { ...p, currentPrice: newPrice } : p,
          );
          const updatedCurrent = { ...prev.currentPlayer, currentPrice: newPrice };
          const bidEntry = {
            id: Date.now(),
            player: prev.currentPlayer.name,
            amount: newPrice,
            bidder: 'Other',
          };
          const updatedHistory = [bidEntry, ...prev.bidHistory].slice(0, 10);

          // Schedule notification if user was the previous highest bidder and allowed
          if (prev.highestBidder === 'You' && userSettings && userSettings.bidNotifications) {
            try {
              Notifications.scheduleLocalNotificationAsync(
                'You were outbid',
                `${prev.currentPlayer.name} was bid to ₹${newPrice}L`,
              );
            } catch (e) {
              console.warn('Notification schedule failed', e);
            }
          }

          return {
            ...prev,
            players: updatedPlayers,
            currentPlayer: updatedCurrent,
            highestBidder: 'Other',
            bidHistory: updatedHistory,
          };
        });
      }, 3000);
    };

    if (userSettings && userSettings.realtimeEnabled) {
      startRealtime();
    } else {
      startSimulation();
    }

    return () => {
      try {
        if (interval) clearInterval(interval);
      } catch (e) {}
      try {
        Realtime.disconnectRealtime();
      } catch (e) {}
    };
  }, [userSettings && userSettings.realtimeEnabled, userSettings && userSettings.bidNotifications]);

  useEffect(() => {
    // Pulse animation for active auction
    if (auctionState.isActive) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.05,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ]),
      ).start();
    }
  }, [auctionState.isActive]);

  const startAuction = (player) => {
    setAuctionState((prev) => ({
      ...prev,
      currentPlayer: { ...player, currentPrice: player.basePrice },
      isActive: true,
      timeRemaining: 30,
      bidHistory: [],
    }));
  };

  const openPlayerProfile = (player) => {
    setSelectedPlayer(player);
    setShowProfile(true);
  };

  const availablePlayers = auctionState.players.filter((p) => p.status === 'Available');

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient colors={['#0B1426', '#1a2332', '#0B1426']} style={styles.background}>
        <Animated.View
          style={[
            styles.backgroundPattern,
            {
              transform: [
                {
                  translateX: backgroundAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -100],
                  }),
                },
              ],
            },
          ]}
        />

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>CRICKET AUCTION</Text>
          <Text style={styles.subtitle}>Live Bidding Platform</Text>
        </View>

        {/* Current Auction Status */}
        {auctionState.isActive && auctionState.currentPlayer ? (
          <Animated.View style={[styles.activeAuction, { transform: [{ scale: pulseAnim }] }]}>
            <LinearGradient
              colors={['rgba(0, 212, 255, 0.1)', 'rgba(0, 212, 255, 0.05)']}
              style={styles.auctionGradient}
            >
              <Text style={styles.auctionTitle}>NOW AUCTIONING</Text>
              <TimerDisplay
                timeRemaining={auctionState.timeRemaining}
                onTimeUp={() => setAuctionState((prev) => ({ ...prev, isActive: false }))}
              />
              <PlayerCard
                player={auctionState.currentPlayer}
                isActive={true}
                onPress={() => openPlayerProfile(auctionState.currentPlayer)}
              />
              <BidInterface
                player={auctionState.currentPlayer}
                onBidUpdate={(newPrice) => {
                  setAuctionState((prev) => ({
                    ...prev,
                    players: prev.players.map((p) =>
                      p.id === prev.currentPlayer.id ? { ...p, currentPrice: newPrice } : p,
                    ),
                    currentPlayer: {
                      ...prev.currentPlayer,
                      currentPrice: newPrice,
                    },
                  }));
                  // Mark the user as the current highest bidder and record bid
                  setAuctionState((prev) => ({
                    ...prev,
                    highestBidder: 'You',
                    bidHistory: [
                      {
                        id: Date.now(),
                        player: prev.currentPlayer.name,
                        amount: newPrice,
                        bidder: 'You',
                      },
                      ...prev.bidHistory,
                    ].slice(0, 10),
                  }));
                }}
              />
            </LinearGradient>
          </Animated.View>
        ) : (
          <View style={styles.idleState}>
            <Text style={styles.idleTitle}>Select a Player to Start Auction</Text>
            <Text style={styles.idleSubtitle}>Choose from available players below</Text>
          </View>
        )}

        {/* Available Players */}
        <View style={styles.playersSection}>
          <Text style={styles.sectionTitle}>Available Players</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.playersScroll}
          >
            {availablePlayers.map((player, index) => (
              <View
                key={player.id}
                style={[styles.playerWrapper, { marginLeft: index === 0 ? 20 : 0 }]}
              >
                <PlayerCard
                  player={player}
                  isActive={false}
                  onPress={() => openPlayerProfile(player)}
                  onLongPress={() => startAuction(player)}
                />
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Player Profile Modal */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={showProfile}
          onRequestClose={() => setShowProfile(false)}
        >
          <BlurView intensity={10} style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              {selectedPlayer && (
                <>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>{selectedPlayer.name}</Text>
                    <TouchableOpacity
                      style={styles.closeButton}
                      onPress={() => setShowProfile(false)}
                    >
                      <Text style={styles.closeText}>✕</Text>
                    </TouchableOpacity>
                  </View>

                  <ScrollView style={styles.modalBody}>
                    <Image source={{ uri: selectedPlayer.photo }} style={styles.profileImage} />
                    <View style={styles.playerInfo}>
                      <Text style={styles.infoLabel}>Category: {selectedPlayer.category}</Text>
                      <Text style={styles.infoLabel}>Base Price: ₹{selectedPlayer.basePrice}L</Text>
                      <Text style={styles.infoLabel}>
                        Nationality: {selectedPlayer.nationality}
                      </Text>
                      <Text style={styles.infoLabel}>Age: {selectedPlayer.age}</Text>
                    </View>

                    <StatsChart stats={selectedPlayer.stats} />

                    <TouchableOpacity
                      style={styles.startAuctionButton}
                      onPress={() => {
                        setShowProfile(false);
                        startAuction(selectedPlayer);
                      }}
                    >
                      <Text style={styles.startAuctionText}>Start Auction</Text>
                    </TouchableOpacity>
                  </ScrollView>
                </>
              )}
            </View>
          </BlurView>
        </Modal>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B1426',
  },
  background: {
    flex: 1,
  },
  backgroundPattern: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 212, 255, 0.03)',
  },
  header: {
    paddingTop: 20,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#00D4FF',
    fontFamily: 'Orbitron',
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: 14,
    color: '#C0C8D4',
    fontFamily: 'Inter',
    marginTop: 5,
  },
  activeAuction: {
    marginHorizontal: 20,
    marginVertical: 20,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#00D4FF',
  },
  auctionGradient: {
    padding: 20,
  },
  auctionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#00D4FF',
    textAlign: 'center',
    marginBottom: 10,
    fontFamily: 'Inter-Bold',
  },
  idleState: {
    marginHorizontal: 20,
    marginVertical: 40,
    padding: 30,
    alignItems: 'center',
    backgroundColor: 'rgba(192, 200, 212, 0.1)',
    borderRadius: 15,
  },
  idleTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 10,
    fontFamily: 'Inter-Bold',
  },
  idleSubtitle: {
    fontSize: 14,
    color: '#C0C8D4',
    fontFamily: 'Inter',
  },
  playersSection: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 15,
    fontFamily: 'Inter-Bold',
  },
  playersScroll: {
    flex: 1,
  },
  playerWrapper: {
    marginRight: 15,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(11, 20, 38, 0.9)',
  },
  modalContent: {
    flex: 1,
    backgroundColor: '#1a2332',
    margin: 20,
    marginTop: 50,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#00D4FF',
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'rgba(0, 212, 255, 0.1)',
    borderBottomWidth: 1,
    borderBottomColor: '#00D4FF',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontFamily: 'Inter-Bold',
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FF4444',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalBody: {
    flex: 1,
    padding: 20,
  },
  profileImage: {
    width: '100%',
    height: 200,
    borderRadius: 15,
    marginBottom: 20,
  },
  playerInfo: {
    marginBottom: 20,
  },
  infoLabel: {
    fontSize: 16,
    color: '#C0C8D4',
    marginBottom: 8,
    fontFamily: 'Inter',
  },
  startAuctionButton: {
    backgroundColor: '#00D4FF',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  startAuctionText: {
    color: '#0B1426',
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'Inter-Bold',
  },
});
