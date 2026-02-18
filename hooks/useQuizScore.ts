import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SCORE_KEY_PREFIX = 'quiz_score_week_';

export interface QuizScore {
  bestScore: number;
  totalQuestions: number;
  completedAt: string;
}

export function useQuizScore() {
  const [scores, setScores] = useState<Record<number, QuizScore>>({});
  const [loading, setLoading] = useState(true);

  const loadAllScores = useCallback(async () => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const quizKeys = keys.filter(k => k.startsWith(SCORE_KEY_PREFIX));
      if (quizKeys.length === 0) {
        setScores({});
        setLoading(false);
        return;
      }
      const pairs = await AsyncStorage.multiGet(quizKeys);
      const result: Record<number, QuizScore> = {};
      pairs.forEach(([key, value]) => {
        if (value) {
          const week = parseInt(key.replace(SCORE_KEY_PREFIX, ''), 10);
          result[week] = JSON.parse(value);
        }
      });
      setScores(result);
    } catch (e) {
      console.error('Failed to load scores', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllScores();
  }, [loadAllScores]);

  const saveScore = useCallback(async (week: number, score: number, totalQuestions: number) => {
    try {
      const key = SCORE_KEY_PREFIX + week;
      const existing = await AsyncStorage.getItem(key);
      const prev: QuizScore | null = existing ? JSON.parse(existing) : null;

      if (!prev || score > prev.bestScore) {
        const newScore: QuizScore = {
          bestScore: score,
          totalQuestions,
          completedAt: new Date().toISOString(),
        };
        await AsyncStorage.setItem(key, JSON.stringify(newScore));
        setScores(s => ({ ...s, [week]: newScore }));
        return true; // new best
      }
      return false;
    } catch (e) {
      console.error('Failed to save score', e);
      return false;
    }
  }, []);

  return { scores, loading, saveScore, refresh: loadAllScores };
}
