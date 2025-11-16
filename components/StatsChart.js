import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions, ScrollView } from 'react-native';
import { Svg, Polygon, Line, Text as SvgText, G } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

export default function StatsChart({ stats }) {
  const [animatedStats, setAnimatedStats] = useState({
    batting: 0,
    bowling: 0,
    fielding: 0,
    experience: 0,
    form: 0,
  });

  const animValues = useRef({
    batting: new Animated.Value(0),
    bowling: new Animated.Value(0),
    fielding: new Animated.Value(0),
    experience: new Animated.Value(0),
    form: new Animated.Value(0),
  }).current;

  const chartSize = width * 0.7;
  const centerX = chartSize / 2;
  const centerY = chartSize / 2;
  const radius = chartSize * 0.35;

  const statLabels = [
    { key: 'batting', label: 'Batting', color: '#00FF88' },
    { key: 'bowling', label: 'Bowling', color: '#FFB800' },
    { key: 'fielding', label: 'Fielding', color: '#00D4FF' },
    { key: 'experience', label: 'Experience', color: '#FF6B6B' },
    { key: 'form', label: 'Form', color: '#C0C8D4' },
  ];

  useEffect(() => {
    // Animate stats on mount
    statLabels.forEach((stat, index) => {
      Animated.timing(animValues[stat.key], {
        toValue: stats[stat.key],
        duration: 1500,
        delay: index * 200,
        useNativeDriver: false,
      }).start();
    });
  }, [stats]);

  useEffect(() => {
    // Update animated stats
    const updateStats = () => {
      const newStats = {};
      statLabels.forEach((stat) => {
        animValues[stat.key].addListener(({ value }) => {
          newStats[stat.key] = Math.round(value);
          setAnimatedStats((prev) => ({ ...prev, ...newStats }));
        });
      });
    };

    updateStats();

    return () => {
      statLabels.forEach((stat) => {
        animValues[stat.key].removeAllListeners();
      });
    };
  }, [animValues]);

  const calculatePoint = (angle, value) => {
    const x = centerX + ((radius * value) / 100) * Math.cos(angle - Math.PI / 2);
    const y = centerY + ((radius * value) / 100) * Math.sin(angle - Math.PI / 2);
    return { x, y };
  };

  const generatePolygonPoints = () => {
    const points = statLabels.map((stat, index) => {
      const angle = (index * 2 * Math.PI) / statLabels.length;
      const value = animatedStats[stat.key] || 0;
      const point = calculatePoint(angle, value);
      return `${point.x},${point.y}`;
    });
    return points.join(' ');
  };

  const generateGridPoints = (level) => {
    const points = statLabels.map((stat, index) => {
      const angle = (index * 2 * Math.PI) / statLabels.length;
      const point = calculatePoint(angle, level * 20);
      return `${point.x},${point.y}`;
    });
    return points.join(' ');
  };

  const generateAxisLines = () => {
    return statLabels.map((stat, index) => {
      const angle = (index * 2 * Math.PI) / statLabels.length;
      const startPoint = calculatePoint(angle, 0);
      const endPoint = calculatePoint(angle, 100);

      return (
        <Line
          key={`axis-${stat.key}`}
          x1={startPoint.x}
          y1={startPoint.y}
          x2={endPoint.x}
          y2={endPoint.y}
          stroke="#C0C8D4"
          strokeWidth="1"
          strokeOpacity="0.3"
        />
      );
    });
  };

  const generateLabels = () => {
    return statLabels.map((stat, index) => {
      const angle = (index * 2 * Math.PI) / statLabels.length;
      const point = calculatePoint(angle, 110);

      return (
        <SvgText
          key={`label-${stat.key}`}
          x={point.x}
          y={point.y}
          textAnchor="middle"
          dominantBaseline="middle"
          fill="#FFFFFF"
          fontSize="12"
          fontWeight="bold"
          fontFamily="Inter-Bold"
        >
          {stat.label}
        </SvgText>
      );
    });
  };

  const generateValueLabels = () => {
    return statLabels.map((stat, index) => {
      const angle = (index * 2 * Math.PI) / statLabels.length;
      const value = animatedStats[stat.key] || 0;
      const point = calculatePoint(angle, value + 15);

      return (
        <SvgText
          key={`value-${stat.key}`}
          x={point.x}
          y={point.y}
          textAnchor="middle"
          dominantBaseline="middle"
          fill={stat.color}
          fontSize="10"
          fontWeight="bold"
          fontFamily="JetBrains"
        >
          {value}
        </SvgText>
      );
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.chartTitle}>Player Statistics</Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.chartContainer}>
          <Svg width={chartSize} height={chartSize}>
            {/* Grid Levels */}
            {[1, 2, 3, 4, 5].map((level) => (
              <Polygon
                key={`grid-${level}`}
                points={generateGridPoints(level)}
                fill="none"
                stroke="#C0C8D4"
                strokeWidth="1"
                strokeOpacity="0.2"
              />
            ))}

            {/* Axis Lines */}
            {generateAxisLines()}

            {/* Data Polygon */}
            <Polygon
              points={generatePolygonPoints()}
              fill="rgba(0, 212, 255, 0.3)"
              stroke="#00D4FF"
              strokeWidth="2"
            />

            {/* Labels */}
            {generateLabels()}

            {/* Value Labels */}
            {generateValueLabels()}
          </Svg>
        </View>
      </ScrollView>

      {/* Stats Legend */}
      <View style={styles.legendContainer}>
        {statLabels.map((stat) => (
          <View key={`legend-${stat.key}`} style={styles.legendItem}>
            <View style={[styles.legendColor, { backgroundColor: stat.color }]} />
            <Text style={styles.legendLabel}>{stat.label}</Text>
            <Text style={[styles.legendValue, { color: stat.color }]}>
              {animatedStats[stat.key] || 0}
            </Text>
          </View>
        ))}
      </View>

      {/* Overall Rating */}
      <View style={styles.overallContainer}>
        <LinearGradient
          colors={['rgba(0, 212, 255, 0.2)', 'rgba(0, 212, 255, 0.1)']}
          style={styles.overallGradient}
        >
          <Text style={styles.overallLabel}>Overall Rating</Text>
          <Text style={styles.overallValue}>
            {Math.round(
              (animatedStats.batting +
                animatedStats.bowling +
                animatedStats.fielding +
                animatedStats.experience +
                animatedStats.form) /
                5,
            )}
          </Text>
        </LinearGradient>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 20,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 20,
    fontFamily: 'Inter-Bold',
  },
  chartContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  legendContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 20,
    paddingHorizontal: 20,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 10,
    marginVertical: 5,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  legendLabel: {
    fontSize: 12,
    color: '#C0C8D4',
    marginRight: 5,
    fontFamily: 'Inter',
  },
  legendValue: {
    fontSize: 12,
    fontWeight: 'bold',
    fontFamily: 'JetBrains',
  },
  overallContainer: {
    marginTop: 20,
    alignItems: 'center',
  },
  overallGradient: {
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 15,
    alignItems: 'center',
  },
  overallLabel: {
    fontSize: 14,
    color: '#C0C8D4',
    marginBottom: 5,
    fontFamily: 'Inter',
  },
  overallValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#00D4FF',
    fontFamily: 'JetBrains',
  },
});
