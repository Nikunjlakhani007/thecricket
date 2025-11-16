import React, { useState, useEffect, useRef, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  TextInput,
  ScrollView,
  Dimensions,
  Vibration,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AuctionContext } from '../contexts/AuctionContext';
import auctionActions from '../utils/auctionActions';

const { width } = Dimensions.get('window');

export default function BidInterface({ player, onBidUpdate }) {
  const [currentPrice, setCurrentPrice] = useState(player.currentPrice);
  const [customBid, setCustomBid] = useState('');
  const [bidHistory, setBidHistory] = useState([]);
  const [showCustomInput, setShowCustomInput] = useState(false);

  // Animation references
  const priceAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    setCurrentPrice(player.currentPrice);
  }, [player.currentPrice]);

  useEffect(() => {
    // Animate price changes
    Animated.timing(priceAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      priceAnim.setValue(0);
    });
  }, [currentPrice]);

  const { setAuctionState } = useContext(AuctionContext);

  const placeBid = (amount) => {
    const newPrice = currentPrice + amount;
    setCurrentPrice(newPrice);

    // Add to local bid history for immediate UI feedback
    const newBid = {
      id: Date.now(),
      amount: newPrice,
      bidder: 'You',
      timestamp: new Date().toLocaleTimeString(),
      isUser: true,
    };
    setBidHistory((prev) => [newBid, ...prev].slice(0, 5));

    // Trigger animations
    Animated.sequence([
      Animated.timing(pulseAnim, {
        toValue: 1.1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.spring(pulseAnim, {
        toValue: 1,
        friction: 3,
        useNativeDriver: true,
      }),
    ]).start();

    // Vibration feedback
    Vibration.vibrate(50);

    // Atomic update via auctionActions to ensure single state transition
    try {
      auctionActions.placeUserBid(setAuctionState, player.id, newPrice);
    } catch (e) {
      console.warn('placeBid: auction action failed', e);
      // fallback to parent callback for compatibility
      if (onBidUpdate) onBidUpdate(newPrice);
    }

    // Maintain backward compatibility: still notify parent if provided
    if (onBidUpdate) {
      onBidUpdate(newPrice);
    }
  };

  const placeCustomBid = () => {
    const customAmount = parseFloat(customBid);
    if (customAmount && customAmount > currentPrice) {
      setCurrentPrice(customAmount);

      const newBid = {
        id: Date.now(),
        amount: customAmount,
        bidder: 'You',
        timestamp: new Date().toLocaleTimeString(),
        isUser: true,
      };

      setBidHistory((prev) => [newBid, ...prev].slice(0, 5));
      setCustomBid('');
      setShowCustomInput(false);

      // Atomic update via auctionActions
      try {
        auctionActions.placeUserBid(setAuctionState, player.id, customAmount);
      } catch (e) {
        console.warn('placeCustomBid: auction action failed', e);
        if (onBidUpdate) onBidUpdate(customAmount);
      }

      if (onBidUpdate) {
        onBidUpdate(customAmount);
      }
    } else {
      // Shake animation for invalid bid
      Animated.sequence([
        Animated.timing(shakeAnim, {
          toValue: 10,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: -10,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 0,
          duration: 100,
          useNativeDriver: true,
        }),
      ]).start();
    }
  };

  const formatPrice = (price) => {
    return `₹${price.toFixed(1)}L`;
  };

  return (
    <View style={styles.container}>
      {/* Current Price Display */}
      <Animated.View style={[styles.priceDisplay, { transform: [{ scale: pulseAnim }] }]}>
        <LinearGradient
          colors={['rgba(0, 212, 255, 0.2)', 'rgba(0, 212, 255, 0.1)']}
          style={styles.priceGradient}
        >
          <Text style={styles.priceLabel}>Current Bid</Text>
          <Animated.Text
            style={[
              styles.currentPrice,
              {
                transform: [
                  {
                    scale: priceAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [1, 1.1],
                    }),
                  },
                ],
              },
            ]}
          >
            {formatPrice(currentPrice)}
          </Animated.Text>
        </LinearGradient>
      </Animated.View>

      {/* Quick Bid Buttons */}
      <View style={styles.quickBidsContainer}>
        <TouchableOpacity
          style={[styles.quickBidButton, styles.bid100k]}
          onPress={() => placeBid(10)}
        >
          <Text style={styles.quickBidText}>+₹10L</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.quickBidButton, styles.bid500k]}
          onPress={() => placeBid(50)}
        >
          <Text style={styles.quickBidText}>+₹50L</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.quickBidButton, styles.bid1M]}
          onPress={() => placeBid(100)}
        >
          <Text style={styles.quickBidText}>+₹100L</Text>
        </TouchableOpacity>
      </View>

      {/* Custom Bid Input */}
      <Animated.View
        style={[styles.customBidContainer, { transform: [{ translateX: shakeAnim }] }]}
      >
        {!showCustomInput ? (
          <TouchableOpacity style={styles.customBidButton} onPress={() => setShowCustomInput(true)}>
            <Text style={styles.customBidButtonText}>Custom Amount</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.customInputWrapper}>
            <TextInput
              style={styles.customInput}
              placeholder="Enter amount (L)"
              placeholderTextColor="#C0C8D4"
              value={customBid}
              onChangeText={setCustomBid}
              keyboardType="numeric"
              autoFocus={true}
            />
            <View style={styles.customInputButtons}>
              <TouchableOpacity style={styles.customConfirmButton} onPress={placeCustomBid}>
                <Text style={styles.customConfirmText}>Bid</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.customCancelButton}
                onPress={() => {
                  setShowCustomInput(false);
                  setCustomBid('');
                }}
              >
                <Text style={styles.customCancelText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </Animated.View>

      {/* Bid History */}
      {bidHistory.length > 0 && (
        <View style={styles.bidHistoryContainer}>
          <Text style={styles.bidHistoryTitle}>Recent Bids</Text>
          <ScrollView style={styles.bidHistoryScroll}>
            {bidHistory.map((bid, index) => (
              <Animated.View
                key={bid.id}
                style={[
                  styles.bidHistoryItem,
                  bid.isUser && styles.userBidItem,
                  {
                    transform: [
                      {
                        translateY: slideAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [-20, 0],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <View style={styles.bidInfo}>
                  <Text style={[styles.bidderName, bid.isUser && styles.userBidderName]}>
                    {bid.bidder}
                  </Text>
                  <Text style={styles.bidTime}>{bid.timestamp}</Text>
                </View>
                <Text style={[styles.bidAmount, bid.isUser && styles.userBidAmount]}>
                  {formatPrice(bid.amount)}
                </Text>
              </Animated.View>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 20,
  },
  priceDisplay: {
    marginBottom: 20,
    borderRadius: 15,
    overflow: 'hidden',
  },
  priceGradient: {
    padding: 20,
    alignItems: 'center',
  },
  priceLabel: {
    fontSize: 14,
    color: '#C0C8D4',
    marginBottom: 5,
    fontFamily: 'Inter',
  },
  currentPrice: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#00FF88',
    fontFamily: 'JetBrains',
  },
  quickBidsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  quickBidButton: {
    flex: 1,
    marginHorizontal: 5,
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bid100k: {
    backgroundColor: '#00FF88',
  },
  bid500k: {
    backgroundColor: '#FFB800',
  },
  bid1M: {
    backgroundColor: '#FF6B6B',
  },
  quickBidText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0B1426',
    fontFamily: 'Inter-Bold',
  },
  customBidContainer: {
    marginBottom: 20,
  },
  customBidButton: {
    backgroundColor: 'rgba(0, 212, 255, 0.2)',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#00D4FF',
  },
  customBidButtonText: {
    fontSize: 14,
    color: '#00D4FF',
    fontFamily: 'Inter',
  },
  customInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  customInput: {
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
  customInputButtons: {
    flexDirection: 'row',
    marginLeft: 10,
  },
  customConfirmButton: {
    backgroundColor: '#00FF88',
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 8,
    marginRight: 5,
  },
  customConfirmText: {
    color: '#0B1426',
    fontWeight: 'bold',
    fontFamily: 'Inter-Bold',
  },
  customCancelButton: {
    backgroundColor: '#FF4444',
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 8,
  },
  customCancelText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontFamily: 'Inter-Bold',
  },
  bidHistoryContainer: {
    marginTop: 10,
  },
  bidHistoryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 10,
    fontFamily: 'Inter-Bold',
  },
  bidHistoryScroll: {
    maxHeight: 120,
  },
  bidHistoryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(192, 200, 212, 0.1)',
    padding: 10,
    borderRadius: 8,
    marginBottom: 5,
  },
  userBidItem: {
    backgroundColor: 'rgba(0, 255, 136, 0.2)',
    borderWidth: 1,
    borderColor: '#00FF88',
  },
  bidInfo: {
    flex: 1,
  },
  bidderName: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontFamily: 'Inter-Bold',
  },
  userBidderName: {
    color: '#00FF88',
  },
  bidTime: {
    fontSize: 10,
    color: '#C0C8D4',
    fontFamily: 'Inter',
  },
  bidAmount: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFB800',
    fontFamily: 'JetBrains',
  },
  userBidAmount: {
    color: '#00FF88',
  },
});
