import React, { useMemo } from 'react';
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
  QUESTIONS_BY_UNIT,
  shuffleArray,
  UNITS,
} from '../data/questionBank';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icon';
import { UnitIcon } from '../components/UnitIcon';
import { ProgressBar } from '../components/ProgressBar';
import { BellIcon } from '../components/Illustrations';
import { LearnXLogo } from '../components/LearnXLogo';

export const DashboardScreen = () => {
  const navigation = useNavigation();
  const { user, progress, history, theme, getUnitStats } = useApp();

  const summary = useMemo(() => {
    const entries = Object.values(progress);
    const attempted = entries.length;
    const correct = entries.filter(e => e.isCorrect === true).length;
    const wrong = entries.filter(e => e.isCorrect === false).length;
    const graded = correct + wrong;
    const accuracy = graded > 0 ? Math.round((correct / graded) * 100) : 0;
    const marks = (correct * 1.5).toFixed(1).replace(/\.0$/, '');
    const best = history.reduce((m, h) => Math.max(m, h.accuracy), 0);
    return { attempted, correct, wrong, accuracy, marks, best };
  }, [progress, history]);

  const dayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const firstName = (user?.name || 'Aspirant').split(' ')[0];

  const todayKey = new Date().toISOString().slice(0, 10);
  const todayDailyCount = useMemo(() => {
    let count = 0;
    for (const p of Object.values(progress)) {
      if (p?.answeredAt && String(p.answeredAt).startsWith(todayKey)) {
        count++;
      }
    }
    return count;
  }, [progress, todayKey]);

  const startDailyTest = () => {
    navigation.navigate('Quiz', {
      title: 'Daily Test (20 Qs)',
      questionIds: shuffleArray(ALL_QUESTIONS.map(q => q.id)).slice(0, 20),
      mode: 'instant',
      timeLimitSec: 20 * 60,
    });
  };

  const dailyPct = Math.min(1, todayDailyCount / 20);

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: theme.bg }]}
      edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}>
        {/* Brand Strip */}
        <View style={styles.brandStrip}>
          <LearnXLogo size={32} showWordmark={false} dark={theme.isDark} />
          <Text style={[styles.brandWord, { color: theme.text }]}>
            LEARN<Text style={{ color: '#F18E38' }}>X</Text>
          </Text>
          <View style={[styles.brandPill, { backgroundColor: theme.peach }]}>
            <Text style={[styles.brandPillTxt, { color: theme.peachText }]}>
              TNPSC PYQs
            </Text>
          </View>
        </View>

        {/* Greeting Header */}
        <View style={styles.headerRow}>
          <View style={styles.flex}>
            <Text style={[styles.greeting, { color: theme.text }]} numberOfLines={1}>
              Welcome, {firstName}!
            </Text>
            <Text style={[styles.subGreeting, { color: theme.textSubtle }]}>
              {dayName} • {summary.attempted}/1,000 Qs practiced
            </Text>
          </View>
          <Pressable
            onPress={() => navigation.navigate('Profile')}
            style={[
              styles.bellBtn,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}>
            <BellIcon size={20} color={theme.text} />
          </Pressable>
        </View>

        {/* Pill Search Bar */}
        <Pressable
          onPress={() => navigation.navigate('Prepare')}
          style={[
            styles.searchBar,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}>
          <Icon name="search" size={18} color={theme.textSubtle} />
          <Text style={[styles.searchPlaceholder, { color: theme.textSubtle }]}>
            Search topics, PYQs...
          </Text>
        </Pressable>

        {/* 3 Pastel Exam Metric Pills */}
        <View style={styles.pillsRow}>
          <View style={[styles.statPill, { backgroundColor: theme.mint }]}>
            <Text style={[styles.pillBig, { color: theme.text }]}>
              {summary.accuracy}%
            </Text>
            <Text style={[styles.pillLbl, { color: theme.textMuted }]}>
              accuracy
            </Text>
          </View>

          <View style={[styles.statPill, { backgroundColor: theme.cream }]}>
            <Text style={[styles.pillBig, { color: theme.text }]}>
              {summary.marks}
            </Text>
            <Text style={[styles.pillLbl, { color: theme.textMuted }]}>
              score marks
            </Text>
          </View>

          <View style={[styles.statPill, { backgroundColor: theme.lavender }]}>
            <Text style={[styles.pillBig, { color: theme.text }]}>
              {history.length}
            </Text>
            <Text style={[styles.pillLbl, { color: theme.textMuted }]}>
              total tests
            </Text>
          </View>
        </View>

        {/* Attended / Correct / Incorrect Card */}
        <View
          style={[
            styles.qStatsCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}>
          <View style={styles.qStatsRow}>
            <View style={[styles.qStatTile, { backgroundColor: theme.peach }]}>
              <Text style={[styles.qStatVal, { color: theme.peachText }]}>
                {summary.attempted}
              </Text>
              <Text style={[styles.qStatLbl, { color: theme.textMuted }]}>
                attended
              </Text>
            </View>

            <View style={[styles.qStatTile, { backgroundColor: theme.mint }]}>
              <Text style={[styles.qStatVal, { color: theme.mintText }]}>
                {summary.correct}
              </Text>
              <Text style={[styles.qStatLbl, { color: theme.textMuted }]}>
                correct
              </Text>
            </View>

            <View
              style={[styles.qStatTile, { backgroundColor: theme.dangerSoft }]}>
              <Text style={[styles.qStatVal, { color: theme.danger }]}>
                {summary.wrong}
              </Text>
              <Text style={[styles.qStatLbl, { color: theme.textMuted }]}>
                incorrect
              </Text>
            </View>
          </View>

          <View style={styles.qSplitBar}>
            <View
              style={[
                styles.qSplitTrack,
                { backgroundColor: theme.inputBg },
              ]}>
              {summary.correct > 0 && (
                <View
                  style={{
                    flex: summary.correct,
                    backgroundColor: theme.success,
                  }}
                />
              )}
              {summary.wrong > 0 && (
                <View
                  style={{
                    flex: summary.wrong,
                    backgroundColor: theme.danger,
                  }}
                />
              )}
              {Math.max(0, 1000 - summary.correct - summary.wrong) > 0 && (
                <View
                  style={{
                    flex: Math.max(0, 1000 - summary.correct - summary.wrong),
                    backgroundColor: 'transparent',
                  }}
                />
              )}
            </View>
            <Text style={[styles.qSplitText, { color: theme.textSubtle }]}>
              {summary.attempted}/1,000 attended • {summary.correct} right •{' '}
              {summary.wrong} wrong
            </Text>
          </View>
        </View>

        {/* Top Burnt Orange Card: Daily Test (20 Questions) */}
        <Pressable
          onPress={startDailyTest}
          style={({ pressed }) => [
            styles.continueCard,
            {
              backgroundColor: theme.primary,
              opacity: pressed ? 0.94 : 1,
            },
          ]}>
          <View style={styles.continueLeft}>
            <Text style={styles.continueEyebrow}>DAILY TEST • TODAY</Text>
            <Text style={styles.continueTitle} numberOfLines={1}>
              20 Questions Test
            </Text>
            <Text style={styles.continueSub}>
              30 Marks • 20 Min • {Math.min(todayDailyCount, 20)}/20 done today
            </Text>
            <View style={styles.contBarWrap}>
              <ProgressBar
                progress={dailyPct > 0 ? dailyPct : 0.06}
                color="#FFFFFF"
                trackColor="rgba(255,255,255,0.28)"
                height={7}
              />
            </View>
          </View>
          <View style={styles.pillarTile}>
            <Text style={[styles.dailyTileNum, { color: theme.primary }]}>
              20
            </Text>
            <Text style={[styles.dailyTileLbl, { color: theme.textMuted }]}>
              Qs
            </Text>
          </View>
        </Pressable>

        {/* Recent Exam Results */}
        {history.length > 0 && (
          <>
            <View style={[styles.sectionHeader, { marginTop: 10 }]}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                Recent exam results
              </Text>
              <Pressable onPress={() => navigation.navigate('Test')}>
                <Text style={[styles.viewAll, { color: theme.primary }]}>
                  New test
                </Text>
              </Pressable>
            </View>
            {history.slice(0, 3).map(item => {
              const m = (item.correctCount * 1.5).toFixed(1).replace(/\.0$/, '');
              const totM = ((item.totalQuestions - item.pendingCount) * 1.5)
                .toFixed(1)
                .replace(/\.0$/, '');
              return (
                <Pressable
                  key={item.id}
                  onPress={() => navigation.navigate('Result', { result: item })}
                  style={[
                    styles.planCard,
                    { backgroundColor: theme.surface, borderColor: theme.border },
                  ]}>
                  <View
                    style={[
                      styles.planIcon,
                      {
                        backgroundColor:
                          item.accuracy >= 70
                            ? theme.mint
                            : item.accuracy >= 45
                            ? theme.cream
                            : theme.dangerSoft,
                      },
                    ]}>
                    <Text
                      style={{
                        fontSize: 13,
                        fontWeight: '900',
                        color:
                          item.accuracy >= 70
                            ? theme.mintText
                            : item.accuracy >= 45
                            ? theme.creamText
                            : theme.danger,
                      }}>
                      {item.accuracy}%
                    </Text>
                  </View>
                  <View style={styles.flex}>
                    <Text
                      style={[styles.planTitle, { color: theme.text }]}
                      numberOfLines={1}>
                      {item.title}
                    </Text>
                    <Text style={[styles.planSub, { color: theme.textSubtle }]}>
                      {item.correctCount}/{item.totalQuestions} right • {m}/{totM} marks
                    </Text>
                  </View>
                  <Icon name="chevron-right" size={18} color={theme.textSubtle} />
                </Pressable>
              );
            })}
          </>
        )}

        {/* Subjects Overview */}
        <View style={[styles.sectionHeader, { marginTop: 10 }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Syllabus units (1,000 Qs)
          </Text>
          <Pressable onPress={() => navigation.navigate('Test')}>
            <Text style={[styles.viewAll, { color: theme.primary }]}>
              Mock test
            </Text>
          </Pressable>
        </View>

        {UNITS.map(u => {
          const st = getUnitStats(u.unit);
          const pct = u.total > 0 ? st.attempted / u.total : 0;
          return (
            <Pressable
              key={u.unit}
              onPress={() =>
                navigation.navigate('TopicQuestions', {
                  title: `${u.unit}: ${u.shortName}`,
                  subtitle: u.topic,
                  questionIds: (QUESTIONS_BY_UNIT[u.unit] || []).map(q => q.id),
                })
              }
              style={({ pressed }) => [
                styles.syllabusCard,
                {
                  backgroundColor: u.color,
                  borderBottomColor: 'rgba(0,0,0,0.2)',
                  opacity: pressed ? 0.93 : 1,
                },
              ]}>
              <View style={styles.syllabusLeft}>
                <Text style={styles.syllabusEyebrow}>
                  {u.unit.toUpperCase()} • {u.important} IMPORTANT
                </Text>
                <Text style={styles.syllabusTitle} numberOfLines={1}>
                  {u.shortName}
                </Text>
                <Text style={styles.syllabusSub}>
                  {st.attempted} of {u.total} Qs
                  {st.attempted > 0 ? `  •  ✓ ${st.correct}  ✗ ${st.wrong}` : ''}
                </Text>
                <View style={styles.contBarWrap}>
                  <ProgressBar
                    progress={pct > 0 ? pct : 0.04}
                    color="#FFFFFF"
                    trackColor="rgba(255,255,255,0.28)"
                    height={6}
                  />
                </View>
              </View>
              <View style={styles.syllabusIconTile}>
                <UnitIcon unit={u.unit} size={28} color={u.color} />
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  scroll: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 28,
  },
  brandStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  brandWord: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 1,
  },
  brandPill: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    marginLeft: 'auto',
  },
  brandPillTxt: {
    fontSize: 10.5,
    fontWeight: '800',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  greeting: {
    fontSize: 23,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  subGreeting: {
    fontSize: 12.5,
    fontWeight: '500',
    marginTop: 2,
  },
  bellBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 46,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 15,
    gap: 10,
    marginBottom: 14,
  },
  searchPlaceholder: {
    fontSize: 13.5,
    fontWeight: '500',
  },
  pillsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  qStatsCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 13,
    marginBottom: 16,
  },
  qStatsRow: {
    flexDirection: 'row',
    gap: 9,
  },
  qStatTile: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qStatVal: {
    fontSize: 20,
    fontWeight: '900',
  },
  qStatLbl: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 2,
  },
  qSplitBar: {
    marginTop: 11,
  },
  qSplitTrack: {
    flexDirection: 'row',
    height: 7,
    borderRadius: 4,
    overflow: 'hidden',
  },
  qSplitText: {
    fontSize: 11.5,
    fontWeight: '600',
    marginTop: 6,
    textAlign: 'center',
  },
  statPill: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pillBig: {
    fontSize: 19,
    fontWeight: '900',
  },
  pillLbl: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  continueCard: {
    borderRadius: 22,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 20,
    borderBottomWidth: 4,
    borderBottomColor: '#B8440C',
  },
  continueLeft: { flex: 1 },
  continueEyebrow: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  continueTitle: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: '900',
    marginTop: 4,
  },
  continueSub: {
    color: 'rgba(255,255,255,0.86)',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
  },
  contBarWrap: {
    marginTop: 12,
  },
  pillarTile: {
    width: 62,
    height: 62,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dailyTileNum: {
    fontSize: 22,
    fontWeight: '900',
    lineHeight: 24,
  },
  dailyTileLbl: {
    fontSize: 10.5,
    fontWeight: '800',
    marginTop: 1,
  },
  syllabusCard: {
    borderRadius: 20,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 11,
    borderBottomWidth: 3.5,
  },
  syllabusLeft: {
    flex: 1,
  },
  syllabusEyebrow: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  syllabusTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
    marginTop: 3,
  },
  syllabusSub: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 11.5,
    fontWeight: '600',
    marginTop: 2,
  },
  syllabusIconTile: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16.5,
    fontWeight: '800',
  },
  viewAll: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  planCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    borderWidth: 1,
    padding: 13,
    gap: 12,
    marginBottom: 10,
  },
  planIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planTitle: {
    fontSize: 14.5,
    fontWeight: '800',
  },
  planSub: {
    fontSize: 12,
    marginTop: 2,
  },
  startChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
  },
  startChipText: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  unitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    gap: 12,
    marginBottom: 8,
  },
  unitBadgeBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unitBadgeTxt: {
    fontSize: 13,
    fontWeight: '900',
  },
  unitTopLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  unitTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    flex: 1,
  },
  unitCount: {
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 8,
  },
});
