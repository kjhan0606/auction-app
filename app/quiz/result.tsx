import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const PRIMARY = '#1E40AF';
const GREEN = '#16A34A';
const RED = '#DC2626';

export default function QuizResultScreen() {
  const { week, score, total, results: resultsStr } = useLocalSearchParams<{
    week: string; score: string; total: string; results: string;
  }>();
  const router = useRouter();

  const scoreNum = parseInt(score!, 10);
  const totalNum = parseInt(total!, 10);
  const percentage = Math.round((scoreNum / totalNum) * 100);
  const results = JSON.parse(resultsStr || '[]') as { question: any; userAnswer: any; correct: boolean }[];
  const wrongAnswers = results.filter(r => !r.correct);

  const getEmoji = () => {
    if (percentage === 100) return '🏆';
    if (percentage >= 80) return '🎉';
    if (percentage >= 60) return '👍';
    return '💪';
  };

  const getMessage = () => {
    if (percentage === 100) return '완벽합니다!';
    if (percentage >= 80) return '잘했어요!';
    if (percentage >= 60) return '좋아요, 조금만 더!';
    return '다시 도전해봐요!';
  };

  return (
    <>
      <Stack.Screen options={{ title: '퀴즈 결과', headerStyle: { backgroundColor: PRIMARY }, headerTintColor: '#fff', headerBackVisible: false }} />
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        {/* Score Card */}
        <View style={styles.scoreCard}>
          <Text style={styles.emoji}>{getEmoji()}</Text>
          <Text style={styles.message}>{getMessage()}</Text>
          <Text style={styles.scoreMain}>{scoreNum} / {totalNum}</Text>
          <Text style={styles.percentage}>{percentage}%</Text>

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Ionicons name="checkmark-circle" size={20} color={GREEN} />
              <Text style={styles.statText}>정답 {scoreNum}개</Text>
            </View>
            <View style={styles.statItem}>
              <Ionicons name="close-circle" size={20} color={RED} />
              <Text style={styles.statText}>오답 {totalNum - scoreNum}개</Text>
            </View>
          </View>
        </View>

        {/* Wrong answers review */}
        {wrongAnswers.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>❌ 오답 리뷰</Text>
            {wrongAnswers.map((item, idx) => {
              const q = item.question;
              const correctLabel = q.type === 'ox'
                ? (q.answer ? 'O' : 'X')
                : q.options?.[q.answer as number] || '';
              const userLabel = q.type === 'ox'
                ? (item.userAnswer ? 'O' : 'X')
                : q.options?.[item.userAnswer as number] || '';

              return (
                <View key={idx} style={styles.reviewCard}>
                  <Text style={styles.reviewQuestion}>{q.question}</Text>
                  <View style={styles.answerRow}>
                    <Text style={styles.wrongAnswer}>내 답: {userLabel}</Text>
                    <Text style={styles.correctAnswer}>정답: {correctLabel}</Text>
                  </View>
                  <Text style={styles.reviewExplanation}>{q.explanation}</Text>
                </View>
              );
            })}
          </>
        )}

        {/* Buttons */}
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => router.replace(`/quiz/${week}`)}
            activeOpacity={0.7}
          >
            <Ionicons name="refresh" size={20} color={PRIMARY} />
            <Text style={styles.retryText}>다시 풀기</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.homeButton}
            onPress={() => router.replace('/(tabs)/quiz')}
            activeOpacity={0.7}
          >
            <Ionicons name="list" size={20} color="#fff" />
            <Text style={styles.homeText}>목록으로</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F4FF' },
  content: { padding: 20, paddingBottom: 40 },
  scoreCard: {
    backgroundColor: '#fff', borderRadius: 20, padding: 32, alignItems: 'center',
    marginBottom: 24, borderWidth: 1, borderColor: '#E5E7EB',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 12, elevation: 3,
  },
  emoji: { fontSize: 48, marginBottom: 8 },
  message: { fontSize: 20, fontWeight: 'bold', color: '#1F2937', marginBottom: 16 },
  scoreMain: { fontSize: 48, fontWeight: 'bold', color: PRIMARY, marginBottom: 4 },
  percentage: { fontSize: 18, color: '#6B7280', marginBottom: 20 },
  statsRow: { flexDirection: 'row', gap: 24 },
  statItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statText: { fontSize: 15, color: '#374151', fontWeight: '500' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#1F2937', marginBottom: 12 },
  reviewCard: {
    backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 12,
    borderLeftWidth: 4, borderLeftColor: RED,
  },
  reviewQuestion: { fontSize: 15, fontWeight: '600', color: '#1F2937', marginBottom: 8, lineHeight: 22 },
  answerRow: { flexDirection: 'row', gap: 16, marginBottom: 8 },
  wrongAnswer: { fontSize: 14, color: RED, fontWeight: '500' },
  correctAnswer: { fontSize: 14, color: GREEN, fontWeight: '500' },
  reviewExplanation: { fontSize: 14, color: '#6B7280', lineHeight: 20 },
  buttonRow: { flexDirection: 'row', gap: 12, marginTop: 12 },
  retryButton: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: '#fff', borderRadius: 12, padding: 16, borderWidth: 2, borderColor: PRIMARY,
  },
  retryText: { fontSize: 16, fontWeight: '700', color: PRIMARY },
  homeButton: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: PRIMARY, borderRadius: 12, padding: 16,
  },
  homeText: { fontSize: 16, fontWeight: '700', color: '#fff' },
});
