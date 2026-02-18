import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../constants/Colors';

interface Props {
  progress: number; // 0-1
  height?: number;
  showLabel?: boolean;
}

export default function ProgressBar({ progress, height = 8, showLabel = true }: Props) {
  const pct = Math.round(progress * 100);
  return (
    <View style={styles.container}>
      {showLabel && <Text style={styles.label}>{pct}%</Text>}
      <View style={[styles.track, { height }]}>
        <View style={[styles.fill, { width: `${pct}%`, height }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%' },
  label: { fontSize: 12, color: Colors.textSecondary, marginBottom: 4, textAlign: 'right' },
  track: { width: '100%', backgroundColor: Colors.border, borderRadius: 4, overflow: 'hidden' },
  fill: { backgroundColor: Colors.primaryLight, borderRadius: 4 },
});
