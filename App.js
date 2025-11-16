import React, { useState, useEffect, useContext, useReducer } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { View, Text, StyleSheet, Image } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import {
  useFonts as useInterFonts,
  Inter_400Regular,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import {
  useFonts as useJetBrainsFonts,
  JetBrainsMono_400Regular,
} from '@expo-google-fonts/jetbrains-mono';
import { useFonts as useOrbitronFonts, Orbitron_700Bold } from '@expo-google-fonts/orbitron';
import NotificationsUtils from './utils/notifications';
import supabase from './utils/supabaseClient';

import AuctionScreen from './screens/AuctionScreen';
import PlayersScreen from './screens/PlayersScreen';
import TeamsScreen from './screens/TeamsScreen';
import ProfileScreen from './screens/ProfileScreen';

const Tab = createBottomTabNavigator();

// Global Auction Context (moved to contexts/AuctionContext.js to avoid import cycles)
import { AuctionContext } from './contexts/AuctionContext';

// Mock data for players
const mockPlayers = [
  {
    id: '1',
    name: 'Virat Kohli',
    photo:
      'https://kimi-web-img.moonshot.cn/img/c8.alamy.com/8e6e90664fb78df94d39b2a3063281bfa8c61a06.jpg',
    category: 'Batsman',
    basePrice: 200,
    currentPrice: 0,
    status: 'Available',
    stats: { batting: 95, bowling: 15, fielding: 85, experience: 90, form: 88 },
    team: null,
    nationality: 'India',
    age: 34,
  },
  {
    id: '2',
    name: 'Jasprit Bumrah',
    photo:
      'https://kimi-web-img.moonshot.cn/img/wallpapercave.com/87b6ffbb528c70424f2c59df47c57ece396d8936.jpg',
    category: 'Bowler',
    basePrice: 150,
    currentPrice: 0,
    status: 'Available',
    stats: { batting: 25, bowling: 92, fielding: 70, experience: 85, form: 90 },
    team: null,
    nationality: 'India',
    age: 30,
  },
  {
    id: '3',
    name: 'Hardik Pandya',
    photo:
      'https://kimi-web-img.moonshot.cn/img/www.allroundercricket.com/a48ec24311f01e089e20ee449ca3cfd788a26506.jpeg',
    category: 'All-rounder',
    basePrice: 150,
    currentPrice: 0,
    status: 'Available',
    stats: { batting: 80, bowling: 75, fielding: 85, experience: 80, form: 82 },
    team: null,
    nationality: 'India',
    age: 30,
  },
  {
    id: '4',
    name: 'Rishabh Pant',
    photo:
      'https://kimi-web-img.moonshot.cn/img/www.tcscricket.com/3301e765f7cd194199dfd8fecfb171727197bd6c.jpg',
    category: 'Wicketkeeper',
    basePrice: 120,
    currentPrice: 0,
    status: 'Available',
    stats: { batting: 85, bowling: 0, fielding: 90, experience: 75, form: 80 },
    team: null,
    nationality: 'India',
    age: 26,
  },
  {
    id: '5',
    name: 'Rohit Sharma',
    photo:
      'https://kimi-web-img.moonshot.cn/img/images.pexels.com/86313f18788eda6e326b832d163f68165b813a16.jpeg',
    category: 'Batsman',
    basePrice: 180,
    currentPrice: 0,
    status: 'Available',
    stats: { batting: 92, bowling: 20, fielding: 80, experience: 88, form: 85 },
    team: null,
    nationality: 'India',
    age: 36,
  },
  {
    id: '6',
    name: 'Ravindra Jadeja',
    photo:
      'https://kimi-web-img.moonshot.cn/img/ucarecdn.com/8cfb957cbe66fa02a1f4cb3c78fac9663ecfd1f8.png',
    category: 'All-rounder',
    basePrice: 160,
    currentPrice: 0,
    status: 'Available',
    stats: { batting: 75, bowling: 85, fielding: 95, experience: 85, form: 87 },
    team: null,
    nationality: 'India',
    age: 35,
  },
];

const mockTeams = [
  { id: '1', name: 'Mumbai Indians', budget: 1000, players: [], totalSpent: 0, remainingSlots: 25 },
  {
    id: '2',
    name: 'Chennai Super Kings',
    budget: 1000,
    players: [],
    totalSpent: 0,
    remainingSlots: 25,
  },
  {
    id: '3',
    name: 'Royal Challengers Bangalore',
    budget: 1000,
    players: [],
    totalSpent: 0,
    remainingSlots: 25,
  },
  {
    id: '4',
    name: 'Kolkata Knight Riders',
    budget: 1000,
    players: [],
    totalSpent: 0,
    remainingSlots: 25,
  },
  { id: '5', name: 'Delhi Capitals', budget: 1000, players: [], totalSpent: 0, remainingSlots: 25 },
];

function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#0B1426',
          borderTopColor: '#00D4FF',
          borderTopWidth: 1,
          height: 80,
          paddingBottom: 10,
        },
        tabBarActiveTintColor: '#00D4FF',
        tabBarInactiveTintColor: '#C0C8D4',
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name="Auction"
        component={AuctionScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Image
              source={{
                uri: 'https://kimi-web-img.moonshot.cn/img/img.freepik.com/8a37552f5398c6c2a4a7560c87c96e7f6441c061.jpg',
              }}
              style={{ width: size, height: size, tintColor: color, borderRadius: size / 2 }}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Players"
        component={PlayersScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Image
              source={{
                uri: 'https://kimi-web-img.moonshot.cn/img/c8.alamy.com/8e6e90664fb78df94d39b2a3063281bfa8c61a06.jpg',
              }}
              style={{ width: size, height: size, tintColor: color, borderRadius: size / 2 }}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Teams"
        component={TeamsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Image
              source={{
                uri: 'https://kimi-web-img.moonshot.cn/img/www.teamer.net/b07cf8748468a92ae1f3572e128987e19ac6577a.jpg',
              }}
              style={{ width: size, height: size, tintColor: color, borderRadius: size / 2 }}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Image
              source={{
                uri: 'https://kimi-web-img.moonshot.cn/img/img.freepik.com/c00d8207001296913f9830189902627ad08f0b36.jpg',
              }}
              style={{ width: size, height: size, tintColor: color, borderRadius: size / 2 }}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  const [fontsLoaded, setFontsLoaded] = useState(false);

  const initialAuctionState = {
    currentPlayer: null,
    timeRemaining: 30,
    highestBidder: null,
    bidHistory: [],
    isActive: false,
    players: mockPlayers,
    teams: mockTeams,
  };

  function auctionReducer(state, action) {
    // Supported action: { type: 'set', payload: updaterOrPartialState }
    if (!action || action.type !== 'set') return state;
    const payload = action.payload;
    try {
      if (typeof payload === 'function') {
        // functional update: payload receives previous state
        return payload(state);
      }
      // if payload is a plain object, perform shallow merge (keeps backward compatibility)
      if (payload && typeof payload === 'object') {
        return { ...state, ...payload };
      }
      // otherwise replace state
      return payload;
    } catch (e) {
      console.warn('auctionReducer: update failed', e);
      return state;
    }
  }

  const [auctionState, _dispatch] = useReducer(auctionReducer, initialAuctionState);

  // Compatibility wrapper so existing code can call setAuctionState(updater) or setAuctionState(partial)
  const setAuctionState = (updaterOrState) => {
    _dispatch({ type: 'set', payload: updaterOrState });
// Fetch players and teams from Supabase on startup and replace mock data
useEffect(() => {
  let mounted = true;
  async function loadFromSupabase() {
    try {
      const { data: playersData, error: playersError } = await supabase
        .from('players')
        .select('*')
        .order('created_at', { ascending: true });

      const { data: teamsData, error: teamsError } = await supabase
        .from('teams')
        .select('*')
        .order('name', { ascending: true });

      if (playersError || teamsError) {
        console.warn('Supabase fetch error', playersError || teamsError);
        return;
      }

      if (!mounted) return;

      setAuctionState((prev) => ({
        ...prev,
        players: Array.isArray(playersData) && playersData.length > 0 ? playersData : prev.players,
        teams: Array.isArray(teamsData) && teamsData.length > 0 ? teamsData : prev.teams,
      }));
    } catch (e) {
      console.warn('Failed to load from Supabase', e);
    }
  }

  loadFromSupabase();
  return () => {
    mounted = false;
  };
}, []);
  };

  // User settings (persisted from ProfileScreen)
  const [userSettings, setUserSettings] = useState({
    auctionAlerts: true,
    playerUpdates: false,
    bidNotifications: true,
    timerWarnings: true,
    // Add realtime toggle (persisted in ProfileScreen)
    realtimeEnabled: false,
  });

  const [interFontsLoaded] = useInterFonts({ Inter_400Regular, Inter_700Bold });
  const [jetBrainsLoaded] = useJetBrainsFonts({ JetBrainsMono_400Regular });
  const [orbitronLoaded] = useOrbitronFonts({ Orbitron_700Bold });

  useEffect(() => {
    if (interFontsLoaded && jetBrainsLoaded && orbitronLoaded) {
      setFontsLoaded(true);
    }
  }, [interFontsLoaded, jetBrainsLoaded, orbitronLoaded]);

  useEffect(() => {
    // Ask for notification permission once on load
    (async () => {
      try {
        await NotificationsUtils.requestNotificationPermissionsAsync();
      } catch (e) {
        console.warn('Notification permission request failed', e);
      }
    })();
  }, []);

  if (!fontsLoaded) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading Auction Interface...</Text>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <AuctionContext.Provider
        value={{ auctionState, setAuctionState, userSettings, setUserSettings }}
      >
        <GestureHandlerRootView style={{ flex: 1 }}>
          <NavigationContainer>
            <StatusBar backgroundColor="#0B1426" barStyle="light-content" translucent={false} />
            <TabNavigator />
          </NavigationContainer>
        </GestureHandlerRootView>
      </AuctionContext.Provider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: '#0B1426',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#00D4FF',
    fontSize: 18,
    fontWeight: '600',
  },
});
