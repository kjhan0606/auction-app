import { useState, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { quizzes, Question } from '../../data/quizzes';
import { useQuizScore } from '../../hooks/useQuizScore';

const PRIMARY = '#1E40AF';
const GREEN = '#16A34A';
const RED = '#DC2626';

export default function QuizPlayScreen() {
  const { week } = useLocalSearchParams<{ week: string }>();
  const router = useRouter();
  const { saveScore } = useQuizScore();

  const weekNum = parseInt(week!, 10);
  const quiz = quizzes.find(q => q.week === weekNum);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | boolean | null>(null);
  const [answered, setAnswered] = useState(false);
  const [results, setResults] = useState<{ question: Question; userAnswer: any; correct: boolean }[]>([]);

  if (!quiz) {
    return (
      <View style={styles.center}>
        <Text>퀴즈를 찾을 수 없습니다.</Text>
      </View>
    );
  }

  const question = quiz.questions[currentIndex];
  const totalQuestions = quiz.questions.length;
  const isCorrect = selectedAnswer === question.answer;

  const handleAnswer = (answer: boolean | number) => {
    if (answered) return;
    setSelectedAnswer(answer);
    setAnswered(true);
    setResults(prev => [...prev, { question, userAnswer: answer, correct: answer === question.answer }]);
  };

  const handleNext = async () => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex(i => i + 1);
      setSelectedAnswer(null);
      setAnswered(false);
    } else {
      const score = results.filter(r => r.correct).length;
      await saveScore(weekNum, score, totalQuestions);
      router.replace({
        pathname: '/quiz/result',
        params: {
          week: weekNum.toString(),
          score: score.toString(),
          total: totalQuestions.toString(),
          results: JSON.stringify(results),
        },
      });
    }
  };

  const progress = (currentIndex + 1) / totalQuestions;

  return (
    <>
      <Stack.Screen options={{ title: `${quiz.title}`, headerStyle: { backgroundColor: PRIMARY }, headerTintColor: '#fff' }} />
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        {/* Progress */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
          </View>
          <Text style={styles.progressText}>{currentIndex + 1} / {totalQuestions}</Text>
        </View>

        {/* Question */}
        <View style={styles.questionCard}>
          <View style={styles.typeBadge}>
            <Text style={styles.typeText}>{question.type === 'ox' ? 'O/X' : '객관식'}</Text>
          </View>
          <Text style={styles.questionText}>{question.question}</Text>
        </View>

        {/* Answer buttons */}
        {question.type === 'ox' ? (
          <View style={styles.oxContainer}>
            {[true, false].map((val) => {
              const label = val ? 'O' : 'X';
              let btnStyle = styles.oxButton;
              if (answered) {
                if (val === question.answer) btnStyle = { ...styles.oxButton, ...styles.correctBtn };
                else if (val === selectedAnswer) btnStyle = { ...styles.oxButton, ...styles.wrongBtn };
              }
              return (
                <TouchableOpacity
                  key={label}
                  style={[styles.oxButton, answered && val === question.answer && styles.correctBtn, answered && val === selectedAnswer && val !== question.answer && styles.wrongBtn]}
                  onPress={() => handleAnswer(val)}
                  disabled={answered}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.oxText, answered && val === question.answer && styles.correctText, answered && val === selectedAnswer && val !== question.answer && styles.wrongText]}>
                    {label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ) : (
          <View style={styles.choicesContainer}>
            {question.options?.map((option, idx) => (
              <TouchableOpacity
                key={idx}
                style={[
                  styles.choiceButton,
                  answered && idx === question.answer && styles.correctBtn,
                  answered && idx === selectedAnswer && idx !== question.answer && styles.wrongBtn,
                ]}
                onPress={() => handleAnswer(idx)}
                disabled={answered}
                activeOpacity={0.7}
              >
                <Text style={styles.choiceNumber}>{idx + 1}</Text>
                <Text style={[
                  styles.choiceText,
                  answered && idx === question.answer && styles.correctText,
                  answered && idx === selectedAnswer && idx !== question.answer && styles.wrongText,
                ]}>
                  {option}
                </Text>
                {answered && idx === question.answer && <Ionicons name="checkmark-circle" size={22} color={GREEN} />}
                {answered && idx === selectedAnswer && idx !== question.answer && <Ionicons name="close-circle" size={22} color={RED} />}
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Result feedback + explanation */}
        {answered && (
          <View style={[styles.feedbackCard, isCorrect ? styles.feedbackCorrect : styles.feedbackWrong]}>
            <View style={styles.feedbackHeader}>
              <Ionicons name={isCorrect ? 'checkmark-circle' : 'close-circle'} size={28} color={isCorrect ? GREEN : RED} />
              <Text style={[styles.feedbackTitle, { color: isCorrect ? GREEN : RED }]}>
                {isCorrect ? '정답입니다! 🎉' : '오답입니다 😥'}
              </Text>
            </View>
            <Text style={styles.explanationText}>{question.explanation}</Text>
          </View>
        )}

        {/* Next button */}
        {answered && (
          <TouchableOpacity style={styles.nextButton} onPress={handleNext} activeOpacity={0.7}>
            <Text style={styles.nextButtonText}>
              {currentIndex < totalQuestions - 1 ? '다음 문제' : '결과 보기'}
            </Text>
            <Ionicons name="arrow-forward" size={20} color="#fff" />
          </TouchableOpacity>
        )}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F4FF' },
  content: { padding: 20, paddingBottom: 40 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  progressContainer: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
  progressBar: { flex: 1, height: 8, backgroundColor: '#E5E7EB', borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: PRIMARY, borderRadius: 4 },
  progressText: { fontSize: 14, color: '#6B7280', fontWeight: '600' },
  questionCard: { backgroundColor: '#fff', borderRadius: 16, padding: 20, marginBottom: 20, borderWidth: 1, borderColor: '#E5E7EB' },
  typeBadge: { alignSelf: 'flex-start', backgroundColor: '#EFF6FF', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, marginBottom: 12 },
  typeText: { color: PRIMARY, fontSize: 13, fontWeight: '600' },
  questionText: { fontSize: 17, fontWeight: '600', color: '#1F2937', lineHeight: 26 },
  oxContainer: { flexDirection: 'row', gap: 16, marginBottom: 16 },
  oxButton: {
    flex: 1, height: 80, backgroundColor: '#fff', borderRadius: 16, justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: '#E5E7EB',
  },
  oxText: { fontSize: 32, fontWeight: 'bold', color: '#1F2937' },
  choicesContainer: { gap: 12, marginBottom: 16 },
  choiceButton: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, padding: 16,
    borderWidth: 2, borderColor: '#E5E7EB', gap: 12,
  },
  choiceNumber: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#F3F4F6', textAlign: 'center', lineHeight: 28, fontSize: 14, fontWeight: '600', color: '#6B7280' },
  choiceText: { flex: 1, fontSize: 15, color: '#1F2937', lineHeight: 22 },
  correctBtn: { borderColor: GREEN, backgroundColor: '#F0FDF4' },
  wrongBtn: { borderColor: RED, backgroundColor: '#FEF2F2' },
  correctText: { color: GREEN, fontWeight: '600' },
  wrongText: { color: RED },
  feedbackCard: { borderRadius: 16, padding: 20, marginBottom: 20 },
  feedbackCorrect: { backgroundColor: '#F0FDF4', borderWidth: 1, borderColor: '#BBF7D0' },
  feedbackWrong: { backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA' },
  feedbackHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  feedbackTitle: { fontSize: 18, fontWeight: 'bold' },
  explanationText: { fontSize: 15, color: '#374151', lineHeight: 24 },
  nextButton: {
    backgroundColor: PRIMARY, borderRadius: 12, padding: 16, flexDirection: 'row',
    justifyContent: 'center', alignItems: 'center', gap: 8,
  },
  nextButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
