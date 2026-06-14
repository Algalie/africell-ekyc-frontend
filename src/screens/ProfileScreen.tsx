import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  SafeAreaView, Alert, Platform, StatusBar, Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../context/ThemeContext';
import { getDashboardStatsApi } from '../services/api';

export default function ProfileScreen() {
  const router = useRouter();
  const { username, userId, userType, role } = useLocalSearchParams();
  const { isDark, toggleTheme, colors } = useTheme();
  const [isOnline, setIsOnline] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [stats, setStats] = useState({ today: 0, offline: 0 });
  const [todayRegistrations, setTodayRegistrations] = useState<any[]>([]);

  useEffect(() => {
    loadOnlineStatus();
    fetchStats();
    loadOfflineRegistrations();
  }, []);

  const loadOnlineStatus = async () => {
    try {
      const s = await AsyncStorage.getItem('isOnline');
      if (s !== null) setIsOnline(s === 'true');
    } catch (e) {}
  };

  const saveOnlineStatus = async (value: boolean) => {
    try { await AsyncStorage.setItem('isOnline', value.toString()); } catch (e) {}
  };

  const toggleOnlineStatus = (value: boolean) => {
    setIsOnline(value);
    saveOnlineStatus(value);
  };

  const fetchStats = async () => {
    try {
      const r = await getDashboardStatsApi(Number(userId) || 1, (userType as string) || 'agent');
      if (r.success && r.data) {
        setStats({
          today: r.data.todayRegistrations || 0,
          offline: r.data.offlineRecords || 0,
        });
      }
    } catch (e) {}
  };

  const loadOfflineRegistrations = async () => {
    try {
      const s = await AsyncStorage.getItem('offlineRegistrations');
      if (s) setTodayRegistrations(JSON.parse(s));
    } catch (e) {}
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: () => router.replace('/login') },
    ]);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.headerText} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.headerText }]}>Profile</Text>
        <TouchableOpacity onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={24} color={colors.headerText} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={[styles.profileCard, { backgroundColor: colors.card }]}>
          <View style={[styles.avatarCircle, { backgroundColor: colors.primaryLight }]}>
            <Ionicons name="person" size={50} color={colors.primary} />
          </View>
          <Text style={[styles.profileName, { color: colors.text }]}>{username || 'Agent'}</Text>
          <Text style={[styles.profileRole, { color: colors.primary, backgroundColor: colors.primaryLight }]}>{role || 'Agent'}</Text>
          <View style={[styles.statusPill, { backgroundColor: isOnline ? '#E8F5E9' : '#FFEBEE' }]}>
            <View style={[styles.statusDot, { backgroundColor: isOnline ? colors.online : colors.offline }]} />
            <Text style={[styles.statusText, { color: isOnline ? '#2E7D32' : '#C62828' }]}>{isOnline ? 'Online' : 'Offline'}</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: colors.card }]}>
            <Ionicons name="today-outline" size={22} color={colors.primary} />
            <Text style={[styles.statValue, { color: colors.text }]}>{stats.today}</Text>
            <Text style={[styles.statLabel, { color: colors.textLight }]}>Today</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.card }]}>
            <Ionicons name="cloud-offline-outline" size={22} color={colors.warning} />
            <Text style={[styles.statValue, { color: colors.text }]}>{todayRegistrations.length}</Text>
            <Text style={[styles.statLabel, { color: colors.textLight }]}>Offline</Text>
          </View>
        </View>

        <View style={[styles.sectionCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Settings</Text>

          <View style={[styles.settingRow, { borderBottomColor: colors.borderLight }]}>
            <View style={styles.settingLeft}>
              <Ionicons name="notifications-outline" size={20} color={colors.text} />
              <Text style={[styles.settingText, { color: colors.text }]}>Notifications</Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: '#E0E0E0', true: colors.primaryLight }}
              thumbColor={notificationsEnabled ? colors.primary : '#999'}
            />
          </View>

          <View style={[styles.settingRow, { borderBottomColor: colors.borderLight }]}>
            <View style={styles.settingLeft}>
              <Ionicons name="wifi-outline" size={20} color={colors.text} />
              <Text style={[styles.settingText, { color: colors.text }]}>Online Status</Text>
            </View>
            <Switch
              value={isOnline}
              onValueChange={toggleOnlineStatus}
              trackColor={{ false: '#E0E0E0', true: colors.primaryLight }}
              thumbColor={isOnline ? colors.online : colors.offline}
            />
          </View>

          <View style={[styles.settingRow, { borderBottomWidth: 0 }]}>
            <View style={styles.settingLeft}>
              <Ionicons name="moon-outline" size={20} color={colors.text} />
              <Text style={[styles.settingText, { color: colors.text }]}>Dark Mode</Text>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: '#E0E0E0', true: colors.primaryLight }}
              thumbColor={isDark ? colors.primary : '#999'}
            />
          </View>
        </View>

        <View style={[styles.sectionCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>My Registrations ({todayRegistrations.length})</Text>
          {todayRegistrations.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="document-text-outline" size={40} color={colors.textMuted} />
              <Text style={[styles.emptyText, { color: colors.textMuted }]}>No offline registrations</Text>
            </View>
          ) : (
            todayRegistrations.map((reg: any, index: number) => (
              <View key={index} style={[styles.regItem, { backgroundColor: colors.inputBg }]}>
                <View style={[styles.regIcon, { backgroundColor: colors.primaryLight }]}>
                  <Ionicons name="person-outline" size={20} color={colors.primary} />
                </View>
                <View style={styles.regContent}>
                  <Text style={[styles.regName, { color: colors.text }]}>{reg.firstName} {reg.lastName}</Text>
                  <Text style={[styles.regNumber, { color: colors.textLight }]}>{reg.phoneNumber}</Text>
                </View>
                <View style={styles.regBadge}>
                  <Text style={styles.regBadgeText}>Offline</Text>
                </View>
              </View>
            ))
          )}
        </View>

        <TouchableOpacity
          style={[styles.logoutBtn, { backgroundColor: colors.card, borderColor: '#FFCDD2' }]}
          onPress={handleLogout}
        >
          <Ionicons name="log-out-outline" size={20} color={colors.error} />
          <Text style={[styles.logoutBtnText, { color: colors.error }]}>Logout</Text>
        </TouchableOpacity>

        <Text style={[styles.versionText, { color: colors.textMuted }]}>eKYC Africell SL v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 18,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 30) + 10 : 50,
  },
  backBtn: { padding: 5 },
  headerTitle: { fontSize: 20, fontWeight: 'bold' },
  scrollView: { flex: 1, paddingHorizontal: 16, paddingTop: 16 },
  profileCard: {
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
    elevation: 2,
  },
  avatarCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  profileName: { fontSize: 22, fontWeight: 'bold' },
  profileRole: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 10,
    overflow: 'hidden',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 6,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontSize: 12, fontWeight: '600' },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  statCard: {
    flex: 1,
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    elevation: 2,
  },
  statValue: { fontSize: 24, fontWeight: 'bold', marginTop: 8 },
  statLabel: { fontSize: 11, marginTop: 4 },
  sectionCard: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    elevation: 2,
  },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 14 },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  settingLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  settingText: { fontSize: 15 },
  emptyState: { alignItems: 'center', paddingVertical: 30 },
  emptyText: { fontSize: 13, marginTop: 8 },
  regItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    gap: 10,
  },
  regIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  regContent: { flex: 1 },
  regName: { fontSize: 14, fontWeight: '600' },
  regNumber: { fontSize: 12, marginTop: 2 },
  regBadge: {
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  regBadgeText: { fontSize: 10, fontWeight: '600', color: '#E65100' },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    paddingVertical: 14,
    marginTop: 8,
    gap: 8,
    borderWidth: 1,
  },
  logoutBtnText: { fontSize: 15, fontWeight: '600' },
  versionText: { textAlign: 'center', fontSize: 11, marginTop: 16 },
});