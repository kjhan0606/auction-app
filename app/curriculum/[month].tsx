import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Colors } from '../../constants/Colors';
import curriculum from '../../data/curriculum';
import { useProgress, topicId } from '../../hooks/useProgress';
import ProgressBar from '../../components/ProgressBar';

export default function MonthScreen() {
  const { month } = useLocalSearchParams<{ month: string }>();
  const router = useRouter();
  const { getProgress, loaded } = useProgress();

  const monthNum = Number(month);
  const data = curriculum.months.find((m) => m.month === monthNum);
  if (!data) return <Text>데이터 없음</Text>;

  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: `${data.month}개월차: ${data.title}`, headerTintColor: Colors.primary, headerStyle: { backgroundColor: Colors.white } }} />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>
        {data.weeks.map((w) => {
          const ids = w.topics.map((_, ti) => topicId(monthNum, w.week, ti));
          const progress = loaded ? getProgress(ids) : 0;
          return (
            <TouchableOpacity
              key={w.week}
              style={styles.card}
              activeOpacity={0.7}
              onPress={() => router.push(`/curriculum/week/${w.week}?month=${monthNum}`)}
            >
              <View style={styles.row}>
                <View style={styles.weekBadge}>
                  <Text style={styles.weekNum}>{w.week}</Text>
                  <Text style={styles.weekLabel}>주차</Text>
                </View>
                <View style={styles.info}>
                  <Text style={styles.weekTitle}>{w.title}</Text>
                  <Text style={styles.topicCount}>{w.topics.length}개 토픽</Text>
                </View>
              </View>
              <ProgressBar progress={progress} height={6} />
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: Colors.background },
  container: { padding: 20, paddingBottom: 40 },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 18,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  weekBadge: { width: 52, height: 52, borderRadius: 14, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  weekNum: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
  weekLabel: { fontSize: 10, color: '#ccd5f6' },
  info: { flex: 1 },
  weekTitle: { fontSize: 17, fontWeight: '600', color: Colors.text },
  topicCount: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
});
