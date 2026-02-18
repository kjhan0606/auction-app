import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/Colors';
import curriculum from '../../data/curriculum';
import { useProgress, topicId } from '../../hooks/useProgress';
import ProgressBar from '../../components/ProgressBar';

const MONTH_ICONS = ['📘', '⚡', '🏆'];

export default function CurriculumScreen() {
  const router = useRouter();
  const { getProgress, loaded } = useProgress();

  const getMonthTopicIds = (month: (typeof curriculum.months)[0]) => {
    const ids: string[] = [];
    month.weeks.forEach((w) =>
      w.topics.forEach((_, ti) => ids.push(topicId(month.month, w.week, ti)))
    );
    return ids;
  };

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>
      <Text style={styles.header}>{curriculum.title}</Text>
      <Text style={styles.subtitle}>3개월 완성 로드맵</Text>

      {curriculum.months.map((m, i) => {
        const ids = getMonthTopicIds(m);
        const progress = loaded ? getProgress(ids) : 0;
        return (
          <TouchableOpacity
            key={m.month}
            style={styles.card}
            activeOpacity={0.7}
            onPress={() => router.push(`/curriculum/${m.month}`)}
          >
            <View style={styles.cardHeader}>
              <Text style={styles.icon}>{MONTH_ICONS[i]}</Text>
              <View style={styles.cardTitle}>
                <Text style={styles.monthLabel}>{m.month}개월차</Text>
                <Text style={styles.monthTitle}>{m.title}</Text>
              </View>
              <Text style={styles.weekCount}>{m.weeks.length}주</Text>
            </View>
            <ProgressBar progress={progress} />
          </TouchableOpacity>
        );
      })}

      <View style={styles.totalCard}>
        <Text style={styles.totalLabel}>전체 진도율</Text>
        <ProgressBar
          progress={
            loaded
              ? getProgress(
                  curriculum.months.flatMap((m) =>
                    m.weeks.flatMap((w) =>
                      w.topics.map((_, ti) => topicId(m.month, w.week, ti))
                    )
                  )
                )
              : 0
          }
          height={12}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: Colors.background },
  container: { padding: 20, paddingBottom: 40 },
  header: { fontSize: 24, fontWeight: 'bold', color: Colors.primary, textAlign: 'center', marginTop: 12 },
  subtitle: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', marginBottom: 24 },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  icon: { fontSize: 40, marginRight: 16 },
  cardTitle: { flex: 1 },
  monthLabel: { fontSize: 12, color: Colors.primaryLight, fontWeight: '600' },
  monthTitle: { fontSize: 20, fontWeight: 'bold', color: Colors.text },
  weekCount: { fontSize: 13, color: Colors.textSecondary, backgroundColor: Colors.background, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, overflow: 'hidden' },
  totalCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 20,
    marginTop: 8,
    borderWidth: 2,
    borderColor: Colors.primaryLight,
  },
  totalLabel: { fontSize: 16, fontWeight: '600', color: Colors.primary, marginBottom: 12 },
});
