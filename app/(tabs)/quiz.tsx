import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { quizzes } from '../../data/quizzes';
import { useQuizScore } from '../../hooks/useQuizScore';

const PRIMARY = '#1E40AF';
const GREEN = '#16A34A';

export default function QuizListScreen() {
  const router = useRouter();
  const { scores, loading, refresh } = useQuizScore();

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={PRIMARY} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.header}>📝 주차별 퀴즈</Text>
      <Text style={styles.subtitle}>각 주차의 학습 내용을 퀴즈로 복습하세요</Text>

      {quizzes.map((quiz) => {
        const score = scores[quiz.week];
        const completed = !!score;

        return (
          <TouchableOpacity
            key={quiz.week}
            style={[styles.card, completed && styles.cardCompleted]}
            onPress={() => router.push(`/quiz/${quiz.week}`)}
            activeOpacity={0.7}
          >
            <View style={styles.cardHeader}>
              <View style={styles.weekBadge}>
                <Text style={styles.weekText}>{quiz.week}주차</Text>
              </View>
              {completed && (
                <Ionicons name="checkmark-circle" size={24} color={GREEN} />
              )}
            </View>

            <Text style={styles.cardTitle}>{quiz.title}</Text>
            <Text style={styles.cardInfo}>{quiz.questions.length}문제</Text>

            {completed && score && (
              <View style={styles.scoreRow}>
                <Ionicons name="trophy" size={16} color="#F59E0B" />
                <Text style={styles.scoreText}>
                  최고 점수: {score.bestScore}/{score.totalQuestions}
                </Text>
              </View>
            )}

            <View style={styles.startRow}>
              <Text style={styles.startText}>
                {completed ? '다시 풀기' : '시작하기'}
              </Text>
              <Ionicons name="arrow-forward" size={16} color={PRIMARY} />
            </View>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F4FF' },
  content: { padding: 20, paddingBottom: 40 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { fontSize: 24, fontWeight: 'bold', color: '#1F2937', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#6B7280', marginBottom: 20 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardCompleted: { borderColor: GREEN, borderWidth: 1.5 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  weekBadge: {
    backgroundColor: PRIMARY,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  weekText: { color: '#FFFFFF', fontSize: 13, fontWeight: '600' },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#1F2937', marginBottom: 4 },
  cardInfo: { fontSize: 13, color: '#6B7280', marginBottom: 8 },
  scoreRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  scoreText: { fontSize: 14, color: '#F59E0B', fontWeight: '600' },
  startRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 4, marginTop: 4 },
  startText: { fontSize: 14, color: PRIMARY, fontWeight: '600' },
});
