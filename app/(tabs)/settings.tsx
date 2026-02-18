import { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SectionList,
  TextInput,
  Switch,
  TouchableOpacity,
  Alert,
  Linking,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors } from '../../constants/Colors';

const STORAGE_KEYS = {
  userName: '@auction_user_name',
  notificationEnabled: '@auction_notification',
};

const LINKS = [
  { label: '🏛️ 대법원 경매정보', url: 'https://www.courtauction.go.kr' },
  { label: '🏠 지지옥션', url: 'https://www.ggi.co.kr' },
  { label: '📄 등기부등본 열람', url: 'https://www.iros.go.kr' },
];

type SectionItem =
  | { type: 'profile' }
  | { type: 'notification' }
  | { type: 'reset' }
  | { type: 'info'; label: string; value: string }
  | { type: 'link'; label: string; url: string }
  | { type: 'subscription' };

type Section = { title: string; data: SectionItem[] };

export default function SettingsScreen() {
  const [userName, setUserName] = useState('');
  const [savedName, setSavedName] = useState('');
  const [notificationEnabled, setNotificationEnabled] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);

  useEffect(() => {
    (async () => {
      const name = await AsyncStorage.getItem(STORAGE_KEYS.userName);
      if (name) {
        setUserName(name);
        setSavedName(name);
      }
      const notif = await AsyncStorage.getItem(STORAGE_KEYS.notificationEnabled);
      if (notif !== null) setNotificationEnabled(notif === 'true');
    })();
  }, []);

  const saveName = useCallback(async () => {
    const trimmed = userName.trim();
    await AsyncStorage.setItem(STORAGE_KEYS.userName, trimmed);
    setSavedName(trimmed);
    setIsEditingName(false);
  }, [userName]);

  const toggleNotification = useCallback(async (val: boolean) => {
    setNotificationEnabled(val);
    await AsyncStorage.setItem(STORAGE_KEYS.notificationEnabled, String(val));
  }, []);

  const resetData = useCallback(() => {
    Alert.alert(
      '학습 데이터 초기화',
      '모든 진도와 퀴즈 점수가 삭제됩니다.\n정말 초기화하시겠습니까?',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '초기화',
          style: 'destructive',
          onPress: async () => {
            const allKeys = await AsyncStorage.getAllKeys();
            const dataKeys = allKeys.filter(
              (k) =>
                k.startsWith('@auction_progress') ||
                k.startsWith('@auction_quiz') ||
                k.startsWith('@quiz_')
            );
            if (dataKeys.length > 0) await AsyncStorage.multiRemove(dataKeys);
            Alert.alert('완료', '학습 데이터가 초기화되었습니다.');
          },
        },
      ],
    );
  }, []);

  const sections: Section[] = [
    {
      title: '👤 프로필',
      data: [{ type: 'profile' }],
    },
    {
      title: '🔔 알림',
      data: [{ type: 'notification' }],
    },
    {
      title: '🗑️ 데이터 관리',
      data: [{ type: 'reset' }],
    },
    {
      title: '🔗 유용한 링크',
      data: LINKS.map((l) => ({ type: 'link' as const, ...l })),
    },
    {
      title: '💎 구독',
      data: [{ type: 'subscription' }],
    },
    {
      title: 'ℹ️ 앱 정보',
      data: [
        { type: 'info', label: '버전', value: '1.0.0' },
        { type: 'info', label: '개발자', value: '경매마스터 팀' },
        { type: 'info', label: 'SDK', value: 'Expo SDK 54' },
      ],
    },
  ];

  const renderItem = ({ item }: { item: SectionItem }) => {
    switch (item.type) {
      case 'profile':
        return (
          <View style={styles.card}>
            <Text style={styles.itemLabel}>이름</Text>
            {isEditingName ? (
              <View style={styles.nameRow}>
                <TextInput
                  style={styles.nameInput}
                  value={userName}
                  onChangeText={setUserName}
                  placeholder="이름을 입력하세요"
                  placeholderTextColor={Colors.textSecondary}
                  autoFocus
                  onSubmitEditing={saveName}
                />
                <TouchableOpacity style={styles.saveBtn} onPress={saveName}>
                  <Text style={styles.saveBtnText}>저장</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.nameRow}
                onPress={() => setIsEditingName(true)}
              >
                <Text style={styles.nameDisplay}>
                  {savedName || '이름을 설정하세요'}
                </Text>
                <Text style={styles.editIcon}>✏️</Text>
              </TouchableOpacity>
            )}
          </View>
        );

      case 'notification':
        return (
          <View style={[styles.card, styles.row]}>
            <View>
              <Text style={styles.itemLabel}>학습 알림</Text>
              <Text style={styles.itemSub}>매일 학습 리마인더를 받습니다</Text>
            </View>
            <Switch
              value={notificationEnabled}
              onValueChange={toggleNotification}
              trackColor={{ false: Colors.border, true: Colors.primaryLight }}
              thumbColor={Colors.white}
            />
          </View>
        );

      case 'reset':
        return (
          <TouchableOpacity style={[styles.card, styles.resetBtn]} onPress={resetData}>
            <Text style={styles.resetText}>🗑️ 학습 데이터 초기화</Text>
            <Text style={styles.resetSub}>진도 및 퀴즈 점수를 모두 삭제합니다</Text>
          </TouchableOpacity>
        );

      case 'link':
        return (
          <TouchableOpacity
            style={styles.card}
            onPress={() => Linking.openURL(item.url)}
          >
            <Text style={styles.linkText}>{item.label}</Text>
            <Text style={styles.linkUrl}>{item.url}</Text>
          </TouchableOpacity>
        );

      case 'subscription':
        return (
          <View style={[styles.card, styles.subscriptionCard]}>
            <Text style={styles.subscriptionTitle}>💎 프리미엄 구독</Text>
            <Text style={styles.subscriptionDesc}>
              고급 학습 자료와 모의고사를 이용하세요
            </Text>
            <TouchableOpacity style={styles.subscriptionBtn} disabled>
              <Text style={styles.subscriptionBtnText}>준비 중</Text>
            </TouchableOpacity>
          </View>
        );

      case 'info':
        return (
          <View style={[styles.card, styles.row]}>
            <Text style={styles.itemLabel}>{item.label}</Text>
            <Text style={styles.infoValue}>{item.value}</Text>
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <SectionList
      style={styles.container}
      contentContainerStyle={styles.content}
      sections={sections}
      keyExtractor={(_, i) => String(i)}
      renderItem={renderItem}
      renderSectionHeader={({ section: { title } }) => (
        <Text style={styles.sectionHeader}>{title}</Text>
      )}
      stickySectionHeadersEnabled={false}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={
        <View style={styles.header}>
          <Text style={styles.headerEmoji}>⚙️</Text>
          <Text style={styles.headerTitle}>설정</Text>
        </View>
      }
      ListFooterComponent={<View style={{ height: 40 }} />}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 16,
  },
  header: {
    alignItems: 'center',
    marginBottom: 8,
    paddingTop: 8,
  },
  headerEmoji: {
    fontSize: 40,
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  sectionHeader: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.primary,
    marginTop: 20,
    marginBottom: 8,
    marginLeft: 4,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } },
      android: { elevation: 1 },
    }),
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
  },
  itemSub: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  nameInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.primaryLight,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 15,
    color: Colors.text,
  },
  saveBtn: {
    marginLeft: 8,
    backgroundColor: Colors.primary,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  saveBtnText: {
    color: Colors.white,
    fontWeight: '600',
    fontSize: 14,
  },
  nameDisplay: {
    flex: 1,
    fontSize: 15,
    color: Colors.textSecondary,
  },
  editIcon: {
    fontSize: 16,
  },
  resetBtn: {
    borderWidth: 1,
    borderColor: '#FCA5A5',
    backgroundColor: '#FFF5F5',
  },
  resetText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#DC2626',
  },
  resetSub: {
    fontSize: 12,
    color: '#EF4444',
    marginTop: 4,
  },
  linkText: {
    fontSize: 15,
    fontWeight: '500',
    color: Colors.primary,
  },
  linkUrl: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  subscriptionCard: {
    borderWidth: 1,
    borderColor: Colors.primaryLight,
    alignItems: 'center',
  },
  subscriptionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.primary,
  },
  subscriptionDesc: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  subscriptionBtn: {
    marginTop: 12,
    backgroundColor: Colors.border,
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingVertical: 10,
  },
  subscriptionBtnText: {
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  infoValue: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
});
