import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import {
  ALL_QUESTIONS,
  EXAM_YEARS,
  shuffleArray,
  UNITS,
} from '../data/questionBank';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icon';
import { Badge } from '../components/Badge';
import { LearnXLogo } from '../components/LearnXLogo';

const COUNTS = [10, 25, 50, 100, 0];

export const TestSetupScreen = () => {
  const navigation = useNavigation();
  const { progress, history, theme } = useApp();

  const [selectedUnit, setSelectedUnit] = useState('ALL');
  const [selectedYear, setSelectedYear] = useState('ALL');
  const [priority, setPriority] = useState('ALL');
  const [count, setCount] = useState(15);
  const [mode, setMode] = useState('instant');
  const [shuffle, setShuffle] = useState(true);

  const examSummary = useMemo(() => {
    const vals = Object.values(progress);
    const correct = vals.filter(e => e.isCorrect === true).length;
    const wrong = vals.filter(e => e.isCorrect === false).length;
    const graded = correct + wrong;
    const accuracy = graded > 0 ? Math.round((correct / graded) * 100) : 0;
    const marks = (correct * 1.5).toFixed(1).replace(/\.0$/, '');
    const best = history.reduce((m, h) => Math.max(m, h.accuracy), 0);
    return { attempted: vals.length, correct, wrong, accuracy, marks, best };
  }, [progress, history]);

  const pool = useMemo(() => {
    return ALL_QUESTIONS.filter(q => {
      if (selectedUnit !== 'ALL' && q.unit !== selectedUnit) return false;
      if (selectedYear !== 'ALL' && q.year !== selectedYear) return false;
      if (priority === 'IMPORTANT' && !q.important) return false;
      if (priority === 'CRITICAL' && q.importance_level !== 'CRITICAL')
        return false;
      return true;
    });
  }, [selectedUnit, selectedYear, priority]);

  const effectiveCount =
    count === 0 ? pool.length : Math.min(count, pool.length);

  const startTest = () => {
    if (pool.length === 0) return;
    const ordered = shuffle ? shuffleArray(pool) : pool;
    const chosen = ordered.slice(0, effectiveCount);
    const unitLabel =
      selectedUnit === 'ALL'
        ? 'Daily Quiz'
        : UNITS.find(u => u.unit === selectedUnit)?.shortName || selectedUnit;
    const prioLabel =
      priority === 'CRITICAL'
        ? ' • Critical'
        : priority === 'IMPORTANT'
        ? ' • Important'
        : '';
    const yrLabel = selectedYear === 'ALL' ? '' : ` • ${selectedYear}`;

    navigation.navigate('Quiz', {
      title: `${unitLabel}${yrLabel}${prioLabel}`,
      questionIds: chosen.map(q => q.id),
      mode,
      timeLimitSec: mode === 'exam' ? chosen.length * 60 : undefined,
    });
  };

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: theme.bg }]}
      edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}>
        <View style={styles.brandTop}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.heading, { color: theme.text }]}>Practice</Text>
            <Text style={[styles.subheading, { color: theme.textSubtle, marginBottom: 0 }]}>
              Build your custom LEARNX quiz
            </Text>
          </View>
          <LearnXLogo size={38} showWordmark={false} dark={theme.isDark} />
        </View>

        {/* Test Mode */}
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>
            Test Mode
          </Text>
          <View style={styles.modeRow}>
            <Pressable
              onPress={() => setMode('instant')}
              style={[
                styles.modeBox,
                {
                  backgroundColor:
                    mode === 'instant' ? theme.peach : theme.inputBg,
                  borderColor:
                    mode === 'instant' ? theme.primary : 'transparent',
                },
              ]}>
              <Icon
                name="zap"
                size={18}
                color={mode === 'instant' ? theme.primary : theme.textSubtle}
              />
              <Text
                style={[
                  styles.modeTitle,
                  { color: mode === 'instant' ? theme.primary : theme.text },
                ]}>
                Instant Result
              </Text>
              <Text style={[styles.modeDesc, { color: theme.textMuted }]}>
                Check right/wrong immediately
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setMode('exam')}
              style={[
                styles.modeBox,
                {
                  backgroundColor:
                    mode === 'exam' ? theme.lavender : theme.inputBg,
                  borderColor:
                    mode === 'exam' ? theme.lavenderText : 'transparent',
                },
              ]}>
              <Icon
                name="clock"
                size={18}
                color={mode === 'exam' ? theme.lavenderText : theme.textSubtle}
              />
              <Text
                style={[
                  styles.modeTitle,
                  {
                    color: mode === 'exam' ? theme.lavenderText : theme.text,
                  },
                ]}>
                Timed Exam
              </Text>
              <Text style={[styles.modeDesc, { color: theme.textMuted }]}>
                Result after final submit
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Topic */}
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>
            Select Topic
          </Text>
          <View style={styles.chipWrap}>
            <Chip
              label="All 10 Units (1,000)"
              active={selectedUnit === 'ALL'}
              theme={theme}
              onPress={() => setSelectedUnit('ALL')}
            />
            {UNITS.map(u => (
              <Chip
                key={u.unit}
                label={`${u.unit}: ${u.shortName} (${u.total})`}
                active={selectedUnit === u.unit}
                theme={theme}
                onPress={() => setSelectedUnit(u.unit)}
              />
            ))}
          </View>
        </View>

        {/* Priority & Year */}
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>
            Repeated Priority
          </Text>
          <View style={styles.rowGap}>
            <Chip
              label="All Qs"
              active={priority === 'ALL'}
              theme={theme}
              onPress={() => setPriority('ALL')}
              flex
            />
            <Chip
              label="Important (483)"
              active={priority === 'IMPORTANT'}
              theme={theme}
              onPress={() => setPriority('IMPORTANT')}
              flex
            />
            <Chip
              label="Critical (347)"
              active={priority === 'CRITICAL'}
              theme={theme}
              onPress={() => setPriority('CRITICAL')}
              flex
            />
          </View>

          <Text
            style={[styles.cardTitle, { color: theme.text, marginTop: 14 }]}>
            Exam Year
          </Text>
          <View style={styles.chipWrap}>
            <Chip
              label="All"
              active={selectedYear === 'ALL'}
              theme={theme}
              onPress={() => setSelectedYear('ALL')}
            />
            {EXAM_YEARS.map(yr => (
              <Chip
                key={yr}
                label={`${yr}`}
                active={selectedYear === yr}
                theme={theme}
                onPress={() => setSelectedYear(yr)}
              />
            ))}
          </View>
        </View>

        {/* Question Count */}
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}>
          <View style={styles.rowBetween}>
            <Text style={[styles.cardTitle, { color: theme.text, marginBottom: 0 }]}>
              Questions ({effectiveCount})
            </Text>
            <Pressable
              onPress={() => setShuffle(s => !s)}
              style={[
                styles.shufflePill,
                {
                  backgroundColor: shuffle ? theme.peach : theme.inputBg,
                },
              ]}>
              <Icon
                name="refresh"
                size={13}
                color={shuffle ? theme.primary : theme.textSubtle}
              />
              <Text
                style={[
                  styles.shuffleText,
                  { color: shuffle ? theme.primary : theme.textSubtle },
                ]}>
                {shuffle ? 'Shuffled' : 'In Order'}
              </Text>
            </Pressable>
          </View>
          <View style={[styles.chipWrap, { marginTop: 10 }]}>
            {COUNTS.map(c => (
              <Chip
                key={c}
                label={c === 0 ? `All (${pool.length})` : `${c}`}
                active={count === c}
                theme={theme}
                onPress={() => setCount(c)}
              />
            ))}
          </View>
        </View>

        {/* Start Button */}
        <Pressable
          onPress={startTest}
          disabled={pool.length === 0}
          style={({ pressed }) => [
            styles.startBtn,
            {
              backgroundColor:
                pool.length > 0 ? theme.primary : theme.border,
              opacity: pressed && pool.length > 0 ? 0.92 : 1,
            },
          ]}>
          <Text style={styles.startBtnText}>
            {pool.length > 0
              ? `Start Quiz • ${effectiveCount} Questions`
              : 'No Matching Questions'}
          </Text>
        </Pressable>

        {/* Exam Summary & Recent Results */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
              marginTop: 18,
            },
          ]}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>
            Your Exam Summary
          </Text>
          <View style={styles.podiumRow}>
            <View style={[styles.summaryTile, { backgroundColor: theme.mint }]}>
              <Text style={[styles.podiumRank, { color: theme.text }]}>
                {examSummary.accuracy}%
              </Text>
              <Text style={[styles.podiumXp, { color: theme.textMuted }]}>
                accuracy
              </Text>
            </View>
            <View style={[styles.summaryTile, { backgroundColor: theme.cream }]}>
              <Text style={[styles.podiumRank, { color: theme.text }]}>
                {examSummary.marks}
              </Text>
              <Text style={[styles.podiumXp, { color: theme.textMuted }]}>
                marks
              </Text>
            </View>
            <View style={[styles.summaryTile, { backgroundColor: theme.lavender }]}>
              <Text style={[styles.podiumRank, { color: theme.text }]}>
                {history.length}
              </Text>
              <Text style={[styles.podiumXp, { color: theme.textMuted }]}>
                total tests
              </Text>
            </View>
          </View>

          {history.length > 0 ? (
            <View style={{ marginTop: 14 }}>
              <Text style={[styles.lbSub, { color: theme.textSubtle, marginBottom: 8 }]}>
                Recent Exam Results (Best: {examSummary.best}%)
              </Text>
              {history.slice(0, 4).map(item => {
                const m = (item.correctCount * 1.5).toFixed(1).replace(/\.0$/, '');
                const totM = ((item.totalQuestions - item.pendingCount) * 1.5)
                  .toFixed(1)
                  .replace(/\.0$/, '');
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => navigation.navigate('Result', { result: item })}
                    style={[
                      styles.youRow,
                      {
                        backgroundColor: theme.inputBg,
                        borderColor: theme.border,
                        marginTop: 7,
                      },
                    ]}>
                    <View style={{ flex: 1, marginRight: 8 }}>
                      <Text
                        style={[styles.youName, { color: theme.text }]}
                        numberOfLines={1}>
                        {item.title}
                      </Text>
                      <Text style={[styles.lbSub, { color: theme.textSubtle }]}>
                        {item.correctCount}/{item.totalQuestions} right • {m}/{totM} marks
                      </Text>
                    </View>
                    <Badge
                      label={`${item.accuracy}%`}
                      color={
                        item.accuracy >= 70
                          ? theme.mintText
                          : item.accuracy >= 45
                          ? theme.creamText
                          : theme.danger
                      }
                      backgroundColor={
                        item.accuracy >= 70
                          ? theme.mint
                          : item.accuracy >= 45
                          ? theme.cream
                          : theme.dangerSoft
                      }
                      small
                    />
                  </Pressable>
                );
              })}
            </View>
          ) : (
            <Text style={[styles.lbSub, { color: theme.textSubtle, marginTop: 10, textAlign: 'center' }]}>
              Complete a quiz to see your exam score history here.
            </Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const Chip = ({ label, active, theme, onPress, flex = false }) => (
  <Pressable
    onPress={onPress}
    style={[
      styles.chip,
      flex && { flex: 1, alignItems: 'center' },
      {
        backgroundColor: active ? theme.peach : theme.inputBg,
        borderColor: active ? theme.primary : theme.border,
      },
    ]}>
    <Text
      style={[
        styles.chipText,
        { color: active ? theme.primary : theme.textMuted },
      ]}
      numberOfLines={1}>
      {label}
    </Text>
  </Pressable>
);

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 32,
  },
  brandTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  heading: { fontSize: 23, fontWeight: '900', letterSpacing: -0.3 },
  subheading: { fontSize: 12.5, marginTop: 2, marginBottom: 14 },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 15,
    marginBottom: 12,
  },
  cardTitle: { fontSize: 14, fontWeight: '800', marginBottom: 10 },
  modeRow: { flexDirection: 'row', gap: 10 },
  modeBox: {
    flex: 1,
    borderRadius: 15,
    borderWidth: 1.5,
    padding: 12,
    gap: 3,
  },
  modeTitle: { fontSize: 13.5, fontWeight: '800', marginTop: 2 },
  modeDesc: { fontSize: 11.5, lineHeight: 15 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  rowGap: { flexDirection: 'row', gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  chipText: { fontSize: 12, fontWeight: '700' },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  shufflePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  shuffleText: { fontSize: 11.5, fontWeight: '700' },
  startBtn: {
    height: 54,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  startBtnText: { color: '#FFFFFF', fontSize: 15.5, fontWeight: '800' },
  lbSub: { fontSize: 11.5, marginTop: 2 },
  lbPill: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999 },
  lbPillTxt: { fontSize: 11, fontWeight: '700' },
  podiumRow: {
    flexDirection: 'row',
    gap: 8,
  },
  summaryTile: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  podiumRank: { fontSize: 21, fontWeight: '900' },
  podiumXp: { fontSize: 11, fontWeight: '600', marginTop: 2 },
  youRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 11,
    marginTop: 12,
  },
  youName: { fontSize: 13.5, fontWeight: '800' },
  youXp: { fontSize: 13.5, fontWeight: '900' },
});
