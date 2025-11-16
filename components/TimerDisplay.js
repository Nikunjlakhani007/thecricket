import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

export default function TimerDisplay({ timeRemaining, onTimeUp }) {
  const [timeLeft, setTimeLeft] = useState(timeRemaining);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const colorAnim = useRef(new Animated.Value(0)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    setTimeLeft(timeRemaining);
  }, [timeRemaining]);

  useEffect(() => {
    if (timeLeft <= 0) {
      if (onTimeUp) onTimeUp();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        const newTime = prev - 1;

        // Trigger animations based on time remaining
        if (newTime <= 10) {
          startUrgentAnimations();
        }

        if (newTime <= 5) {
          startCriticalAnimations();
        }

        return newTime;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, onTimeUp]);

  const startUrgentAnimations = () => {
    // Pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ]),
    ).start();

    // Color transition to amber
    Animated.timing(colorAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: false,
    }).start();
  };

  const startCriticalAnimations = () => {
    // Shake animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(shakeAnim, {
          toValue: -5,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 5,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 0,
          duration: 100,
          useNativeDriver: true,
        }),
      ]),
    ).start();

    // Scale animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getTimerColor = () => {
    if (timeLeft <= 5) {
      return '#FF4444'; // Red for critical
    } else if (timeLeft <= 10) {
      return '#FFB800'; // Amber for urgent
    } else {
      return '#00FF88'; // Green for normal
    }
  };

  const getBackgroundColor = () => {
    return colorAnim.interpolate({
      inputRange: [0, 1],
      outputRange: ['rgba(0, 255, 136, 0.1)', 'rgba(255, 184, 0, 0.1)'],
    });
  };

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{ scale: scaleAnim }, { translateX: shakeAnim }],
        },
      ]}
    >
      <LinearGradient
        colors={['rgba(0, 212, 255, 0.1)', 'rgba(0, 212, 255, 0.05)']}
        style={styles.timerBackground}
      >
        {/* Timer Label */}
        <Text style={styles.timerLabel}>Time Remaining</Text>

        {/* Main Timer Display */}
        <Animated.View
          style={[
            styles.timerContainer,
            {
              transform: [{ scale: pulseAnim }],
              backgroundColor: getBackgroundColor(),
            },
          ]}
        >
          <Text style={[styles.timerText, { color: getTimerColor() }]}>{formatTime(timeLeft)}</Text>
        </Animated.View>

        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBackground}>
            <Animated.View
              style={[
                styles.progressBar,
                {
                  width: `${(timeLeft / timeRemaining) * 100}%`,
                  backgroundColor: getTimerColor(),
                },
              ]}
            />
          </View>
        </View>

        {/* Time Status */}
        <View style={styles.statusContainer}>
          {timeLeft <= 5 && (
            <Animated.View style={[styles.criticalAlert, { transform: [{ scale: pulseAnim }] }]}>
              <Text style={styles.criticalText}>FINAL SECONDS!</Text>
            </Animated.View>
          )}
          {timeLeft <= 10 && timeLeft > 5 && <Text style={styles.urgentText}>Hurry Up!</Text>}
          {timeLeft > 10 && <Text style={styles.normalText}>Place Your Bids</Text>}
        </View>

        {/* Seconds Breakdown */}
        <View style={styles.breakdownContainer}>
          <View style={styles.breakdownItem}>
            <Text style={styles.breakdownValue}>{Math.floor(timeLeft / 60)}</Text>
            <Text style={styles.breakdownLabel}>MIN</Text>
          </View>
          <View style={styles.breakdownSeparator}>
            <Text style={styles.breakdownSeparatorText}>:</Text>
          </View>
          <View style={styles.breakdownItem}>
            <Text style={styles.breakdownValue}>{(timeLeft % 60).toString().padStart(2, '0')}</Text>
            <Text style={styles.breakdownLabel}>SEC</Text>
          </View>
        </View>
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 15,
    alignItems: 'center',
  },
  timerBackground: {
    padding: 20,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#00D4FF',
    width: width * 0.8,
    alignItems: 'center',
  },
  timerLabel: {
    fontSize: 12,
    color: '#C0C8D4',
    marginBottom: 10,
    fontFamily: 'Inter',
    textAlign: 'center',
  },
  timerContainer: {
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 10,
    marginBottom: 15,
  },
  timerText: {
    fontSize: 36,
    fontWeight: 'bold',
    fontFamily: 'JetBrains',
    textAlign: 'center',
  },
  progressContainer: {
    width: '100%',
    marginBottom: 15,
  },
  progressBackground: {
    height: 6,
    backgroundColor: 'rgba(192, 200, 212, 0.2)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 3,
    transition: 'width 1s ease-in-out',
  },
  statusContainer: {
    marginBottom: 15,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  criticalAlert: {
    backgroundColor: 'rgba(255, 68, 68, 0.2)',
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#FF4444',
  },
  criticalText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FF4444',
    fontFamily: 'Inter-Bold',
  },
  urgentText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FFB800',
    fontFamily: 'Inter-Bold',
  },
  normalText: {
    fontSize: 12,
    color: '#00FF88',
    fontFamily: 'Inter',
  },
  breakdownContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  breakdownItem: {
    alignItems: 'center',
    marginHorizontal: 10,
  },
  breakdownValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontFamily: 'JetBrains',
  },
  breakdownLabel: {
    fontSize: 10,
    color: '#C0C8D4',
    marginTop: 2,
    fontFamily: 'Inter',
  },
  breakdownSeparator: {
    marginHorizontal: 5,
  },
  breakdownSeparatorText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#00D4FF',
    fontFamily: 'JetBrains',
  },
});
