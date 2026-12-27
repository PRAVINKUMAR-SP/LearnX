import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { QUESTIONS_BY_ID } from '../data/questionBank';
import { darkTheme, lightTheme } from '../theme/colors';
import { mongoSync } from '../services/mongoSync';

const ACTIVE_USER_KEY = '@tnpsc_active_user_v2';
const PREFS_KEY = '@tnpsc_prefs_v2';

function userDataKey(email, section) {
  const safe = String(email || 'guest').trim().toLowerCase();
  return `@tnpsc_u_${safe}_${section}`;
}

const DEFAULT_PREFS = {
  darkMode: false,
  instantFeedback: true,
  showRepeatBadges: true,
};

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState(null);
  const [progress, setProgress] = useState({});
  const [bookmarks, setBookmarks] = useState([]);
  const [history, setHistory] = useState([]);
  const [prefs, setPrefs] = useState(DEFAULT_PREFS);
  const [syncStatus, setSyncStatus] = useState('offline'); // 'synced' | 'syncing' | 'offline'

  const loadUserScopedData = useCallback(async email => {
    const [pRaw, bRaw, hRaw] = await Promise.all([
      AsyncStorage.getItem(userDataKey(email, 'progress')),
      AsyncStorage.getItem(userDataKey(email, 'bookmarks')),
      AsyncStorage.getItem(userDataKey(email, 'history')),
    ]);
    const localProgress = pRaw ? JSON.parse(pRaw) : {};
    const localBookmarks = bRaw ? JSON.parse(bRaw) : [];
    const localHistory = hRaw ? JSON.parse(hRaw) : [];
    setProgress(localProgress);
    setBookmarks(localBookmarks);
    setHistory(localHistory);

    // Pull latest state from MongoDB API in background without blocking UI
    setSyncStatus('syncing');
    mongoSync
      .fetchUserBundle(email)
      .then(async res => {
        if (res.ok && res.data?.user) {
          const remote = res.data;
          setUser(remote.user);
          await AsyncStorage.setItem(
            ACTIVE_USER_KEY,
            JSON.stringify(remote.user),
          );
          if (remote.progress && typeof remote.progress === 'object') {
            setProgress(prev => {
              const mergedProg = { ...prev, ...remote.progress };
              AsyncStorage.setItem(
                userDataKey(email, 'progress'),
                JSON.stringify(mergedProg),
              ).catch(() => {});
              return mergedProg;
            });
          }
          if (Array.isArray(remote.bookmarks)) {
            setBookmarks(prev => {
              const mergedBm = Array.from(new Set([...remote.bookmarks, ...prev]));
              AsyncStorage.setItem(
                userDataKey(email, 'bookmarks'),
                JSON.stringify(mergedBm),
              ).catch(() => {});
              return mergedBm;
            });
          }
          if (Array.isArray(remote.results)) {
            setHistory(prev => {
              const byId = new Map();
              for (const r of [...remote.results, ...prev]) {
                if (r && r.id) byId.set(r.id, r);
              }
              const mergedHist = Array.from(byId.values())
                .sort((a, b) => new Date(b.date) - new Date(a.date))
                .slice(0, 100);
              AsyncStorage.setItem(
                userDataKey(email, 'history'),
                JSON.stringify(mergedHist),
              ).catch(() => {});
              return mergedHist;
            });
          }
          setSyncStatus('synced');
        } else {
          setSyncStatus('offline');
        }
      })
      .catch(() => setSyncStatus('offline'));
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const [uRaw, prRaw] = await Promise.all([
          AsyncStorage.getItem(ACTIVE_USER_KEY),
          AsyncStorage.getItem(PREFS_KEY),
        ]);
        if (prRaw) {
          setPrefs({ ...DEFAULT_PREFS, ...JSON.parse(prRaw) });
        }
        if (uRaw) {
          const parsedUser = JSON.parse(uRaw);
          setUser(parsedUser);
          await loadUserScopedData(parsedUser.email);
        }
      } catch {
        // Ignore corrupted cache
      } finally {
        setReady(true);
      }
    })();
  }, [loadUserScopedData]);

  // First-time registration (or sign-in by email) -> saves locally + MongoDB API
  const registerUser = useCallback(
    async profile => {
      const normalized = {
        name: profile.name.trim(),
        email: profile.email.trim().toLowerCase(),
        phone: String(profile.phone || '').trim(),
        targetExam: profile.targetExam || 'TNPSC Group I',
        joinedAt: profile.joinedAt || new Date().toISOString(),
      };
      setUser(normalized);
      await AsyncStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(normalized));
      await loadUserScopedData(normalized.email);

      // Sync registration to MongoDB API in background
      setSyncStatus('syncing');
      mongoSync
        .registerUser(normalized)
        .then(async res => {
          if (res.ok && res.data?.user) {
            const saved = { ...normalized, ...res.data.user };
            setUser(saved);
            await AsyncStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(saved));
            setSyncStatus('synced');
          } else {
            setSyncStatus('offline');
          }
        })
        .catch(() => setSyncStatus('offline'));
      return { ok: true };
    },
    [loadUserScopedData],
  );

  // Backwards-compatible alias
  const login = registerUser;

  const updateProfile = useCallback(
    async patch => {
      if (!user) return;
      const updated = { ...user, ...patch };
      setUser(updated);
      await AsyncStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(updated));
      const res = await mongoSync.updateUser(user.email, patch);
      setSyncStatus(res.ok ? 'synced' : 'offline');
    },
    [user],
  );

  const logout = useCallback(async () => {
    setUser(null);
    setProgress({});
    setBookmarks([]);
    setHistory([]);
    await AsyncStorage.removeItem(ACTIVE_USER_KEY);
  }, []);

  const recordAnswer = useCallback(
    (questionId, selectedOption) => {
      const q = QUESTIONS_BY_ID[questionId];
      if (!q || !user) return;
      const isCorrect = q.answer === null ? null : selectedOption === q.answer;
      setProgress(prev => {
        const next = {
          ...prev,
          [questionId]: {
            selectedOption,
            isCorrect,
            answeredAt: new Date().toISOString(),
          },
        };
        AsyncStorage.setItem(
          userDataKey(user.email, 'progress'),
          JSON.stringify(next),
        ).catch(() => {});
        return next;
      });
      mongoSync
        .saveAnswer(user.email, questionId, selectedOption, isCorrect)
        .then(r => setSyncStatus(r.ok ? 'synced' : 'offline'))
        .catch(() => {});
    },
    [user],
  );

  const toggleBookmark = useCallback(
    questionId => {
      if (!user) return;
      setBookmarks(prev => {
        const exists = prev.includes(questionId);
        const next = exists
          ? prev.filter(id => id !== questionId)
          : [questionId, ...prev];
        AsyncStorage.setItem(
          userDataKey(user.email, 'bookmarks'),
          JSON.stringify(next),
        ).catch(() => {});
        return next;
      });
      mongoSync
        .toggleBookmark(user.email, questionId)
        .then(r => setSyncStatus(r.ok ? 'synced' : 'offline'))
        .catch(() => {});
    },
    [user],
  );

  const saveTestResult = useCallback(
    result => {
      if (!user) return;
      setHistory(prev => {
        const next = [result, ...prev].slice(0, 100);
        AsyncStorage.setItem(
          userDataKey(user.email, 'history'),
          JSON.stringify(next),
        ).catch(() => {});
        return next;
      });
      mongoSync
        .saveTestResult(user.email, result)
        .then(r => setSyncStatus(r.ok ? 'synced' : 'offline'))
        .catch(() => {});
    },
    [user],
  );

  const updatePrefs = useCallback(patch => {
    setPrefs(prev => {
      const next = { ...prev, ...patch };
      AsyncStorage.setItem(PREFS_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const resetProgress = useCallback(async () => {
    if (!user) return;
    setProgress({});
    setBookmarks([]);
    setHistory([]);
    await Promise.all([
      AsyncStorage.removeItem(userDataKey(user.email, 'progress')),
      AsyncStorage.removeItem(userDataKey(user.email, 'bookmarks')),
      AsyncStorage.removeItem(userDataKey(user.email, 'history')),
    ]);
    const res = await mongoSync.resetUserData(user.email);
    setSyncStatus(res.ok ? 'synced' : 'offline');
  }, [user]);

  const getUnitStats = useCallback(
    unitCode => {
      let attempted = 0;
      let correct = 0;
      let wrong = 0;
      for (const [qid, p] of Object.entries(progress)) {
        const q = QUESTIONS_BY_ID[qid];
        if (!q || q.unit !== unitCode) continue;
        attempted++;
        if (p.isCorrect === true) correct++;
        else if (p.isCorrect === false) wrong++;
      }
      return { attempted, correct, wrong };
    },
    [progress],
  );

  const theme = useMemo(
    () => (prefs.darkMode ? darkTheme : lightTheme),
    [prefs.darkMode],
  );

  const value = useMemo(
    () => ({
      ready,
      user,
      progress,
      bookmarks,
      history,
      prefs,
      syncStatus,
      theme,
      login,
      registerUser,
      updateProfile,
      logout,
      recordAnswer,
      toggleBookmark,
      saveTestResult,
      updatePrefs,
      resetProgress,
      getUnitStats,
    }),
    [
      ready,
      user,
      progress,
      bookmarks,
      history,
      prefs,
      syncStatus,
      theme,
      login,
      registerUser,
      updateProfile,
      logout,
      recordAnswer,
      toggleBookmark,
      saveTestResult,
      updatePrefs,
      resetProgress,
      getUnitStats,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
