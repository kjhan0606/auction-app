import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Colors } from '../../constants/Colors';
import { useProgress, topicId } from '../../hooks/useProgress';
import { useQuizScore } from '../../hooks/useQuizScore';
import curriculum from '../../data/curriculum';

const { width } = Dimensions.get('window');

function formatDate() {
  const d = new Date();
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 (${days[d.getDay()]})`;
}

// Circular progress component
function CircularProgress({ progress, size = 120 }: { progress: number; size?: number }) {
  const pct = Math.round(progress * 100);
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {/* Background circle using View border */}
      <View style={{
        width: size, height: size, borderRadius: size / 2,
        borderWidth: strokeWidth, borderColor: '#E0E7FF',
        position: 'absolute',
      }} />
      {/* We'll use a simple percentage display since SVG isn't available without extra deps */}
      <View style={{
        width: size - strokeWidth * 2, height: size - strokeWidth * 2,
        borderRadius: (size - strokeWidth * 2) / 2,
        backgroundColor: Colors.white,
        alignItems: 'center', justifyContent: 'center',
      }}>
        <Text style={{ fontSize: size * 0.28, fontWeight: 'bold', color: Colors.primary }}>{pct}%</Text>
        <Text style={{ fontSize: size * 0.11, color: Colors.textSecondary }}>완료</Text>
      </View>
      {/* Progress arc approximation using border */}
      {progress > 0 && (
        <View style={{
          position: 'absolute', width: size, height: size, borderRadius: size / 2,
          borderWidth: strokeWidth, borderColor: Colors.primary,
          borderTopColor: progress < 0.25 ? '#E0E7FF' : Colors.primary,
          borderRightColor: progress < 0.5 ? '#E0E7FF' : Colors.primary,
          borderBottomColor: progress < 0.75 ? '#E0E7FF' : Colors.primary,
          borderLeftColor: progress < 1 ? '#E0E7FF' : Colors.primary,
          transform: [{ rotate: '-45deg' }],
        }} />
      )}
    </View>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const { completed, loaded, getProgress } = useProgress();
  const { scores, loading } = useQuizScore();

  // Compute all topic IDs
  const allTopicIds = useMemo(() => {
    const ids: string[] = [];
    (curriculum as any).months.forEach((m: any) => {
      m.weeks.forEach((w: any) => {
        w.topics.forEach((_: any, i: number) => {
          ids.push(topicId(m.month, w.week, i));
        });
      });
    });
    return ids;
  }, []);

  const overallProgress = useMemo(() => {
    if (!loaded || allTopicIds.length === 0) return 0;
    return getProgress(allTopicIds);
  }, [loaded, completed, allTopicIds, getProgress]);

  // Find current week (first incomplete week)
  const currentWeek = useMemo(() => {
    for (const m of (curriculum as any).months) {
      for (const w of m.weeks) {
        const weekIds = w.topics.map((_: any, i: number) => topicId(m.month, w.week, i));
        const weekProgress = getProgress(weekIds);
        if (weekProgress < 1) {
          return { month: m.month, week: w.week, title: w.title, monthTitle: m.title, progress: weekProgress, topicCount: w.topics.length };
        }
      }
    }
    // All done
    const lastMonth = (curriculum as any).months[(curriculum as any).months.length - 1];
    const lastWeek = lastMonth.weeks[lastMonth.weeks.length - 1];
    return { month: lastMonth.month, week: lastWeek.week, title: lastWeek.title, monthTitle: lastMonth.title, progress: 1, topicCount: lastWeek.topics.length };
  }, [loaded, completed, getProgress]);

  // Quiz stats
  const quizStats = useMemo(() => {
    const entries = Object.values(scores);
    const count = entries.length;
    if (count === 0) return { count: 0, avg: 0 };
    const avg = entries.reduce((sum, s) => sum + (s.bestScore / s.totalQuestions) * 100, 0) / count;
    return { count, avg: Math.round(avg) };
  }, [scores]);

  if (!loaded || loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: Colors.textSecondary, fontSize: 16 }}>로딩 중...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {/* Greeting */}
      <View style={styles.greeting}>
        <Text style={styles.greetingText}>안녕하세요! 👋</Text>
        <Text style={styles.dateText}>{formatDate()}</Text>
      </View>

      {/* Overall Progress Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>📊 전체 학습 진도</Text>
        <View style={styles.progressCenter}>
          <CircularProgress progress={overallProgress} size={130} />
        </View>
        <Text style={styles.progressSubtext}>
          {allTopicIds.filter(id => completed[id]).length} / {allTopicIds.length} 토픽 완료
        </Text>
      </View>

      {/* Current Week Card */}
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.7}
        onPress={() => router.push(`/(tabs)/curriculum?week=${currentWeek.week}` as any)}
      >
        <Text style={styles.cardTitle}>📖 이번 주 학습</Text>
        <View style={styles.weekInfo}>
          <View style={styles.weekBadge}>
            <Text style={styles.weekBadgeText}>Week {currentWeek.week}</Text>
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.weekTitle}>{currentWeek.title}</Text>
            <Text style={styles.weekSub}>{currentWeek.monthTitle} · {currentWeek.topicCount}개 토픽</Text>
          </View>
          <Text style={{ fontSize: 20, color: Colors.textSecondary }}>›</Text>
        </View>
        {/* Week progress bar */}
        <View style={styles.weekProgressBg}>
          <View style={[styles.weekProgressFill, { width: `${Math.round(currentWeek.progress * 100)}%` as any }]} />
        </View>
        <Text style={styles.weekProgressText}>{Math.round(currentWeek.progress * 100)}% 진행</Text>
      </TouchableOpacity>

      {/* Quiz Score Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>🎯 퀴즈 점수</Text>
        <View style={styles.quizRow}>
          <View style={styles.quizStat}>
            <Text style={styles.quizStatValue}>{quizStats.count}</Text>
            <Text style={styles.quizStatLabel}>완료한 퀴즈</Text>
          </View>
          <View style={styles.quizDivider} />
          <View style={styles.quizStat}>
            <Text style={styles.quizStatValue}>{quizStats.count > 0 ? `${quizStats.avg}점` : '-'}</Text>
            <Text style={styles.quizStatLabel}>평균 점수</Text>
          </View>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.actionsSection}>
        <Text style={styles.cardTitle}>⚡ 빠른 액션</Text>
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: Colors.primary }]}
            onPress={() => router.push(`/(tabs)/curriculum?week=${currentWeek.week}` as any)}
          >
            <Text style={styles.actionIcon}>📚</Text>
            <Text style={styles.actionLabel}>학습{'\n'}계속하기</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: Colors.primaryLight }]}
            onPress={() => router.push('/(tabs)/quiz' as any)}
          >
            <Text style={styles.actionIcon}>✏️</Text>
            <Text style={styles.actionLabel}>퀴즈{'\n'}풀기</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: '#7C3AED' }]}
            onPress={() => router.push('/(tabs)/glossary' as any)}
          >
            <Text style={styles.actionIcon}>🔍</Text>
            <Text style={styles.actionLabel}>용어{'\n'}검색</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 20,
    paddingTop: 60,
  },
  greeting: {
    marginBottom: 24,
  },
  greetingText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.text,
  },
  dateText: {
    fontSize: 15,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 16,
  },
  progressCenter: {
    alignItems: 'center',
    marginBottom: 12,
  },
  progressSubtext: {
    textAlign: 'center',
    fontSize: 14,
    color: Colors.textSecondary,
  },
  weekInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  weekBadge: {
    backgroundColor: Colors.primary,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  weekBadgeText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
  },
  weekTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  weekSub: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  weekProgressBg: {
    height: 8,
    backgroundColor: '#E0E7FF',
    borderRadius: 4,
    overflow: 'hidden',
  },
  weekProgressFill: {
    height: 8,
    backgroundColor: Colors.primary,
    borderRadius: 4,
  },
  weekProgressText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 6,
    textAlign: 'right',
  },
  quizRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quizStat: {
    flex: 1,
    alignItems: 'center',
  },
  quizStatValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  quizStatLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  quizDivider: {
    width: 1,
    height: 40,
    backgroundColor: Colors.border,
  },
  actionsSection: {
    marginBottom: 16,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  actionBtn: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  actionIcon: {
    fontSize: 28,
    marginBottom: 8,
  },
  actionLabel: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 18,
  },
});
