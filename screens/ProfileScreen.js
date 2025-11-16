import React, { useContext, useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Dimensions,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

import { AuctionContext } from '../contexts/AuctionContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NotificationsUtils from '../utils/notifications';

const { width } = Dimensions.get('window');

export default function ProfileScreen() {
  const { auctionState } = useContext(AuctionContext);
  const [notifications, setNotifications] = useState({
    auctionAlerts: true,
    playerUpdates: false,
    bidNotifications: true,
    timerWarnings: true,
  });
  const [realtimeEnabled, setRealtimeEnabled] = useState(false);
  const { userSettings, setUserSettings } = useContext(AuctionContext);

  useEffect(() => {
    // Load settings from AsyncStorage on mount
    const loadSettings = async () => {
      try {
        const json = await AsyncStorage.getItem('@user_settings');
        if (json) {
          const parsed = JSON.parse(json);
          setNotifications(parsed);
          setRealtimeEnabled(parsed.realtimeEnabled || false);
          if (setUserSettings) setUserSettings(parsed);
        } else if (userSettings) {
          setNotifications(userSettings);
        }
      } catch (e) {
        console.warn('Failed to load settings', e);
      }
    };
    loadSettings();
  }, []);
  const [activeTab, setActiveTab] = useState('activity');

  const toggleNotification = (key) => {
    let newSettings = null;
    setNotifications((prev) => {
      newSettings = { ...prev, [key]: !prev[key] };
      return newSettings;
    });
    // Persist settings and update context
    AsyncStorage.setItem('@user_settings', JSON.stringify(newSettings)).catch((err) =>
      console.warn('Failed to save settings', err),
    );
    if (setUserSettings) setUserSettings(newSettings);
    // If toggling any notification ON, ensure we have permission
    if (newSettings && newSettings.bidNotifications) {
      NotificationsUtils.requestNotificationPermissionsAsync().catch((e) =>
        console.warn('Notification permission request failed', e),
      );
    }
  };

  const toggleRealtime = () => {
    const next = !realtimeEnabled;
    setRealtimeEnabled(next);
    const newSettings = { ...(notifications || {}), realtimeEnabled: next };
    AsyncStorage.setItem('@user_settings', JSON.stringify(newSettings)).catch((err) =>
      console.warn('Failed to save settings', err),
    );
    if (setUserSettings) setUserSettings(newSettings);
  };

  const userStats = {
    totalBids: 47,
    successfulBids: 12,
    totalSpent: 2840,
    favoriteCategory: 'All-rounder',
    avgBidAmount: 60.4,
    winRate: 25.5,
  };

  const recentActivity = [
    {
      id: '1',
      action: 'Won bid',
      player: 'Virat Kohli',
      amount: 180,
      time: '2 min ago',
      type: 'success',
    },
    {
      id: '2',
      action: 'Outbid',
      player: 'Jasprit Bumrah',
      amount: 165,
      time: '5 min ago',
      type: 'outbid',
    },
    {
      id: '3',
      action: 'Joined auction',
      player: 'Hardik Pandya',
      amount: 150,
      time: '12 min ago',
      type: 'join',
    },
    {
      id: '4',
      action: 'Won bid',
      player: 'Rishabh Pant',
      amount: 120,
      time: '25 min ago',
      type: 'success',
    },
    {
      id: '5',
      action: 'Outbid',
      player: 'Rohit Sharma',
      amount: 200,
      time: '1 hour ago',
      type: 'outbid',
    },
  ];

  const renderUserProfile = () => (
    <View style={styles.profileHeader}>
      <View style={styles.avatarContainer}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>JD</Text>
        </View>
        <View style={styles.statusIndicator} />
      </View>
      <Text style={styles.userName}>John Doe</Text>
      <Text style={styles.userTitle}>Auction Participant</Text>
      <View style={styles.userStats}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{userStats.totalBids}</Text>
          <Text style={styles.statLabel}>Total Bids</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{userStats.successfulBids}</Text>
          <Text style={styles.statLabel}>Won</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{userStats.winRate}%</Text>
          <Text style={styles.statLabel}>Win Rate</Text>
        </View>
      </View>
    </View>
  );

  const renderTabButtons = () => (
    <View style={styles.tabContainer}>
      {['activity', 'performance', 'settings'].map((tab) => (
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

  const renderActivity = () => (
    <ScrollView style={styles.contentContainer}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Activity</Text>
        {recentActivity.map((activity, index) => (
          <View key={activity.id} style={styles.activityItem}>
            <View style={[styles.activityIcon, styles[`activityIcon${activity.type}`]]}>
              <Text style={styles.activityIconText}>
                {activity.type === 'success' ? '✓' : activity.type === 'outbid' ? '↑' : '•'}
              </Text>
            </View>
            <View style={styles.activityContent}>
              <Text style={styles.activityText}>
                <Text style={styles.activityAction}>{activity.action}</Text> {activity.player}
              </Text>
              <Text style={styles.activityAmount}>₹{activity.amount}L</Text>
            </View>
            <Text style={styles.activityTime}>{activity.time}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );

  const renderPerformance = () => (
    <ScrollView style={styles.contentContainer}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Auction Performance</Text>

        <View style={styles.performanceGrid}>
          <View style={styles.performanceCard}>
            <Text style={styles.performanceValue}>₹{userStats.totalSpent}L</Text>
            <Text style={styles.performanceLabel}>Total Spent</Text>
          </View>
          <View style={styles.performanceCard}>
            <Text style={styles.performanceValue}>₹{userStats.avgBidAmount}L</Text>
            <Text style={styles.performanceLabel}>Avg Bid</Text>
          </View>
        </View>

        <View style={styles.performanceCardLarge}>
          <Text style={styles.performanceCardTitle}>Favorite Category</Text>
          <Text style={styles.performanceCardValue}>{userStats.favoriteCategory}</Text>
          <Text style={styles.performanceCardSubtext}>Most bids placed</Text>
        </View>

        <View style={styles.performanceCardLarge}>
          <Text style={styles.performanceCardTitle}>Success Rate</Text>
          <View style={styles.successRateContainer}>
            <View style={styles.successRateBar}>
              <View style={[styles.successRateFill, { width: `${userStats.winRate}%` }]} />
            </View>
            <Text style={styles.successRateText}>{userStats.winRate}%</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );

  const renderSettings = () => (
    <ScrollView style={styles.contentContainer}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notification Settings</Text>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>Auction Alerts</Text>
            <Text style={styles.settingDescription}>Get notified when auctions start</Text>
          </View>
          <Switch
            value={notifications.auctionAlerts}
            onValueChange={() => toggleNotification('auctionAlerts')}
            trackColor={{ false: '#C0C8D4', true: '#00D4FF' }}
            thumbColor={notifications.auctionAlerts ? '#FFFFFF' : '#FFFFFF'}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>Player Updates</Text>
            <Text style={styles.settingDescription}>New players added to auction</Text>
          </View>
          <Switch
            value={notifications.playerUpdates}
            onValueChange={() => toggleNotification('playerUpdates')}
            trackColor={{ false: '#C0C8D4', true: '#00D4FF' }}
            thumbColor={notifications.playerUpdates ? '#FFFFFF' : '#FFFFFF'}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>Real-time Bidding</Text>
            <Text style={styles.settingDescription}>
              Enable live websocket bidding (local server only)
            </Text>
          </View>
          <Switch
            value={realtimeEnabled}
            onValueChange={toggleRealtime}
            trackColor={{ false: '#C0C8D4', true: '#00D4FF' }}
            thumbColor={realtimeEnabled ? '#FFFFFF' : '#FFFFFF'}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>Bid Notifications</Text>
            <Text style={styles.settingDescription}>When you've been outbid</Text>
          </View>
          <Switch
            value={notifications.bidNotifications}
            onValueChange={() => toggleNotification('bidNotifications')}
            trackColor={{ false: '#C0C8D4', true: '#00D4FF' }}
            thumbColor={notifications.bidNotifications ? '#FFFFFF' : '#FFFFFF'}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>Timer Warnings</Text>
            <Text style={styles.settingDescription}>Auction ending soon alerts</Text>
          </View>
          <Switch
            value={notifications.timerWarnings}
            onValueChange={() => toggleNotification('timerWarnings')}
            trackColor={{ false: '#C0C8D4', true: '#00D4FF' }}
            thumbColor={notifications.timerWarnings ? '#FFFFFF' : '#FFFFFF'}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>App Settings</Text>

        <TouchableOpacity style={styles.settingButton}>
          <Text style={styles.settingButtonText}>Reset Tutorial</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingButton}>
          <Text style={styles.settingButtonText}>Clear Cache</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingButton}>
          <Text style={styles.settingButtonText}>Privacy Policy</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingButton}>
          <Text style={styles.settingButtonText}>Terms of Service</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient colors={['#0B1426', '#1a2332', '#0B1426']} style={styles.background}>
        {renderUserProfile()}
        {renderTabButtons()}

        {activeTab === 'activity' && renderActivity()}
        {activeTab === 'performance' && renderPerformance()}
        {activeTab === 'settings' && renderSettings()}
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
  profileHeader: {
    alignItems: 'center',
    paddingTop: 30,
    paddingBottom: 20,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 15,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#00D4FF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  avatarText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0B1426',
    fontFamily: 'Inter-Bold',
  },
  statusIndicator: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#00FF88',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontFamily: 'Inter-Bold',
  },
  userTitle: {
    fontSize: 14,
    color: '#C0C8D4',
    marginBottom: 20,
    fontFamily: 'Inter',
  },
  userStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: width * 0.8,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 20,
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
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 15,
    fontFamily: 'Inter-Bold',
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(192, 200, 212, 0.1)',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#C0C8D4',
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  activityIconsuccess: {
    backgroundColor: '#00FF88',
  },
  activityIconoutbid: {
    backgroundColor: '#FFB800',
  },
  activityIconjoin: {
    backgroundColor: '#00D4FF',
  },
  activityIconText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0B1426',
    fontFamily: 'Inter-Bold',
  },
  activityContent: {
    flex: 1,
  },
  activityText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontFamily: 'Inter',
  },
  activityAction: {
    fontWeight: 'bold',
    color: '#00D4FF',
    fontFamily: 'Inter-Bold',
  },
  activityAmount: {
    fontSize: 14,
    color: '#00FF88',
    fontWeight: 'bold',
    fontFamily: 'JetBrains',
  },
  activityTime: {
    fontSize: 12,
    color: '#C0C8D4',
    fontFamily: 'Inter',
  },
  performanceGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  performanceCard: {
    flex: 1,
    backgroundColor: 'rgba(0, 212, 255, 0.1)',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
    marginHorizontal: 5,
    borderWidth: 1,
    borderColor: '#00D4FF',
  },
  performanceValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#00D4FF',
    fontFamily: 'JetBrains',
  },
  performanceLabel: {
    fontSize: 12,
    color: '#C0C8D4',
    marginTop: 5,
    fontFamily: 'Inter',
  },
  performanceCardLarge: {
    backgroundColor: 'rgba(192, 200, 212, 0.1)',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#C0C8D4',
  },
  performanceCardTitle: {
    fontSize: 16,
    color: '#C0C8D4',
    marginBottom: 10,
    fontFamily: 'Inter',
  },
  performanceCardValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#00FF88',
    fontFamily: 'JetBrains',
  },
  performanceCardSubtext: {
    fontSize: 12,
    color: '#C0C8D4',
    marginTop: 5,
    fontFamily: 'Inter',
  },
  successRateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  successRateBar: {
    flex: 1,
    height: 8,
    backgroundColor: 'rgba(192, 200, 212, 0.2)',
    borderRadius: 4,
    marginRight: 10,
  },
  successRateFill: {
    height: '100%',
    backgroundColor: '#00FF88',
    borderRadius: 4,
  },
  successRateText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#00FF88',
    fontFamily: 'JetBrains',
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(192, 200, 212, 0.1)',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#C0C8D4',
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 3,
    fontFamily: 'Inter-Bold',
  },
  settingDescription: {
    fontSize: 12,
    color: '#C0C8D4',
    fontFamily: 'Inter',
  },
  settingButton: {
    backgroundColor: 'rgba(0, 212, 255, 0.1)',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#00D4FF',
  },
  settingButtonText: {
    fontSize: 16,
    color: '#00D4FF',
    fontFamily: 'Inter',
  },
});
