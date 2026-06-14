import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Dimensions, SafeAreaView, TextInput, Image, Alert,
  Platform, StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { useCameraPermissions } from 'expo-camera';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../context/ThemeContext';
import { APP_NAME } from '../constants/data';
import { MOCK_NOTIFICATIONS, MOCK_STATS } from '../constants/mockData';
import ScannerModal from '../components/ScannerModal';
import { getDashboardStatsApi, getNotificationsApi, newRegistrationApi } from '../services/api';

const { width } = Dimensions.get('window');

export default function DashboardScreen() {
  const router = useRouter();
  const { username, userId, userType } = useLocalSearchParams();
  const { colors, isDark } = useTheme();
  const [activeTab, setActiveTab] = useState('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [isOnline, setIsOnline] = useState(true);
  const [notificationCount, setNotificationCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const [stats, setStats] = useState(MOCK_STATS);
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);
  const [offlineCount, setOfflineCount] = useState(0);

  useEffect(() => { setActiveTab('home'); }, []);

  useFocusEffect(
    useCallback(() => {
      setActiveTab('home');
      loadOnlineStatus();
      loadOfflineCount();
      fetchStats();
      fetchNotifications();
    }, [])
  );

  const loadOnlineStatus = async () => {
    try { const status = await AsyncStorage.getItem('isOnline'); setIsOnline(status === 'true'); } 
    catch (e) { setIsOnline(true); }
  };

  const loadOfflineCount = async () => {
    try { const stored = await AsyncStorage.getItem('offlineRegistrations'); setOfflineCount(stored ? JSON.parse(stored).length : 0); } 
    catch (e) { setOfflineCount(0); }
  };

  const fetchStats = async () => {
    let count = 0;
    try { const stored = await AsyncStorage.getItem('offlineRegistrations'); if (stored) count = JSON.parse(stored).length; } catch (e) {}
    setOfflineCount(count);
    try {
      const response = await getDashboardStatsApi(Number(userId) || 1, (userType as string) || 'agent');
      if (response.success && response.data) {
        setStats([
          { value: String(response.data.todayRegistrations), label: 'Today', icon: 'person-add', color: '#4CAF50', bgColor: '#E8F5E9' },
          { value: String(response.data.pendingSync), label: 'Pending', icon: 'sync', color: '#FF9800', bgColor: '#FFF3E0' },
          { value: String(count), label: 'Offline', icon: 'cloud-offline', color: '#2196F3', bgColor: '#E3F2FD' },
          { value: `${response.data.successRate}%`, label: 'Success', icon: 'checkmark-circle', color: '#9C27B0', bgColor: '#F3E5F5' },
        ]);
      }
    } catch (error) {}
  };

  const fetchNotifications = async () => {
    try {
      const response = await getNotificationsApi(Number(userId) || 1, (userType as string) || 'agent');
      if (response.success && response.data?.length > 0) {
        setNotifications(response.data);
        setNotificationCount(response.data.filter((n: any) => !n.is_read).length);
      }
    } catch (error) {}
  };

  const simServices = [
    { title: 'New SIM', icon: 'add-circle', route: '/registration', color: '#4CAF50', bgColor: '#E8F5E9' },
    { title: 'Re-Register', icon: 'refresh-circle', route: '/reregistration', color: '#2196F3', bgColor: '#E3F2FD' },
    { title: 'Offline', icon: 'cloud-download', route: '/offlineregistration', color: '#FF9800', bgColor: '#FFF3E0' },
    { title: 'SIM Change', icon: 'swap-horizontal', route: '/simchange', color: '#9C27B0', bgColor: '#F3E5F5' },
  ];

  const networkServices = [
    { title: 'Choose Your Number', icon: 'call', subtitle: 'Select and activate your preferred number', route: '/choosenumber', color: '#00BCD4', bgColor: '#E0F7FA' },
  ];

  const toolsAndQueries = [
    { title: 'SIM Query', icon: 'search', route: '/simquery', color: '#795548', bgColor: '#EFEBE9' },
    { title: 'MSISDN Info', icon: 'information-circle', route: '/msisdninfo', color: '#607D8B', bgColor: '#ECEFF1' },
  ];

  const bottomTabs = [
    { name: 'Home', icon: 'home', key: 'home' },
    { name: 'Register', icon: 'add-circle', key: 'registrations' },
    { name: 'Profile', icon: 'person', key: 'profile' },
  ];

  const handleSearch = () => {
    if (!searchQuery.trim()) return;
    const number = searchQuery.trim();
    setSearchQuery('');
    router.push({ pathname: '/reregistration', params: { searchNumber: number, userId: userId, username: username } });
  };

  const handleScan = async () => {
    if (!isOnline) { Alert.alert('Offline', 'Scanning requires internet connection.'); return; }
    if (!permission?.granted) { const r = await requestPermission(); if (!r.granted) return; }
    setScannerOpen(true);
  };

  const handleBarcodeScanned = ({ data }: { data: string }) => {
    setScannerOpen(false);
    router.push({ pathname: '/registration', params: { scannedIMSI: data } });
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', onPress: () => router.replace('/login') },
    ]);
  };

  const toggleNotifications = () => {
    setShowNotifications(!showNotifications);
    if (notificationCount > 0 && !showNotifications) setNotificationCount(0);
  };

  const handleServicePress = (route?: string) => {
    if (!isOnline && route !== '/offlineregistration') {
      Alert.alert('Offline Mode', 'This feature requires an internet connection.');
      return;
    }
    if (route) {
      if (route === '/simchange' || route === '/choosenumber') {
        router.push({ pathname: route, params: { userId, username } });
      } else {
        router.push(route);
      }
    }
  };

  const handleSyncNow = async () => {
    if (!isOnline) { Alert.alert('Offline', 'Cannot sync while offline.'); return; }
    try {
      const stored = await AsyncStorage.getItem('offlineRegistrations');
      if (stored) {
        const offlineRegs = JSON.parse(stored);
        let uploaded = 0;
        for (const reg of offlineRegs) {
          try { const result = await newRegistrationApi({ ...reg, isOffline: false }); if (result.success) uploaded++; } catch (e) {}
        }
        if (uploaded > 0) { await AsyncStorage.removeItem('offlineRegistrations'); setOfflineCount(0); fetchStats(); }
        Alert.alert('Sync Complete', `Uploaded: ${uploaded}`);
      } else { Alert.alert('Sync', 'No offline records to sync.'); }
      fetchStats();
    } catch (error) { Alert.alert('Sync Error', 'Could not sync.'); }
  };

  const handleBottomTabPress = (tabKey: string) => {
    setActiveTab(tabKey);
    if (tabKey === 'registrations') {
      if (!isOnline) { Alert.alert('Offline', 'Registrations require internet connection.'); setActiveTab('home'); return; }
      router.push('/registration');
    } else if (tabKey === 'profile') {
      router.push('/profile');
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <View style={styles.headerTop}>
          <View style={styles.logoContainer}>
            <Image source={require('../../assets/images/logonav.png')} style={styles.logo} resizeMode="contain" />
          </View>
          <View style={styles.headerRight}>
            <View style={[styles.statusPill, { backgroundColor: isOnline ? '#E8F5E9' : '#FFEBEE' }]}>
              <View style={[styles.statusDot, { backgroundColor: isOnline ? colors.online : colors.offline }]} />
              <Text style={[styles.statusText, { color: isOnline ? '#2E7D32' : '#C62828' }]}>{isOnline ? 'Online' : 'Offline'}</Text>
            </View>
            <TouchableOpacity style={styles.iconBtn} onPress={toggleNotifications}>
              <Ionicons name="notifications-outline" size={22} color={colors.headerText} />
              {notificationCount > 0 && <View style={styles.badge}><Text style={styles.badgeText}>{notificationCount}</Text></View>}
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn} onPress={handleLogout}>
              <Ionicons name="log-out-outline" size={22} color={colors.headerText} />
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.welcomeSection}>
          <Text style={[styles.greeting, { color: colors.headerSubtext }]}>Welcome back,</Text>
          <Text style={[styles.agentName, { color: colors.headerText }]}>{username || 'Agent'}</Text>
        </View>
        <View style={styles.searchRow}>
          <View style={[styles.searchBar, { backgroundColor: isDark ? '#333' : 'rgba(255,255,255,0.95)' }]}>
            <Ionicons name="search" size={18} color={colors.textMuted} />
            <TextInput style={[styles.searchInput, { color: isDark ? '#fff' : '#333' }]} placeholder="Search number to re-register..." placeholderTextColor={colors.textMuted} value={searchQuery} onChangeText={setSearchQuery} onSubmitEditing={handleSearch} returnKeyType="search" keyboardType="phone-pad" />
            {searchQuery ? <TouchableOpacity onPress={() => setSearchQuery('')}><Ionicons name="close-circle" size={18} color={colors.textMuted} /></TouchableOpacity> : null}
          </View>
          <TouchableOpacity style={[styles.scanBtn, !isOnline && { opacity: 0.5 }]} onPress={handleScan}>
            <Ionicons name="scan-outline" size={20} color={colors.headerText} />
          </TouchableOpacity>
        </View>
      </View>

      {showNotifications && (
        <View style={[styles.notifDropdown, { backgroundColor: colors.card }]}>
          <View style={styles.notifHeader}><Text style={[styles.notifTitle, { color: colors.text }]}>Notifications</Text><TouchableOpacity onPress={() => setShowNotifications(false)}><Ionicons name="close" size={20} color={colors.textMuted} /></TouchableOpacity></View>
          {notifications.slice(0, 3).map((n: any, i: number) => (
            <View key={i} style={styles.notifItem}><View style={[styles.notifDot, { backgroundColor: colors.primary }]} /><View style={{ flex: 1 }}><Text style={[styles.notifItemTitle, { color: colors.text }]}>{n.title}</Text><Text style={[styles.notifMsg, { color: colors.textLight }]}>{n.message}</Text><Text style={[styles.notifTime, { color: colors.textMuted }]}>{n.time || n.created_at}</Text></View></View>
          ))}
        </View>
      )}

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.statsRow}>
          {stats.map((stat, index) => (
            <View key={index} style={[styles.statCard, { backgroundColor: stat.bgColor }]}>
              <View style={[styles.statIconCircle, { backgroundColor: stat.color + '20' }]}><Ionicons name={stat.icon as any} size={20} color={stat.color} /></View>
              <Text style={[styles.statValue, { color: stat.color }]}>{stat.value}</Text>
              <Text style={[styles.statLabel, { color: colors.textLight }]}>{stat.label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.section}><Text style={[styles.sectionTitle, { color: colors.text }]}>SIM Services</Text>
          <View style={styles.simServicesRow}>
            {simServices.map((service, index) => (
              <TouchableOpacity key={index} style={[styles.simServiceCard, { backgroundColor: colors.card }]} onPress={() => handleServicePress(service.route)}>
                <View style={[styles.simIconCircle, { backgroundColor: service.bgColor }]}><Ionicons name={service.icon as any} size={22} color={service.color} /></View>
                <Text style={[styles.simServiceText, { color: colors.text }]}>{service.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}><Text style={[styles.sectionTitle, { color: colors.text }]}>Network Services</Text>
          {networkServices.map((service, index) => (
            <TouchableOpacity key={index} style={[styles.networkCard, { backgroundColor: colors.card }]} onPress={() => handleServicePress(service.route)}>
              <View style={[styles.networkIconCircle, { backgroundColor: service.bgColor }]}><Ionicons name={service.icon as any} size={22} color={service.color} /></View>
              <View style={styles.networkContent}><Text style={[styles.networkTitle, { color: colors.text }]}>{service.title}</Text><Text style={[styles.networkSubtitle, { color: colors.textLight }]}>{service.subtitle}</Text></View>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.section}><Text style={[styles.sectionTitle, { color: colors.text }]}>Tools & Queries</Text>
          <View style={styles.toolsRow}>
            {toolsAndQueries.map((tool, index) => (
              <TouchableOpacity key={index} style={[styles.toolCard, { backgroundColor: colors.card }]} onPress={() => handleServicePress(tool.route)}>
                <View style={[styles.toolIconCircle, { backgroundColor: tool.bgColor }]}><Ionicons name={tool.icon as any} size={20} color={tool.color} /></View>
                <Text style={[styles.toolText, { color: colors.text }]}>{tool.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={[styles.syncCard, { backgroundColor: colors.card }]}>
          <View style={styles.syncContent}>
            <View style={styles.syncInfo}>
              <Ionicons name="cloud-upload-outline" size={28} color={colors.primary} />
              <View><Text style={[styles.syncTitle, { color: colors.text }]}>Sync Offline Data</Text><Text style={[styles.syncSubtitle, { color: colors.textLight }]}>{offlineCount} records pending</Text></View>
            </View>
            <TouchableOpacity style={[styles.syncBtn, { backgroundColor: colors.primary }]} onPress={handleSyncNow}><Text style={styles.syncBtnText}>Sync Now</Text></TouchableOpacity>
          </View>
        </View>
        <View style={styles.bottomPadding} />
      </ScrollView>

      <View style={[styles.bottomNav, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
        {bottomTabs.map((tab) => (
          <TouchableOpacity key={tab.key} style={styles.bottomTab} onPress={() => handleBottomTabPress(tab.key)}>
            <Ionicons name={(activeTab === tab.key ? tab.icon : tab.icon + '-outline') as any} size={22} color={activeTab === tab.key ? colors.tabActive : colors.tabInactive} />
            <Text style={[styles.bottomTabText, { color: activeTab === tab.key ? colors.tabActive : colors.tabInactive }]}>{tab.name}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScannerModal visible={scannerOpen} onClose={() => setScannerOpen(false)} onScan={handleBarcodeScanned} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 30) + 10 : 50, paddingBottom: 20, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  logoContainer: { width: 42, height: 42, borderRadius: 14, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', elevation: 3 },
  logo: { width: 30, height: 30 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statusPill: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, gap: 5 },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  statusText: { fontSize: 11, fontWeight: '700' },
  iconBtn: { padding: 6 },
  badge: { position: 'absolute', top: 0, right: 0, backgroundColor: '#FF4444', borderRadius: 8, width: 16, height: 16, justifyContent: 'center', alignItems: 'center' },
  badgeText: { color: '#fff', fontSize: 9, fontWeight: 'bold' },
  welcomeSection: { marginBottom: 16 },
  greeting: { fontSize: 14, fontWeight: '400' },
  agentName: { fontSize: 22, fontWeight: 'bold', marginTop: 2 },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  searchBar: { flex: 1, flexDirection: 'row', alignItems: 'center', borderRadius: 14, paddingHorizontal: 14, height: 44, gap: 8 },
  searchInput: { flex: 1, fontSize: 14 },
  scanBtn: { width: 44, height: 44, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.25)', justifyContent: 'center', alignItems: 'center' },
  notifDropdown: { marginHorizontal: 16, marginTop: -8, borderRadius: 16, padding: 16, elevation: 8, zIndex: 10 },
  notifHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  notifTitle: { fontSize: 16, fontWeight: 'bold' },
  notifItem: { flexDirection: 'row', marginBottom: 10, gap: 10 },
  notifDot: { width: 8, height: 8, borderRadius: 4, marginTop: 5 },
  notifItemTitle: { fontSize: 13, fontWeight: '600' },
  notifMsg: { fontSize: 12, marginTop: 2 },
  notifTime: { fontSize: 10, marginTop: 4 },
  scrollView: { flex: 1, marginTop: -8 },
  statsRow: { flexDirection: 'row', paddingHorizontal: 12, marginTop: 20, gap: 8 },
  statCard: { flex: 1, borderRadius: 16, padding: 14, alignItems: 'center', elevation: 2 },
  statIconCircle: { width: 38, height: 38, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  statValue: { fontSize: 22, fontWeight: 'bold' },
  statLabel: { fontSize: 10, marginTop: 2, fontWeight: '500' },
  section: { paddingHorizontal: 16, marginTop: 24 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 12 },
  simServicesRow: { flexDirection: 'row', gap: 8 },
  simServiceCard: { flex: 1, borderRadius: 16, padding: 16, alignItems: 'center', elevation: 2 },
  simIconCircle: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  simServiceText: { fontSize: 11, fontWeight: '600', textAlign: 'center', lineHeight: 14 },
  networkCard: { borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', marginBottom: 8, elevation: 2, gap: 12 },
  networkIconCircle: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  networkContent: { flex: 1 },
  networkTitle: { fontSize: 14, fontWeight: '600' },
  networkSubtitle: { fontSize: 11, marginTop: 2 },
  toolsRow: { flexDirection: 'row', gap: 8 },
  toolCard: { flex: 1, borderRadius: 16, padding: 16, alignItems: 'center', elevation: 2 },
  toolIconCircle: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  toolText: { fontSize: 11, fontWeight: '600', textAlign: 'center' },
  syncCard: { marginHorizontal: 16, marginTop: 24, borderRadius: 16, padding: 20, elevation: 2 },
  syncContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  syncInfo: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  syncTitle: { fontSize: 15, fontWeight: '600' },
  syncSubtitle: { fontSize: 12, marginTop: 2 },
  syncBtn: { borderRadius: 12, paddingHorizontal: 20, paddingVertical: 10 },
  syncBtnText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  bottomPadding: { height: 100 },
  bottomNav: { flexDirection: 'row', paddingTop: 10, paddingBottom: Platform.OS === 'ios' ? 25 : 15, borderTopWidth: 1, elevation: 10 },
  bottomTab: { flex: 1, alignItems: 'center', gap: 4 },
  bottomTabText: { fontSize: 11, fontWeight: '600' },
});