import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import {
  ALL_QUESTIONS,
  CRITICAL_IDS,
  EXAM_YEARS,
  IMPORTANT_IDS,
  QUESTIONS_BY_UNIT,
  REPEATED_CONCEPTS,
  UNITS,
} from '../data/questionBank';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icon';
import { UnitIcon } from '../components/UnitIcon';
import { Badge } from '../components/Badge';
import { ProgressBar } from '../components/ProgressBar';
import { LearnXLogo } from '../components/LearnXLogo';

export const PrepareScreen = () => {
  const navigation = useNavigation();
  const { theme, bookmarks, getUnitStats } = useApp();

  const [query, setQuery] = useState('');
  const [selectedYear, setSelectedYear] = useState('ALL');
  const [onlyImportant, setOnlyImportant] = useState(false);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return ALL_QUESTIONS.filter(item => {
      if (selectedYear !== 'ALL' && item.year !== selectedYear) return false;
      if (onlyImportant && !item.important) return false;
      return (
        item.question.toLowerCase().includes(q) ||
        item.subtopic.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        (item.answer_text || '').toLowerCase().includes(q)
      );
    }).slice(0, 40);
  }, [query, selectedYear, onlyImportant]);

  const openUnit = (unitCode, title, subtitle) => {
    const list = (QUESTIONS_BY_UNIT[unitCode] || []).filter(item => {
      if (selectedYear !== 'ALL' && item.year !== selectedYear) return false;
      if (onlyImportant && !item.important) return false;
      return true;
    });
    if (list.length === 0) return;
    navigation.navigate('TopicQuestions', {
      title,
      subtitle,
      questionIds: list.map(item => item.id),
    });
  };

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: theme.bg }]}
      edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        {/* Top Header */}
        <View style={styles.brandTop}>
          <View style={styles.flex}>
            <Text style={[styles.heading, { color: theme.text }]}>
              Prepare Topic-Wise
            </Text>
            <Text style={[styles.subheading, { color: theme.textSubtle, marginBottom: 0 }]}>
              Browse all 1,000 TNPSC PYQs by unit
            </Text>
          </View>
          <LearnXLogo size={38} showWordmark={false} dark={theme.isDark} />
        </View>

        {/* Search Bar */}
        <View
          style={[
            styles.searchWrap,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}>
          <Icon name="search" size={18} color={theme.textSubtle} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search any keyword, article, king, scheme..."
            placeholderTextColor={theme.textSubtle}
            style={[styles.searchInput, { color: theme.text }]}
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery('')} hitSlop={8}>
              <Icon name="x" size={16} color={theme.textSubtle} />
            </Pressable>
          )}
        </View>

        {/* Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterStrip}>
          <Pressable
            onPress={() => setOnlyImportant(o => !o)}
            style={[
              styles.fChip,
              {
                backgroundColor: onlyImportant ? theme.peach : theme.surface,
                borderColor: onlyImportant ? theme.primary : theme.border,
              },
            ]}>
            <Text
              style={[
                styles.fText,
                { color: onlyImportant ? theme.primary : theme.textMuted },
              ]}>
              ★ Important Only (483)
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setSelectedYear('ALL')}
            style={[
              styles.fChip,
              {
                backgroundColor:
                  selectedYear === 'ALL' ? theme.primarySoft : theme.surface,
                borderColor:
                  selectedYear === 'ALL' ? theme.primary : theme.border,
              },
            ]}>
            <Text
              style={[
                styles.fText,
                {
                  color:
                    selectedYear === 'ALL' ? theme.primary : theme.textMuted,
                },
              ]}>
              All Years
            </Text>
          </Pressable>
          {EXAM_YEARS.map(yr => (
            <Pressable
              key={yr}
              onPress={() => setSelectedYear(yr)}
              style={[
                styles.fChip,
                {
                  backgroundColor:
                    selectedYear === yr ? theme.primarySoft : theme.surface,
                  borderColor:
                    selectedYear === yr ? theme.primary : theme.border,
                },
              ]}>
              <Text
                style={[
                  styles.fText,
                  {
                    color:
                      selectedYear === yr ? theme.primary : theme.textMuted,
                  },
                ]}>
                {yr}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {query.trim().length > 0 ? (
          <View>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Search Results ({searchResults.length}
              {searchResults.length === 40 ? '+' : ''})
            </Text>
            {searchResults.length === 0 ? (
              <View
                style={[
                  styles.emptyCard,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                ]}>
                <Text style={{ color: theme.textSubtle }}>
                  No questions matched "{query}".
                </Text>
              </View>
            ) : (
              searchResults.map((item, idx) => (
                <Pressable
                  key={item.id}
                  onPress={() =>
                    navigation.navigate('TopicQuestions', {
                      title: `Search: "${query.trim()}"`,
                      subtitle: `${searchResults.length} matches`,
                      questionIds: searchResults.map(r => r.id),
                      startIndex: idx,
                    })
                  }
                  style={[
                    styles.searchCard,
                    { backgroundColor: theme.surface, borderColor: theme.border },
                  ]}>
                  <View style={styles.cardRow}>
                    <Badge
                      label={`${item.id} • ${item.unit}`}
                      color={theme.primary}
                      backgroundColor={theme.primarySoft}
                      small
                    />
                    {item.importance_level === 'CRITICAL' && (
                      <Badge
                        label="★ CRITICAL"
                        color={theme.creamText}
                        backgroundColor={theme.cream}
                        small
                      />
                    )}
                  </View>
                  <Text
                    style={[styles.searchQ, { color: theme.text }]}
                    numberOfLines={2}>
                    {item.question}
                  </Text>
                </Pressable>
              ))
            )}
          </View>
        ) : (
          <>
            {/* Curated Collections */}
            <View style={styles.quickRow}>
              <Pressable
                onPress={() =>
                  navigation.navigate('TopicQuestions', {
                    title: 'Critical Repeats',
                    subtitle: `${CRITICAL_IDS.length} top repeated PYQs`,
                    questionIds: CRITICAL_IDS,
                  })
                }
                style={[styles.quickBox, { backgroundColor: theme.cream }]}>
                <Text style={[styles.quickVal, { color: theme.creamText }]}>
                  {CRITICAL_IDS.length}
                </Text>
                <Text style={[styles.quickLbl, { color: theme.textMuted }]}>
                  Critical
                </Text>
              </Pressable>

              <Pressable
                onPress={() =>
                  navigation.navigate('TopicQuestions', {
                    title: 'Important PYQs',
                    subtitle: `${IMPORTANT_IDS.length} repeated concepts`,
                    questionIds: IMPORTANT_IDS,
                  })
                }
                style={[styles.quickBox, { backgroundColor: theme.peach }]}>
                <Text style={[styles.quickVal, { color: theme.peachText }]}>
                  {IMPORTANT_IDS.length}
                </Text>
                <Text style={[styles.quickLbl, { color: theme.textMuted }]}>
                  Important
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  if (bookmarks.length === 0) return;
                  navigation.navigate('TopicQuestions', {
                    title: 'Saved Bookmarks',
                    subtitle: `${bookmarks.length} saved`,
                    questionIds: bookmarks,
                  });
                }}
                style={[
                  styles.quickBox,
                  {
                    backgroundColor: theme.mint,
                    opacity: bookmarks.length === 0 ? 0.65 : 1,
                  },
                ]}>
                <Text style={[styles.quickVal, { color: theme.mintText }]}>
                  {bookmarks.length}
                </Text>
                <Text style={[styles.quickLbl, { color: theme.textMuted }]}>
                  Saved
                </Text>
              </Pressable>
            </View>

            {/* All 10 Units */}
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              All 10 TNPSC Syllabus Units
            </Text>
            {UNITS.map(u => {
              const filteredCount = (QUESTIONS_BY_UNIT[u.unit] || []).filter(
                item => {
                  if (selectedYear !== 'ALL' && item.year !== selectedYear)
                    return false;
                  if (onlyImportant && !item.important) return false;
                  return true;
                },
              ).length;
              const st = getUnitStats(u.unit);

              return (
                <Pressable
                  key={u.unit}
                  disabled={filteredCount === 0}
                  onPress={() =>
                    openUnit(u.unit, `${u.unit}: ${u.shortName}`, u.topic)
                  }
                  style={({ pressed }) => [
                    styles.unitCard,
                    {
                      backgroundColor: theme.surface,
                      borderColor: theme.border,
                      opacity: filteredCount === 0 ? 0.5 : pressed ? 0.92 : 1,
                    },
                  ]}>
                  <View style={styles.unitHeader}>
                    <View
                      style={[
                        styles.unitIcon,
                        {
                          backgroundColor: theme.isDark ? u.softBgDark : u.softBg,
                        },
                      ]}>
                      <UnitIcon unit={u.unit} size={22} color={u.color} />
                    </View>
                    <View style={styles.flex}>
                      <Text style={[styles.unitTitle, { color: theme.text }]}>
                        {u.shortName}
                      </Text>
                      <Text
                        style={[styles.unitSub, { color: theme.textSubtle }]}
                        numberOfLines={1}>
                        {u.topic}
                      </Text>
                    </View>
                    <Icon
                      name="chevron-right"
                      size={18}
                      color={theme.textSubtle}
                    />
                  </View>

                  <View style={styles.unitBadges}>
                    <Badge
                      label={`${filteredCount} Qs`}
                      color={u.color}
                      backgroundColor={theme.isDark ? u.softBgDark : u.softBg}
                      small
                    />
                    <Badge
                      label={`★ ${u.important} Imp.`}
                      color={theme.creamText}
                      backgroundColor={theme.cream}
                      small
                    />
                    <Text style={[styles.doneText, { color: theme.textSubtle }]}>
                      {st.attempted}/{u.total} done
                    </Text>
                  </View>
                  <ProgressBar
                    progress={u.total > 0 ? st.attempted / u.total : 0}
                    color={u.color}
                    trackColor={theme.inputBg}
                    height={6}
                  />
                </Pressable>
              );
            })}

            {/* Top Repeated Concepts */}
            <Text
              style={[
                styles.sectionTitle,
                { color: theme.text, marginTop: 12 },
              ]}>
              Top Repeated Concepts
            </Text>
            {REPEATED_CONCEPTS.slice(0, 12).map(c => (
              <Pressable
                key={c.concept}
                onPress={() =>
                  navigation.navigate('TopicQuestions', {
                    title: c.concept,
                    subtitle: `${c.years_appeared_count}/5 years`,
                    questionIds: c.question_ids,
                  })
                }
                style={[
                  styles.conceptRow,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                ]}>
                <View style={styles.flex}>
                  <Text
                    style={[styles.conceptTitle, { color: theme.text }]}
                    numberOfLines={1}>
                    {c.concept}
                  </Text>
                  <Text style={[styles.conceptSub, { color: theme.textSubtle }]}>
                    {c.years_appeared_count}/5 years • {c.total_questions} Qs
                  </Text>
                </View>
                <Badge
                  label={c.priority}
                  color={c.priority === 'CRITICAL' ? theme.peachText : theme.lavenderText}
                  backgroundColor={
                    c.priority === 'CRITICAL' ? theme.peach : theme.lavender
                  }
                  small
                />
              </Pressable>
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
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
  heading: {
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  subheading: {
    fontSize: 12.5,
    marginTop: 2,
    marginBottom: 14,
  },
  examGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 12,
  },
  examCard: {
    width: '48.5%',
    minHeight: 132,
    borderRadius: 20,
    padding: 15,
    justifyContent: 'space-between',
  },
  examCode: {
    fontSize: 28,
    fontWeight: '900',
  },
  examTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  examSub: {
    fontSize: 11.5,
    marginTop: 2,
    lineHeight: 15,
  },
  callout: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: 16,
    padding: 14,
    gap: 10,
    marginBottom: 14,
  },
  calloutTitle: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  calloutSub: {
    fontSize: 12,
    lineHeight: 17,
    marginTop: 2,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 14,
    height: 46,
    gap: 9,
    marginBottom: 10,
  },
  searchInput: { flex: 1, fontSize: 13.5, paddingVertical: 0 },
  filterStrip: { gap: 8, paddingBottom: 14 },
  fChip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  fText: { fontSize: 12, fontWeight: '700' },
  quickRow: { flexDirection: 'row', gap: 10, marginBottom: 18 },
  quickBox: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },
  quickVal: { fontSize: 20, fontWeight: '900' },
  quickLbl: { fontSize: 11.5, fontWeight: '700', marginTop: 2 },
  sectionTitle: { fontSize: 16, fontWeight: '800', marginBottom: 10 },
  unitCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
  },
  unitHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  unitIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unitCode: { fontSize: 13, fontWeight: '900' },
  unitTitle: { fontSize: 14.5, fontWeight: '800' },
  unitSub: { fontSize: 11.5, marginTop: 1 },
  unitBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 8,
  },
  doneText: { fontSize: 11.5, fontWeight: '600', marginLeft: 'auto' },
  conceptRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    padding: 13,
    marginBottom: 8,
    gap: 10,
  },
  conceptTitle: { fontSize: 13.5, fontWeight: '700' },
  conceptSub: { fontSize: 11.5, marginTop: 2 },
  searchCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 13,
    marginBottom: 9,
  },
  cardRow: { flexDirection: 'row', gap: 6, marginBottom: 6 },
  searchQ: { fontSize: 13.5, lineHeight: 19, fontWeight: '600' },
  emptyCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
  },
});
