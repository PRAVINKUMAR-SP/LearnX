import React, { useMemo, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { getQuestionsByIds, UNIT_MAP } from '../data/questionBank';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icon';
import { Badge } from '../components/Badge';
import {
  CircularProgressRing,
  TrophyIllustration,
} from '../components/Illustrations';
import { LearnXLogo } from '../components/LearnXLogo';

export const ResultScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { user, theme } = useApp();
  const scrollRef = useRef(null);
  const [filter, setFilter] = useState('ALL');
  const [analysisY, setAnalysisY] = useState(0);

  const result = route.params.result;
  const questions = useMemo(
    () => (result ? getQuestionsByIds(result.questionIds) : []),
    [result],
  );

  const filteredQuestions = useMemo(() => {
    if (!result) return [];
    return questions.filter(q => {
      const sel = result.answers[q.id];
      if (filter === 'ALL') return true;
      if (filter === 'WRONG') return q.answer !== null && Boolean(sel) && sel !== q.answer;
      if (filter === 'CORRECT') return q.answer !== null && sel === q.answer;
      if (filter === 'SKIPPED') return q.answer !== null && !sel;
      return true;
    });
  }, [questions, result, filter]);

  const wrongIds = useMemo(() => {
    if (!result) return [];
    return questions
      .filter(q => q.answer !== null && result.answers[q.id] && result.answers[q.id] !== q.answer)
      .map(q => q.id);
  }, [questions, result]);

  if (!result) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
        <View style={styles.empty}>
          <Text style={{ color: theme.text }}>No result found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const mins = Math.floor(result.durationSec / 60);
  const secs = result.durationSec % 60;
  const timeFmt = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const gradedTotal = result.totalQuestions - result.pendingCount;
  const marks = (result.correctCount * 1.5).toFixed(1).replace(/\.0$/, '');
  const totalMarks = (gradedTotal * 1.5).toFixed(1).replace(/\.0$/, '');
  const firstName = (user?.name || 'Aspirant').split(' ')[0];
  const praise =
    result.accuracy >= 70
      ? `Great work, ${firstName}!`
      : result.accuracy >= 45
      ? `Good effort, ${firstName}!`
      : `Keep practicing, ${firstName}!`;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
      <View style={styles.topBar}>
        <Pressable
          onPress={() => navigation.navigate('MainTabs')}
          style={[
            styles.circleBtn,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}>
          <Icon name="chevron-left" size={20} color={theme.text} />
        </Pressable>
        <View style={styles.topCenter}>
          <Text style={[styles.topTitle, { color: theme.text }]}>
            Your result
          </Text>
          <Text style={[styles.topSub, { color: theme.textSubtle }]}>
            Exam score summary
          </Text>
        </View>
        <LearnXLogo size={34} showWordmark={false} dark={theme.isDark} />
      </View>

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}>
        {/* Trophy + Circular Ring (exact reference layout!) */}
        <View style={styles.heroCenter}>
          <TrophyIllustration size={74} />
          <View style={styles.ringWrap}>
            <CircularProgressRing
              size={146}
              strokeWidth={13}
              progress={gradedTotal > 0 ? result.correctCount / gradedTotal : 0}
              color={theme.success}
              trackColor={theme.surfaceAlt}
            />
            <View style={styles.ringLabel}>
              <Text style={[styles.ringBig, { color: theme.text }]}>
                {result.correctCount}/{gradedTotal}
              </Text>
              <Text style={[styles.ringSub, { color: theme.textSubtle }]}>
                {marks} / {totalMarks} marks
              </Text>
            </View>
          </View>
          <Text style={[styles.praise, { color: theme.text }]}>{praise}</Text>
        </View>

        {/* 3 Pastel Result Tiles */}
        <View style={styles.tilesRow}>
          <View style={[styles.tile, { backgroundColor: theme.mint }]}>
            <Text style={[styles.tileVal, { color: theme.text }]}>
              {result.accuracy}%
            </Text>
            <Text style={[styles.tileLbl, { color: theme.textMuted }]}>
              accuracy
            </Text>
          </View>

          <View style={[styles.tile, { backgroundColor: theme.lavender }]}>
            <Text style={[styles.tileVal, { color: theme.text }]}>
              {timeFmt}
            </Text>
            <Text style={[styles.tileLbl, { color: theme.textMuted }]}>
              time
            </Text>
          </View>

          <View style={[styles.tile, { backgroundColor: theme.cream }]}>
            <Text style={[styles.tileVal, { color: theme.text }]}>
              {marks}/{totalMarks}
            </Text>
            <Text style={[styles.tileLbl, { color: theme.textMuted }]}>
              marks
            </Text>
          </View>
        </View>

        {/* Rank / Benchmark Card */}
        <View
          style={[
            styles.rankCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}>
          <View style={[styles.rankIcon, { backgroundColor: theme.peach }]}>
            <Icon name="award" size={18} color={theme.peachText} />
          </View>
          <View style={styles.flex}>
            <Text style={[styles.rankTitle, { color: theme.text }]}>
              {result.correctCount} Correct • {result.wrongCount} Wrong •{' '}
              {result.skippedCount} Skipped
            </Text>
            <Text style={[styles.rankSub, { color: theme.textSubtle }]}>
              {result.title}
            </Text>
          </View>
        </View>

        {/* Primary Stacked Buttons */}
        <Pressable
          onPress={() =>
            scrollRef.current?.scrollTo({ y: analysisY, animated: true })
          }
          style={[styles.primaryBtn, { backgroundColor: theme.primary }]}>
          <Text style={styles.primaryBtnText}>See answer analysis</Text>
        </Pressable>

        {wrongIds.length > 0 && (
          <Pressable
            onPress={() =>
              navigation.replace('Quiz', {
                title: `Retry Wrong (${wrongIds.length} Qs)`,
                questionIds: wrongIds,
                mode: 'instant',
              })
            }
            style={[
              styles.secondaryBtn,
              { backgroundColor: theme.dangerSoft, borderColor: theme.danger },
            ]}>
            <Text style={[styles.secondaryBtnText, { color: theme.danger }]}>
              Retry Wrong ({wrongIds.length})
            </Text>
          </Pressable>
        )}

        <Pressable
          onPress={() => navigation.navigate('MainTabs')}
          style={[
            styles.secondaryBtn,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}>
          <Text style={[styles.secondaryBtnText, { color: theme.text }]}>
            Back to Practice
          </Text>
        </Pressable>

        {/* Answer Analysis Section */}
        <View onLayout={e => setAnalysisY(e.nativeEvent.layout.y)}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Answer Analysis ({filteredQuestions.length})
          </Text>
          <View style={styles.filterRow}>
            {['ALL', 'WRONG', 'CORRECT', 'SKIPPED'].map(f => {
              const active = filter === f;
              return (
                <Pressable
                  key={f}
                  onPress={() => setFilter(f)}
                  style={[
                    styles.fChip,
                    {
                      backgroundColor: active ? theme.peach : theme.surface,
                      borderColor: active ? theme.primary : theme.border,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.fText,
                      { color: active ? theme.primary : theme.textMuted },
                    ]}>
                    {f}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {filteredQuestions.map((q, i) => {
            const sel = result.answers[q.id];
            const isCorrect = q.answer !== null && sel === q.answer;
            const isWrong = q.answer !== null && Boolean(sel) && sel !== q.answer;
            return (
              <View
                key={q.id}
                style={[
                  styles.revCard,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                ]}>
                <View style={styles.revHead}>
                  <Text style={[styles.revId, { color: theme.textSubtle }]}>
                    #{i + 1} • {q.id} • {UNIT_MAP[q.unit]?.shortName || q.unit}
                  </Text>
                  <Badge
                    label={
                      q.answer === null
                        ? 'Pending'
                        : isCorrect
                        ? 'Correct'
                        : isWrong
                        ? 'Wrong'
                        : 'Skipped'
                    }
                    color={
                      q.answer === null
                        ? theme.creamText
                        : isCorrect
                        ? theme.mintText
                        : isWrong
                        ? theme.danger
                        : theme.textSubtle
                    }
                    backgroundColor={
                      q.answer === null
                        ? theme.cream
                        : isCorrect
                        ? theme.mint
                        : isWrong
                        ? theme.dangerSoft
                        : theme.inputBg
                    }
                    small
                  />
                </View>
                <Text style={[styles.revQ, { color: theme.text }]}>
                  {q.question}
                </Text>
                <Text
                  style={[
                    styles.revLine,
                    {
                      color: sel
                        ? isCorrect
                          ? theme.mintText
                          : theme.danger
                        : theme.textSubtle,
                    },
                  ]}>
                  Your Answer:{' '}
                  {sel ? `(${sel}) ${q.options[sel]}` : 'Not Attempted'}
                </Text>
                {q.answer !== null && !isCorrect && (
                  <Text style={[styles.revLine, { color: theme.mintText }]}>
                    Correct: ({q.answer}) {q.answer_text}
                  </Text>
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 6,
    gap: 10,
  },
  circleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topCenter: { flex: 1 },
  topTitle: { fontSize: 18, fontWeight: '900' },
  topSub: { fontSize: 12, marginTop: 1 },
  scroll: { paddingHorizontal: 18, paddingBottom: 34 },
  heroCenter: { alignItems: 'center', marginTop: 6, marginBottom: 16 },
  ringWrap: {
    width: 146,
    height: 146,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  ringLabel: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringBig: { fontSize: 28, fontWeight: '900' },
  ringSub: { fontSize: 11.5, fontWeight: '600', marginTop: 1 },
  praise: {
    fontSize: 18,
    fontWeight: '900',
    marginTop: 12,
    textAlign: 'center',
  },
  tilesRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  tile: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },
  tileVal: { fontSize: 19, fontWeight: '900' },
  tileLbl: { fontSize: 11.5, fontWeight: '600', marginTop: 2 },
  rankCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    padding: 13,
    gap: 12,
    marginBottom: 14,
  },
  rankIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankTitle: { fontSize: 13, fontWeight: '800' },
  rankSub: { fontSize: 11.5, marginTop: 2 },
  primaryBtn: {
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  secondaryBtn: {
    height: 48,
    borderRadius: 16,
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  secondaryBtnText: { fontSize: 14.5, fontWeight: '700' },
  sectionTitle: { fontSize: 16, fontWeight: '800', marginTop: 14, marginBottom: 10 },
  filterRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  fChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  fText: { fontSize: 11.5, fontWeight: '800' },
  revCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
  },
  revHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  revId: { fontSize: 11.5, fontWeight: '700' },
  revQ: { fontSize: 14, lineHeight: 20, fontWeight: '600', marginBottom: 8 },
  revLine: { fontSize: 12.5, fontWeight: '700', marginTop: 3 },
});
