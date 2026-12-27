import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { CRITICAL_IDS, shuffleArray } from '../data/questionBank';
import { useApp } from '../context/AppContext';
import { mongoSync } from '../services/mongoSync';
import { Icon } from '../components/Icon';
import { Badge } from '../components/Badge';
import {
  CircularProgressRing,
  TargetIcon,
} from '../components/Illustrations';
import { LearnXLogo } from '../components/LearnXLogo';

export const ProfileScreen = () => {
  const navigation = useNavigation();
  const {
    user,
    progress,
    bookmarks,
    history,
    prefs,
    syncStatus,
    theme,
    updateProfile,
    updatePrefs,
    resetProgress,
    logout,
  } = useApp();

  const [editing, setEditing] = useState(false);
  const [nameDraft, setNameDraft] = useState(user?.name || '');
  const [remoteBoard, setRemoteBoard] = useState(null);
  const [sortBy, setSortBy] = useState('marks'); // 'marks' | 'accuracy' | 'correct'

  const loadLeaderboard = useCallback(async () => {
    const res = await mongoSync.fetchLeaderboard();
    if (res.ok && Array.isArray(res.data?.leaderboard)) {
      setRemoteBoard(res.data.leaderboard);
    }
  }, []);

  useEffect(() => {
    loadLeaderboard();
  }, [loadLeaderboard]);

  useFocusEffect(
    useCallback(() => {
      loadLeaderboard();
    }, [loadLeaderboard]),
  );

  const stats = useMemo(() => {
    const vals = Object.values(progress);
    const attempted = vals.length;
    const correct = vals.filter(v => v.isCorrect === true).length;
    const wrong = vals.filter(v => v.isCorrect === false).length;
    const graded = correct + wrong;
    const accuracy = graded > 0 ? Math.round((correct / graded) * 100) : 0;
    const pctSyllabus = Math.round((attempted / 1000) * 100);
    const marksNum = Number((correct * 1.5).toFixed(1));
    const marks = marksNum.toFixed(1).replace(/\.0$/, '');
    const best = history.reduce((m, h) => Math.max(m, h.accuracy), 0);
    return { attempted, correct, wrong, accuracy, pctSyllabus, marks, marksNum, best };
  }, [progress, history]);

  const leaderboard = useMemo(() => {
    const myEmail = (user?.email || '').toLowerCase();
    const myEntry = {
      name: user?.name || 'You',
      email: myEmail,
      attempted: stats.attempted,
      correct: stats.correct,
      wrong: stats.wrong,
      accuracy: stats.accuracy,
      marks: stats.marksNum,
      totalTests: history.length,
      bestScore: stats.best,
      isYou: true,
    };

    const list = remoteBoard
      ? remoteBoard.map(row =>
          row.email === myEmail ? { ...row, ...myEntry } : { ...row, isYou: false },
        )
      : [myEntry];

    if (remoteBoard && !list.some(r => r.email === myEmail)) {
      list.push(myEntry);
    }

    list.sort((a, b) => {
      if (sortBy === 'accuracy') {
        return b.accuracy - a.accuracy || b.correct - a.correct || b.marks - a.marks;
      }
      if (sortBy === 'correct') {
        return b.correct - a.correct || b.accuracy - a.accuracy || b.marks - a.marks;
      }
      return b.marks - a.marks || b.accuracy - a.accuracy || b.correct - a.correct;
    });

    return list;
  }, [remoteBoard, user, stats, history.length, sortBy]);

  const initials = (user?.name || 'TA')
    .split(' ')
    .map(p => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const saveName = async () => {
    if (nameDraft.trim().length >= 2) {
      await updateProfile({ name: nameDraft.trim() });
    }
    setEditing(false);
  };

  const confirmReset = () => {
    Alert.alert(
      'Reset All Progress?',
      'This will clear attempted answers, test history, and bookmarks.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: () => resetProgress() },
      ],
    );
  };

  const confirmLogout = () => {
    Alert.alert('Log Out', 'Return to the welcome & login screen?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log Out', style: 'destructive', onPress: () => logout() },
    ]);
  };

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: theme.bg }]}
      edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.heading, { color: theme.text }]}>
              My progress
            </Text>
            <Text style={[styles.subheading, { color: theme.textSubtle }]}>
              Exam scores, accuracy & syllabus completion
            </Text>
          </View>
          <View
            style={[
              styles.avatarCircle,
              { backgroundColor: theme.primary },
            ]}>
            <Text style={styles.avatarInitials}>{initials}</Text>
          </View>
        </View>

        {/* Readiness Ring Card (exact reference style!) */}
        <View
          style={[
            styles.readinessCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}>
          <View style={styles.ringBox}>
            <CircularProgressRing
              size={104}
              strokeWidth={10}
              progress={Math.max(0.02, stats.pctSyllabus / 100)}
              color={theme.primary}
              trackColor={theme.surfaceAlt}
            />
            <View style={styles.ringLabel}>
              <Text style={[styles.ringVal, { color: theme.text }]}>
                {stats.pctSyllabus}%
              </Text>
              <Text style={[styles.ringSub, { color: theme.textSubtle }]}>
                syllabus
              </Text>
            </View>
          </View>

          <View style={styles.flex}>
            <Text style={[styles.readyTitle, { color: theme.text }]}>
              Overall readiness
            </Text>
            <Text style={[styles.readySub, { color: theme.textSubtle }]}>
              {stats.attempted}/1,000 Qs • {stats.correct} correct • {stats.wrong} wrong
            </Text>
            <View style={[styles.mintChip, { backgroundColor: theme.mint }]}>
              <Text style={[styles.mintChipTxt, { color: theme.mintText }]}>
                Best score: {stats.best}%
              </Text>
            </View>
          </View>
        </View>

        {/* 3 Pastel Summary Tiles */}
        <View style={styles.tilesRow}>
          <View style={[styles.tile, { backgroundColor: theme.lavender }]}>
            <Text style={[styles.tileVal, { color: theme.text }]}>
              {stats.accuracy}%
            </Text>
            <Text style={[styles.tileLbl, { color: theme.textMuted }]}>
              accuracy
            </Text>
          </View>
          <View style={[styles.tile, { backgroundColor: theme.mint }]}>
            <Text style={[styles.tileVal, { color: theme.text }]}>
              {history.length}
            </Text>
            <Text style={[styles.tileLbl, { color: theme.textMuted }]}>
              total tests
            </Text>
          </View>
          <View style={[styles.tile, { backgroundColor: theme.cream }]}>
            <Text style={[styles.tileVal, { color: theme.text }]}>
              {stats.marks}
            </Text>
            <Text style={[styles.tileLbl, { color: theme.textMuted }]}>
              marks
            </Text>
          </View>
        </View>

        {/* 3x2 Rounded Shortcut Grid (exact reference style!) */}
        <View style={styles.shortcutGrid}>
          <ShortcutTile
            label="Subjects"
            icon={<Icon name="prepare" size={18} color={theme.peachText} />}
            bg={theme.peach}
            theme={theme}
            onPress={() => navigation.navigate('Prepare')}
          />
          <ShortcutTile
            label="Daily Quiz"
            icon={<TargetIcon size={18} color={theme.lavenderText} />}
            bg={theme.lavender}
            theme={theme}
            onPress={() =>
              navigation.navigate('Quiz', {
                title: 'Quick Practice (15 Qs)',
                questionIds: shuffleArray(CRITICAL_IDS).slice(0, 15),
                mode: 'instant',
              })
            }
          />
          <ShortcutTile
            label="Saved Qs"
            icon={<Icon name="bookmark-filled" size={18} color={theme.creamText} />}
            bg={theme.cream}
            theme={theme}
            onPress={() => {
              if (bookmarks.length === 0) return;
              navigation.navigate('TopicQuestions', {
                title: 'Saved Bookmarks',
                questionIds: bookmarks,
              });
            }}
          />
          <ShortcutTile
            label="Critical"
            icon={<Icon name="star" size={18} color={theme.mintText} />}
            bg={theme.mint}
            theme={theme}
            onPress={() =>
              navigation.navigate('TopicQuestions', {
                title: 'Critical Repeats',
                questionIds: CRITICAL_IDS,
              })
            }
          />
          <ShortcutTile
            label="History"
            icon={<Icon name="clock" size={18} color={theme.peachText} />}
            bg={theme.peach}
            theme={theme}
            onPress={() => {
              if (history.length > 0) {
                navigation.navigate('Result', { result: history[0] });
              }
            }}
          />
          <ShortcutTile
            label="Mock Test"
            icon={<Icon name="test" size={18} color={theme.lavenderText} />}
            bg={theme.lavender}
            theme={theme}
            onPress={() => navigation.navigate('Test')}
          />
        </View>

        {/* Top Score Leaderboard Section */}
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}>
          <View style={styles.rowBetween}>
            <View>
              <Text style={[styles.lbTitle, { color: theme.text }]}>
                Leaderboard
              </Text>
              <Text style={[styles.lbSub, { color: theme.textSubtle }]}>
                {remoteBoard
                  ? `Live rankings • ${leaderboard.length} learners`
                  : 'Your live performance (sync API for all users)'}
              </Text>
            </View>
            <Pressable
              onPress={loadLeaderboard}
              style={[styles.refreshBtn, { backgroundColor: theme.peach }]}>
              <Icon name="refresh" size={14} color={theme.primary} />
            </Pressable>
          </View>

          {/* Sort Tabs */}
          <View style={styles.sortRow}>
            {[
              { key: 'marks', label: 'Top Marks' },
              { key: 'accuracy', label: 'Accuracy %' },
              { key: 'correct', label: 'Correct Qs' },
            ].map(tab => {
              const active = sortBy === tab.key;
              return (
                <Pressable
                  key={tab.key}
                  onPress={() => setSortBy(tab.key)}
                  style={[
                    styles.sortChip,
                    {
                      backgroundColor: active ? theme.text : theme.inputBg,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.sortChipTxt,
                      { color: active ? theme.surface : theme.textMuted },
                    ]}>
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Top 3 Podium (when 2+ learners exist) */}
          {leaderboard.length >= 2 && (
            <View style={styles.podiumRow}>
              {[1, 0, 2].map(idx => {
                const entry = leaderboard[idx];
                if (!entry) return <View key={idx} style={styles.podiumCol} />;
                const bg =
                  idx === 0
                    ? theme.cream
                    : idx === 1
                    ? theme.lavender
                    : theme.peach;
                const height = idx === 0 ? 104 : idx === 1 ? 86 : 74;
                const metric =
                  sortBy === 'accuracy'
                    ? `${entry.accuracy}%`
                    : sortBy === 'correct'
                    ? `${entry.correct} Qs`
                    : `${entry.marks} pts`;
                return (
                  <View key={entry.email || idx} style={styles.podiumCol}>
                    <Text
                      style={[styles.podiumName, { color: theme.text }]}
                      numberOfLines={1}>
                      {entry.isYou ? 'You' : entry.name.split(' ')[0]}
                    </Text>
                    <View style={[styles.podiumBlock, { backgroundColor: bg, height }]}>
                      <Text style={[styles.podiumRank, { color: theme.text }]}>
                        {idx + 1}
                      </Text>
                      <Text style={[styles.podiumMetric, { color: theme.textMuted }]}>
                        {metric}
                      </Text>
                      <Text style={[styles.podiumTiny, { color: theme.textSubtle }]}>
                        {entry.accuracy}% acc
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          )}

          {/* Ranked Performance List */}
          <View style={{ marginTop: leaderboard.length >= 2 ? 12 : 4, gap: 8 }}>
            {leaderboard.slice(0, 10).map((row, idx) => {
              const rank = idx + 1;
              return (
                <View
                  key={row.email || `${rank}`}
                  style={[
                    styles.lbRow,
                    {
                      backgroundColor: row.isYou
                        ? theme.primarySoft
                        : theme.inputBg,
                      borderColor: row.isYou ? theme.primary : theme.border,
                    },
                  ]}>
                  <View
                    style={[
                      styles.rankCircle,
                      {
                        backgroundColor:
                          rank === 1
                            ? theme.cream
                            : rank === 2
                            ? theme.lavender
                            : rank === 3
                            ? theme.peach
                            : theme.surface,
                      },
                    ]}>
                    <Text style={[styles.rankNum, { color: theme.text }]}>
                      {rank}
                    </Text>
                  </View>

                  <View style={styles.flex}>
                    <Text
                      style={[styles.lbName, { color: theme.text }]}
                      numberOfLines={1}>
                      {row.isYou ? `You • ${row.name}` : row.name}
                    </Text>
                    <Text style={[styles.lbMeta, { color: theme.textSubtle }]}>
                      {row.correct} correct • {row.wrong} wrong • {row.totalTests} tests
                    </Text>
                  </View>

                  <View style={styles.lbScoreCol}>
                    <Text style={[styles.lbMarks, { color: theme.primary }]}>
                      {row.marks} m
                    </Text>
                    <Badge
                      label={`${row.accuracy}%`}
                      color={
                        row.accuracy >= 70
                          ? theme.mintText
                          : row.accuracy >= 45
                          ? theme.creamText
                          : theme.danger
                      }
                      backgroundColor={
                        row.accuracy >= 70
                          ? theme.mint
                          : row.accuracy >= 45
                          ? theme.cream
                          : theme.dangerSoft
                      }
                      small
                    />
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Account & Preferences */}
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}>
          <View style={styles.rowBetween}>
            <Text style={[styles.cardTitle, { color: theme.text, marginBottom: 0 }]}>
              Profile • {user?.email || 'guest'}
            </Text>
            <Pressable
              onPress={() => {
                setNameDraft(user?.name || '');
                setEditing(e => !e);
              }}>
              <Icon name="edit" size={16} color={theme.primary} />
            </Pressable>
          </View>
          {editing ? (
            <View style={styles.editRow}>
              <TextInput
                value={nameDraft}
                onChangeText={setNameDraft}
                style={[
                  styles.nameInput,
                  {
                    color: theme.text,
                    borderColor: theme.primary,
                    backgroundColor: theme.inputBg,
                  },
                ]}
              />
              <Pressable
                onPress={saveName}
                style={[styles.saveBtn, { backgroundColor: theme.primary }]}>
                <Text style={styles.saveTxt}>Save</Text>
              </Pressable>
            </View>
          ) : (
            <View>
              <Text style={[styles.nameVal, { color: theme.text }]}>
                {user?.name || 'Aspirant'}
              </Text>
              {user?.phone ? (
                <Text style={[styles.phoneVal, { color: theme.textSubtle }]}>
                  +91 {user.phone}
                </Text>
              ) : null}
              <Text style={[styles.syncVal, { color: syncStatus === 'synced' ? theme.mintText : theme.textSubtle }]}>
                {syncStatus === 'synced'
                  ? '● Synced with MongoDB'
                  : syncStatus === 'syncing'
                  ? '● Syncing...'
                  : '● Local offline mode (start API server to sync)'}
              </Text>
            </View>
          )}

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          <View style={styles.prefRow}>
            <View style={styles.prefLeft}>
              <Icon
                name={prefs.darkMode ? 'moon' : 'sun'}
                size={18}
                color={theme.primary}
              />
              <Text style={[styles.prefLabel, { color: theme.text }]}>
                Dark Mode
              </Text>
            </View>
            <Switch
              value={prefs.darkMode}
              onValueChange={v => updatePrefs({ darkMode: v })}
              trackColor={{ false: theme.border, true: theme.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.prefRow}>
            <View style={styles.prefLeft}>
              <Icon name="star" size={18} color={theme.creamText} />
              <Text style={[styles.prefLabel, { color: theme.text }]}>
                Show Repeat Badges
              </Text>
            </View>
            <Switch
              value={prefs.showRepeatBadges}
              onValueChange={v => updatePrefs({ showRepeatBadges: v })}
              trackColor={{ false: theme.border, true: theme.primary }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        <Pressable
          onPress={confirmReset}
          style={[
            styles.actionRow,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}>
          <Icon name="trash" size={17} color={theme.creamText} />
          <Text style={[styles.actionTxt, { color: theme.creamText }]}>
            Reset Progress & History
          </Text>
        </Pressable>

        <Pressable
          onPress={confirmLogout}
          style={[
            styles.actionRow,
            { backgroundColor: theme.dangerSoft, borderColor: theme.danger },
          ]}>
          <Icon name="logout" size={17} color={theme.danger} />
          <Text style={[styles.actionTxt, { color: theme.danger }]}>
            Log Out
          </Text>
        </Pressable>

        <View style={styles.brandFooter}>
          <LearnXLogo size={48} showWordmark dark={theme.isDark} />
          <Text style={[styles.footerSub, { color: theme.textSubtle }]}>
            TNPSC PYQ Bank (2019–2026) • v1.0
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const ShortcutTile = ({ label, icon, bg, theme, onPress }) => (
  <Pressable
    onPress={onPress}
    style={({ pressed }) => [
      styles.scTile,
      {
        backgroundColor: theme.surface,
        borderColor: theme.border,
        opacity: pressed ? 0.88 : 1,
      },
    ]}>
    <View style={[styles.scIcon, { backgroundColor: bg }]}>{icon}</View>
    <Text style={[styles.scLabel, { color: theme.text }]} numberOfLines={1}>
      {label}
    </Text>
  </Pressable>
);

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  scroll: { paddingHorizontal: 18, paddingTop: 12, paddingBottom: 32 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  heading: { fontSize: 23, fontWeight: '900', letterSpacing: -0.3 },
  subheading: { fontSize: 12.5, marginTop: 1 },
  avatarCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  readinessCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 22,
    borderWidth: 1,
    padding: 16,
    gap: 16,
    marginBottom: 12,
  },
  ringBox: {
    width: 104,
    height: 104,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringLabel: { position: 'absolute', alignItems: 'center' },
  ringVal: { fontSize: 21, fontWeight: '900' },
  ringSub: { fontSize: 10.5, fontWeight: '600' },
  readyTitle: { fontSize: 16, fontWeight: '900' },
  readySub: { fontSize: 12, marginTop: 3 },
  mintChip: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginTop: 8,
  },
  mintChipTxt: { fontSize: 11, fontWeight: '800' },
  tilesRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  tile: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },
  tileVal: { fontSize: 20, fontWeight: '900' },
  tileLbl: { fontSize: 11, fontWeight: '600', marginTop: 2 },
  shortcutGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
    marginBottom: 14,
  },
  scTile: {
    width: '31.5%',
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 14,
    alignItems: 'center',
    gap: 8,
  },
  scIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scLabel: { fontSize: 12, fontWeight: '700' },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 15,
    marginBottom: 12,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: { fontSize: 13.5, fontWeight: '800' },
  editRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  nameInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 14,
    fontWeight: '700',
  },
  saveBtn: {
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveTxt: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '800' },
  nameVal: { fontSize: 14, fontWeight: '700', marginTop: 4 },
  phoneVal: { fontSize: 12.5, fontWeight: '600', marginTop: 2 },
  syncVal: { fontSize: 11.5, fontWeight: '700', marginTop: 6 },
  divider: { height: 1, marginVertical: 12 },
  prefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  prefLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  prefLabel: { fontSize: 14, fontWeight: '600' },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  actionTxt: { fontSize: 14, fontWeight: '800' },
  brandFooter: {
    alignItems: 'center',
    paddingVertical: 16,
    marginTop: 6,
  },
  footerSub: {
    fontSize: 11.5,
    fontWeight: '600',
    marginTop: 4,
  },
  lbTitle: { fontSize: 16, fontWeight: '900' },
  lbSub: { fontSize: 11.5, marginTop: 1 },
  refreshBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sortRow: {
    flexDirection: 'row',
    gap: 7,
    marginTop: 12,
    marginBottom: 10,
  },
  sortChip: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 999,
    alignItems: 'center',
  },
  sortChipTxt: { fontSize: 11.5, fontWeight: '800' },
  podiumRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    marginTop: 6,
  },
  podiumCol: { flex: 1, alignItems: 'center' },
  podiumName: { fontSize: 12, fontWeight: '700', marginBottom: 4 },
  podiumBlock: {
    width: '100%',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
  },
  podiumRank: { fontSize: 22, fontWeight: '900' },
  podiumMetric: { fontSize: 11.5, fontWeight: '800' },
  podiumTiny: { fontSize: 10, fontWeight: '600', marginTop: 1 },
  lbRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 10,
    gap: 10,
  },
  rankCircle: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankNum: { fontSize: 13, fontWeight: '900' },
  lbName: { fontSize: 13.5, fontWeight: '800' },
  lbMeta: { fontSize: 11, fontWeight: '600', marginTop: 1 },
  lbScoreCol: { alignItems: 'flex-end', gap: 3 },
  lbMarks: { fontSize: 12.5, fontWeight: '900' },
});
