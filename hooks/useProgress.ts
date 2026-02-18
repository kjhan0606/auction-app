import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'curriculum_progress';

export function useProgress() {
  const [completed, setCompleted] = useState<Record<string, boolean>>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((val) => {
      if (val) setCompleted(JSON.parse(val));
      setLoaded(true);
    });
  }, []);

  const toggle = useCallback(async (topicId: string) => {
    setCompleted((prev: Record<string, boolean>) => {
      const next = { ...prev, [topicId]: !prev[topicId] };
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const isCompleted = useCallback((topicId: string) => !!completed[topicId], [completed]);

  const getProgress = useCallback((topicIds: string[]) => {
    if (topicIds.length === 0) return 0;
    const done = topicIds.filter((id) => completed[id]).length;
    return done / topicIds.length;
  }, [completed]);

  return { completed, loaded, toggle, isCompleted, getProgress };
}

// Generate a unique topic ID from month/week/topic index
export function topicId(month: number, week: number, topicIndex: number) {
  return `m${month}_w${week}_t${topicIndex}`;
}
