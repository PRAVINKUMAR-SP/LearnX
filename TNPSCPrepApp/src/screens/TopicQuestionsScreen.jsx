import React, { useMemo, useState } from 'react';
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
import { LearnXLogo } from '../components/LearnXLogo';
import { Icon } from '../components/Icon';
import { Badge } from '../components/Badge';
import { OptionButton } from '../components/OptionButton';
import { ProgressBar } from '../components/ProgressBar';
import { QuestionPaletteModal } from '../components/QuestionPaletteModal';

export const TopicQuestionsScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { title, questionIds, startIndex = 0 } = route.params;
  const { theme, bookmarks, toggleBookmark, recordAnswer, prefs } = useApp();

  const questions = useMemo(() => getQuestionsByIds(questionIds), [questionIds]);
  const [index, setIndex] = useState(
    Math.min(startIndex, Math.max(0, questions.length - 1)),
  );
  const [answers, setAnswers] = useState({});
  const [revealed, setRevealed] = useState({});
  const [paletteOpen, setPaletteOpen] = useState(false);

  const current = questions[index];
  const bookmarkSet = useMemo(() => new Set(bookmarks), [bookmarks]);

  if (!current) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
        <View style={styles.empty}>
          <Text style={{ color: theme.text }}>No questions in this topic.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const selected = answers[current.id];
  const isRevealed = Boolean(revealed[current.id] || selected);
  const unitMeta = UNIT_MAP[current.unit];
  const isBookmarked = bookmarkSet.has(current.id);

  const handleOptionPress = key => {
    setAnswers(prev => ({ ...prev, [current.id]: key }));
    setRevealed(prev => ({ ...prev, [current.id]: true }));
    recordAnswer(current.id, key);
  };

  const getOptionState = key => {
    if (!isRevealed) return 'default';
    if (current.answer === null) return selected === key ? 'selected' : 'disabled';
    if (key === current.answer) return 'correct';
    if (selected && key === selected && selected !== current.answer) return 'wrong';
    return 'disabled';
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
      <View style={styles.topBar}>
        <Pressable
          onPress={() => navigation.goBack()}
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
          <Text style={[styles.topTitle, { color: theme.text }]} numberOfLines={1}>
            Question {index + 1} of {questions.length}
          </Text>
          <Text style={[styles.topSub, { color: theme.textSubtle }]} numberOfLines={1}>
            {title}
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

      <View style={styles.progressWrap}>
        <ProgressBar
          progress={(index + 1) / questions.length}
          color={theme.primary}
          trackColor={theme.surfaceAlt}
          height={6}
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}>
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
          <Text style={[styles.subtopic, { color: theme.textSubtle }]}>
            {current.unit} • {current.subtopic}
          </Text>
        </View>

        {Object.entries(current.options).map(([key, val]) => (
          <OptionButton
            key={key}
            optionKey={key}
            text={val}
            state={getOptionState(key)}
            theme={theme}
            onPress={() => handleOptionPress(key)}
          />
        ))}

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
              {isBookmarked ? '★ Saved' : 'Mark for review'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() =>
              setRevealed(prev => ({ ...prev, [current.id]: !prev[current.id] }))
            }
            style={[
              styles.utilPill,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}>
            <Text style={[styles.utilTxt, { color: theme.primary }]}>
              {isRevealed ? 'Hide answer' : 'Show answer'}
            </Text>
          </Pressable>

          {(selected || isRevealed) && (
            <Pressable
              onPress={() => {
                setAnswers(p => {
                  const n = { ...p };
                  delete n[current.id];
                  return n;
                });
                setRevealed(p => ({ ...p, [current.id]: false }));
              }}
              style={[
                styles.utilPill,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}>
              <Text style={[styles.utilTxt, { color: theme.textMuted }]}>
                Clear
              </Text>
            </Pressable>
          )}
        </View>

        {isRevealed && (
          <View
            style={[
              styles.ansBox,
              {
                backgroundColor:
                  current.answer === null
                    ? theme.cream
                    : selected && selected !== current.answer
                    ? theme.dangerSoft
                    : theme.mint,
                borderColor:
                  current.answer === null
                    ? theme.creamText
                    : selected && selected !== current.answer
                    ? theme.danger
                    : theme.mintText,
              },
            ]}>
            <Text
              style={[
                styles.ansTitle,
                {
                  color:
                    current.answer === null
                      ? theme.creamText
                      : selected && selected !== current.answer
                      ? theme.danger
                      : theme.mintText,
                },
              ]}>
              {current.answer === null
                ? 'Expert Committee Decision Pending'
                : selected === current.answer
                ? `Correct Option (${current.answer})`
                : `Official Answer: (${current.answer})`}
            </Text>
            {current.answer !== null && (
              <Text style={[styles.ansText, { color: theme.text }]}>
                {current.answer_text}
              </Text>
            )}
            {current.repeat_concepts.length > 0 && (
              <Text style={[styles.ansMeta, { color: theme.textMuted }]}>
                Repeated: {current.repeat_concepts.join(' • ')} (
                {current.repeat_years.join(', ')})
              </Text>
            )}
            {current.similar_question_ids.length > 0 && (
              <Pressable
                onPress={() =>
                  navigation.push('TopicQuestions', {
                    title: `Similar to ${current.id}`,
                    questionIds: [current.id, ...current.similar_question_ids],
                  })
                }
                style={[styles.simBtn, { backgroundColor: theme.surface }]}>
                <Icon name="layers" size={14} color={theme.primary} />
                <Text style={[styles.simText, { color: theme.primary }]}>
                  View Similar Repeated Qs ({current.similar_question_ids.length})
                </Text>
              </Pressable>
            )}
          </View>
        )}
      </ScrollView>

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
              : navigation.goBack()
          }
          style={[styles.nextBtn, { backgroundColor: theme.primary }]}>
          <Text style={styles.nextBtnText}>
            {index < questions.length - 1 ? 'Next question' : 'Done'}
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
        revealMode
        theme={theme}
        onSelect={setIndex}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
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
  progressWrap: { paddingHorizontal: 16, marginBottom: 12 },
  scroll: { paddingHorizontal: 16, paddingBottom: 20 },
  qCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    marginBottom: 14,
  },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  qText: { fontSize: 16, lineHeight: 24, fontWeight: '700' },
  subtopic: { fontSize: 12, fontWeight: '500', marginTop: 10 },
  utilityRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
    marginBottom: 10,
  },
  utilPill: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  utilTxt: { fontSize: 12, fontWeight: '700' },
  ansBox: { borderRadius: 16, borderWidth: 1.5, padding: 14 },
  ansTitle: { fontSize: 14, fontWeight: '800' },
  ansText: { fontSize: 14, fontWeight: '600', marginTop: 4 },
  ansMeta: { fontSize: 12, lineHeight: 17, marginTop: 6 },
  simBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
    marginTop: 10,
  },
  simText: { fontSize: 12, fontWeight: '700' },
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
