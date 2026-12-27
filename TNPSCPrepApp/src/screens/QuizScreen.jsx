import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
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
import { LearnXLogo } from '../components/LearnXLogo';
import { Icon } from '../components/Icon';
import { Badge } from '../components/Badge';
import { OptionButton } from '../components/OptionButton';
import { ProgressBar } from '../components/ProgressBar';
import { QuestionPaletteModal } from '../components/QuestionPaletteModal';

function formatTimer(sec) {
  const s = Math.max(0, sec);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export const QuizScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { title, questionIds, mode, timeLimitSec } = route.params;
  const {
    theme,
    bookmarks,
    toggleBookmark,
    recordAnswer,
    saveTestResult,
    prefs,
  } = useApp();

  const questions = useMemo(() => getQuestionsByIds(questionIds), [questionIds]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const submittedRef = useRef(false);

  const revealMode = mode === 'instant';
  const current = questions[index];
  const bookmarkSet = useMemo(() => new Set(bookmarks), [bookmarks]);

  const finishTest = (finalAnswers, dur) => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    let correctCount = 0;
    let wrongCount = 0;
    let skippedCount = 0;
    let pendingCount = 0;
    const unitBreakdown = {};

    for (const q of questions) {
      if (!unitBreakdown[q.unit]) {
        unitBreakdown[q.unit] = { total: 0, correct: 0, wrong: 0, skipped: 0 };
      }
      unitBreakdown[q.unit].total++;
      const sel = finalAnswers[q.id];
      if (q.answer === null) {
        pendingCount++;
        continue;
      }
      if (!sel) {
        skippedCount++;
        unitBreakdown[q.unit].skipped++;
      } else if (sel === q.answer) {
        correctCount++;
        unitBreakdown[q.unit].correct++;
      } else {
        wrongCount++;
        unitBreakdown[q.unit].wrong++;
      }
    }

    const graded = correctCount + wrongCount;
    const accuracy = graded > 0 ? Math.round((correctCount / graded) * 100) : 0;
    const result = {
      id: `test_${Date.now()}`,
      title,
      date: new Date().toISOString(),
      mode,
      durationSec: dur,
      totalQuestions: questions.length,
      answeredCount: Object.keys(finalAnswers).length,
      correctCount,
      wrongCount,
      skippedCount,
      pendingCount,
      accuracy,
      questionIds: questions.map(q => q.id),
      answers: finalAnswers,
      unitBreakdown,
    };
    saveTestResult(result);
    navigation.replace('Result', { result });
  };

  useEffect(() => {
    const t = setInterval(() => setElapsed(prev => prev + 1), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (timeLimitSec && elapsed >= timeLimitSec && !submittedRef.current) {
      finishTest(answers, elapsed);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elapsed, timeLimitSec]);

  if (!current) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
        <View style={styles.empty}>
          <Text style={{ color: theme.text }}>No questions available.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const selected = answers[current.id];
  const isLocked = revealMode && Boolean(selected);
  const unitMeta = UNIT_MAP[current.unit];
  const isBookmarked = bookmarkSet.has(current.id);
  const answeredCount = Object.keys(answers).length;
  const remaining = timeLimitSec ? Math.max(0, timeLimitSec - elapsed) : null;

  const handleSelectOption = key => {
    if (isLocked) return;
    setAnswers(prev => ({ ...prev, [current.id]: key }));
    recordAnswer(current.id, key);
  };

  const clearAnswer = () => {
    if (isLocked) return;
    setAnswers(prev => {
      const next = { ...prev };
      delete next[current.id];
      return next;
    });
  };

  const handleExit = () => {
    if (answeredCount === 0) {
      navigation.goBack();
      return;
    }
    Alert.alert(
      'Finish or Exit?',
      `You have answered ${answeredCount} of ${questions.length} questions.`,
      [
        { text: 'Keep Going', style: 'cancel' },
        { text: 'Discard', style: 'destructive', onPress: () => navigation.goBack() },
        { text: 'See Result', onPress: () => finishTest(answers, elapsed) },
      ],
    );
  };

  const getOptionState = key => {
    if (!selected) return 'default';
    if (!revealMode) return selected === key ? 'selected' : 'default';
    if (current.answer === null) return selected === key ? 'selected' : 'disabled';
    if (key === current.answer) return 'correct';
    if (key === selected && selected !== current.answer) return 'wrong';
    return 'disabled';
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
      {/* Reference-style Top Header */}
      <View style={styles.topBar}>
        <Pressable
          onPress={handleExit}
          style={[
            styles.circleBtn,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}>
          <Icon name="chevron-left" size={20} color={theme.text} />
        </Pressable>
        <View style={styles.topCenter}>
          <View style={styles.brandMini}>
            <LearnXLogo size={18} showWordmark={false} dark={theme.isDark} />
            <Text style={[styles.brandMiniTxt, { color: theme.textSubtle }]}>
              LEARN<Text style={{ color: '#F18E38' }}>X</Text>
            </Text>
          </View>
          <Text style={[styles.topTitle, { color: theme.text }]}>
            Question {index + 1} of {questions.length}
          </Text>
          <Text
            style={[styles.topSub, { color: theme.textSubtle }]}
            numberOfLines={1}>
            {title} • {unitMeta?.shortName || current.unit}
          </Text>
        </View>
        <Pressable
          onPress={() => setPaletteOpen(true)}
          style={[
            styles.circleBtn,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}>
          <Icon name="grid" size={18} color={theme.text} />
        </Pressable>
      </View>

      {/* Progress Bar + Lavender Timer Pill */}
      <View style={styles.progressRow}>
        <View style={styles.flex}>
          <ProgressBar
            progress={(index + 1) / questions.length}
            color={theme.primary}
            trackColor={theme.surfaceAlt}
            height={6}
          />
        </View>
        <View
          style={[
            styles.timerPill,
            {
              backgroundColor:
                remaining !== null && remaining < 60
                  ? theme.dangerSoft
                  : theme.lavender,
            },
          ]}>
          <Text
            style={[
              styles.timerTxt,
              {
                color:
                  remaining !== null && remaining < 60
                    ? theme.danger
                    : theme.lavenderText,
              },
            ]}>
            {formatTimer(remaining !== null ? remaining : elapsed)}
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}>
        {/* Question Card */}
        <View
          style={[
            styles.qCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}>
          <View style={styles.badgeRow}>
            <Badge
              label={`${current.year} • Q${current.question_no}`}
              color={theme.textMuted}
              backgroundColor={theme.inputBg}
              small
            />
            {prefs.showRepeatBadges && current.importance_level === 'CRITICAL' && (
              <Badge
                label={`★ CRITICAL (${current.repeat_years_count}/5 yrs)`}
                color={theme.creamText}
                backgroundColor={theme.cream}
                small
              />
            )}
            {prefs.showRepeatBadges && current.importance_level === 'HIGH' && (
              <Badge
                label={`IMPORTANT (${current.repeat_years_count}/5 yrs)`}
                color={theme.lavenderText}
                backgroundColor={theme.lavender}
                small
              />
            )}
          </View>
          <Text style={[styles.qText, { color: theme.text }]}>
            {current.question}
          </Text>
          {current.subtopic ? (
            <Text style={[styles.subtopic, { color: theme.textSubtle }]}>
              {current.unit} • {current.subtopic}
            </Text>
          ) : null}
        </View>

        {/* Options */}
        {Object.entries(current.options).map(([key, val]) => (
          <OptionButton
            key={key}
            optionKey={key}
            text={val}
            state={getOptionState(key)}
            theme={theme}
            disabled={isLocked}
            onPress={() => handleSelectOption(key)}
          />
        ))}

        {/* Reference Pill Actions */}
        <View style={styles.utilityRow}>
          <Pressable
            onPress={() => toggleBookmark(current.id)}
            style={[
              styles.utilPill,
              {
                backgroundColor: isBookmarked ? theme.cream : theme.surface,
                borderColor: isBookmarked ? theme.creamText : theme.border,
              },
            ]}>
            <Text
              style={[
                styles.utilTxt,
                { color: isBookmarked ? theme.creamText : theme.textMuted },
              ]}>
              {isBookmarked ? '★ Marked for review' : 'Mark for review'}
            </Text>
          </Pressable>

          {!isLocked && (
            <Pressable
              onPress={clearAnswer}
              style={[
                styles.utilPill,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}>
              <Text style={[styles.utilTxt, { color: theme.textMuted }]}>
                Clear answer
              </Text>
            </Pressable>
          )}
        </View>

        {/* Instant Feedback Banner */}
        {revealMode && selected && (
          <View
            style={[
              styles.feedbackCard,
              {
                backgroundColor:
                  current.answer === null
                    ? theme.cream
                    : selected === current.answer
                    ? theme.mint
                    : theme.dangerSoft,
                borderColor:
                  current.answer === null
                    ? theme.creamText
                    : selected === current.answer
                    ? theme.mintText
                    : theme.danger,
              },
            ]}>
            <Text
              style={[
                styles.feedbackTitle,
                {
                  color:
                    current.answer === null
                      ? theme.creamText
                      : selected === current.answer
                      ? theme.mintText
                      : theme.danger,
                },
              ]}>
              {current.answer === null
                ? 'Expert Committee Question (No Official Key)'
                : selected === current.answer
                ? 'Correct Answer (+1.5 Marks)'
                : `Incorrect — Correct Option is (${current.answer})`}
            </Text>
            {current.answer !== null && (
              <Text style={[styles.feedbackAns, { color: theme.text }]}>
                ({current.answer}) {current.answer_text}
              </Text>
            )}
            {current.repeat_concepts.length > 0 && (
              <Text style={[styles.feedbackMeta, { color: theme.textMuted }]}>
                Repeated: {current.repeat_concepts.slice(0, 2).join(' • ')} (
                {current.repeat_years.join(', ')})
              </Text>
            )}
          </View>
        )}
      </ScrollView>

      {/* Bottom Full-Width CTA Bar */}
      <View style={[styles.bottomBar, { backgroundColor: theme.bg }]}>
        {index > 0 && (
          <Pressable
            onPress={() => setIndex(i => i - 1)}
            style={[
              styles.backSmallBtn,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}>
            <Icon name="chevron-left" size={20} color={theme.text} />
          </Pressable>
        )}
        <Pressable
          onPress={() =>
            index < questions.length - 1
              ? setIndex(i => i + 1)
              : finishTest(answers, elapsed)
          }
          style={[styles.nextBtn, { backgroundColor: theme.primary }]}>
          <Text style={styles.nextBtnText}>
            {index === questions.length - 1
              ? 'See your result'
              : 'Next question'}
          </Text>
        </Pressable>
      </View>

      <QuestionPaletteModal
        visible={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        questions={questions}
        currentIndex={index}
        answers={answers}
        bookmarks={bookmarks}
        revealMode={revealMode}
        theme={theme}
        onSelect={setIndex}
      />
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
    paddingBottom: 10,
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
  brandMini: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  brandMiniTxt: { fontSize: 10, fontWeight: '900', letterSpacing: 0.7 },
  topTitle: { fontSize: 16, fontWeight: '900' },
  topSub: { fontSize: 12, fontWeight: '500', marginTop: 1 },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 12,
  },
  timerPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  timerTxt: { fontSize: 11.5, fontWeight: '800' },
  scroll: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  qCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    marginBottom: 14,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  qText: { fontSize: 16, lineHeight: 24, fontWeight: '700' },
  subtopic: { fontSize: 12, fontWeight: '500', marginTop: 10 },
  utilityRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginTop: 6,
    marginBottom: 8,
  },
  utilPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  utilTxt: { fontSize: 12, fontWeight: '700' },
  feedbackCard: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 14,
    marginTop: 6,
  },
  feedbackTitle: { fontSize: 14, fontWeight: '800' },
  feedbackAns: { fontSize: 13.5, fontWeight: '600', marginTop: 5 },
  feedbackMeta: { fontSize: 12, lineHeight: 17, marginTop: 5 },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 18,
    gap: 10,
  },
  backSmallBtn: {
    width: 52,
    height: 52,
    borderRadius: 16,
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextBtn: {
    flex: 1,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextBtnText: { color: '#FFFFFF', fontSize: 15.5, fontWeight: '800' },
});
