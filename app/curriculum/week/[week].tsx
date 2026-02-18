import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { Colors } from '../../../constants/Colors';
import curriculum from '../../../data/curriculum';
import { useProgress, topicId } from '../../../hooks/useProgress';

export default function WeekScreen() {
  const { week, month } = useLocalSearchParams<{ week: string; month: string }>();
  const { isCompleted, toggle, loaded } = useProgress();

  const monthNum = Number(month);
  const weekNum = Number(week);
  const monthData = curriculum.months.find((m) => m.month === monthNum);
  const weekData = monthData?.weeks.find((w) => w.week === weekNum);
  if (!weekData) return <Text>데이터 없음</Text>;

  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: `${weekNum}주차: ${weekData.title}`, headerTintColor: Colors.primary, headerStyle: { backgroundColor: Colors.white } }} />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>
        {weekData.topics.map((topic, ti) => {
          const id = topicId(monthNum, weekNum, ti);
          const done = loaded && isCompleted(id);
          return (
            <View key={ti} style={[styles.card, done && styles.cardDone]}>
              <TouchableOpacity style={styles.topicHeader} onPress={() => toggle(id)} activeOpacity={0.7}>
                <View style={[styles.checkbox, done && styles.checkboxDone]}>
                  {done && <Text style={styles.check}>✓</Text>}
                </View>
                <View style={styles.topicInfo}>
                  <Text style={[styles.topicTitle, done && styles.doneText]}>{topic.title}</Text>
                  <Text style={styles.topicDesc}>{topic.description}</Text>
                </View>
              </TouchableOpacity>

              {topic.videos.length > 0 && (
                <View style={styles.videos}>
                  {topic.videos.map((v, vi) => (
                    <TouchableOpacity
                      key={vi}
                      style={styles.videoRow}
                      onPress={() => Linking.openURL(v.url)}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.playIcon}>▶️</Text>
                      <View style={styles.videoInfo}>
                        <Text style={styles.videoTitle} numberOfLines={2}>{v.title}</Text>
                        <Text style={styles.videoChannel}>{v.channel}</Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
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
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  cardDone: { borderLeftWidth: 4, borderLeftColor: '#22C55E' },
  topicHeader: { flexDirection: 'row', alignItems: 'flex-start' },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
    marginTop: 2,
  },
  checkboxDone: { backgroundColor: '#22C55E', borderColor: '#22C55E' },
  check: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  topicInfo: { flex: 1 },
  topicTitle: { fontSize: 16, fontWeight: '600', color: Colors.text },
  doneText: { textDecorationLine: 'line-through', color: Colors.textSecondary },
  topicDesc: { fontSize: 13, color: Colors.textSecondary, marginTop: 4 },
  videos: { marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: Colors.border },
  videoRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  playIcon: { fontSize: 20, marginRight: 12 },
  videoInfo: { flex: 1 },
  videoTitle: { fontSize: 14, fontWeight: '500', color: Colors.primary },
  videoChannel: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
});
