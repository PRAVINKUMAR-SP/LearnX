require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

// ---------------- Mongoose Models ----------------
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    targetExam: { type: String, default: 'TNPSC Group I' },
    joinedAt: { type: Date, default: Date.now },
    bookmarks: { type: [String], default: [] },
    // Map of questionId -> { selectedOption, isCorrect, answeredAt }
    progress: { type: Map, of: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true },
);

const testResultSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    userEmail: { type: String, required: true, index: true, lowercase: true },
    title: String,
    date: String,
    mode: String,
    durationSec: Number,
    totalQuestions: Number,
    answeredCount: Number,
    correctCount: Number,
    wrongCount: Number,
    skippedCount: Number,
    pendingCount: Number,
    accuracy: Number,
    questionIds: [String],
    answers: { type: mongoose.Schema.Types.Mixed, default: {} },
    unitBreakdown: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true },
);

const User = mongoose.model('User', userSchema);
const TestResult = mongoose.model('TestResult', testResultSchema);

// ---------------- Routes ----------------
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    mongoState: mongoose.connection.readyState,
  });
});

// Register or fetch existing user by email
app.post('/api/users/register', async (req, res) => {
  try {
    const { name, email, phone, targetExam } = req.body || {};
    if (!name || !email || !phone) {
      return res.status(400).json({ error: 'name, email, and phone are required' });
    }
    const cleanEmail = String(email).trim().toLowerCase();
    const user = await User.findOneAndUpdate(
      { email: cleanEmail },
      {
        $set: {
          name: String(name).trim(),
          phone: String(phone).trim(),
          targetExam: targetExam || 'TNPSC Group I',
        },
        $setOnInsert: { email: cleanEmail, joinedAt: new Date() },
      },
      { upsert: true, new: true },
    );
    const results = await TestResult.find({ userEmail: cleanEmail })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        targetExam: user.targetExam,
        joinedAt: user.joinedAt,
      },
      bookmarks: user.bookmarks,
      progress: Object.fromEntries(user.progress || new Map()),
      results,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Fetch full user bundle (profile + progress + bookmarks + results)
app.get('/api/users/:email', async (req, res) => {
  try {
    const cleanEmail = req.params.email.toLowerCase();
    const user = await User.findOne({ email: cleanEmail });
    if (!user) return res.status(404).json({ error: 'User not found' });
    const results = await TestResult.find({ userEmail: cleanEmail })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        targetExam: user.targetExam,
        joinedAt: user.joinedAt,
      },
      bookmarks: user.bookmarks,
      progress: Object.fromEntries(user.progress || new Map()),
      results,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update profile fields
app.patch('/api/users/:email', async (req, res) => {
  try {
    const cleanEmail = req.params.email.toLowerCase();
    const allowed = {};
    for (const k of ['name', 'phone', 'targetExam']) {
      if (req.body?.[k] !== undefined) allowed[k] = req.body[k];
    }
    const user = await User.findOneAndUpdate(
      { email: cleanEmail },
      { $set: allowed },
      { new: true },
    );
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Record single question attempt under user
app.post('/api/users/:email/progress', async (req, res) => {
  try {
    const cleanEmail = req.params.email.toLowerCase();
    const { questionId, selectedOption, isCorrect } = req.body || {};
    if (!questionId || !selectedOption) {
      return res.status(400).json({ error: 'questionId and selectedOption required' });
    }
    await User.findOneAndUpdate(
      { email: cleanEmail },
      {
        $set: {
          [`progress.${questionId}`]: {
            selectedOption,
            isCorrect,
            answeredAt: new Date().toISOString(),
          },
        },
      },
      { new: true },
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Save a test result under user
app.post('/api/users/:email/results', async (req, res) => {
  try {
    const cleanEmail = req.params.email.toLowerCase();
    const payload = { ...req.body, userEmail: cleanEmail };
    const saved = await TestResult.findOneAndUpdate(
      { id: payload.id },
      { $set: payload },
      { upsert: true, new: true },
    );
    res.json({ ok: true, result: saved });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Toggle bookmark under user
app.post('/api/users/:email/bookmarks', async (req, res) => {
  try {
    const cleanEmail = req.params.email.toLowerCase();
    const { questionId } = req.body || {};
    const user = await User.findOne({ email: cleanEmail });
    if (!user) return res.status(404).json({ error: 'User not found' });
    const exists = user.bookmarks.includes(questionId);
    user.bookmarks = exists
      ? user.bookmarks.filter(id => id !== questionId)
      : [questionId, ...user.bookmarks];
    await user.save();
    res.json({ ok: true, bookmarks: user.bookmarks });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Leaderboard: rank all registered users by marks, accuracy, correct answers, and total tests
app.get('/api/leaderboard', async (_req, res) => {
  try {
    const [users, resultCounts] = await Promise.all([
      User.find({}, { name: 1, email: 1, progress: 1 }).lean(),
      TestResult.aggregate([
        {
          $group: {
            _id: '$userEmail',
            totalTests: { $sum: 1 },
            bestAccuracy: { $max: '$accuracy' },
          },
        },
      ]),
    ]);

    const resMap = Object.fromEntries(resultCounts.map(r => [r._id, r]));

    const board = users.map(u => {
      const entries = Object.values(u.progress || {});
      const attempted = entries.length;
      const correct = entries.filter(p => p && p.isCorrect === true).length;
      const wrong = entries.filter(p => p && p.isCorrect === false).length;
      const graded = correct + wrong;
      const accuracy = graded > 0 ? Math.round((correct / graded) * 100) : 0;
      const marks = Number((correct * 1.5).toFixed(1));
      const rc = resMap[u.email] || { totalTests: 0, bestAccuracy: 0 };
      return {
        name: u.name,
        email: u.email,
        attempted,
        correct,
        wrong,
        accuracy,
        marks,
        totalTests: rc.totalTests,
        bestScore: rc.bestAccuracy || 0,
      };
    });

    board.sort(
      (a, b) =>
        b.marks - a.marks ||
        b.accuracy - a.accuracy ||
        b.correct - a.correct ||
        b.totalTests - a.totalTests,
    );

    res.json({ leaderboard: board.slice(0, 50) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Reset progress & test results for a user
app.delete('/api/users/:email/reset', async (req, res) => {
  try {
    const cleanEmail = req.params.email.toLowerCase();
    await Promise.all([
      User.findOneAndUpdate(
        { email: cleanEmail },
        { $set: { progress: {}, bookmarks: [] } },
      ),
      TestResult.deleteMany({ userEmail: cleanEmail }),
    ]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------------- Start ----------------
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error('ERROR: Set MONGO_URI in server/.env before starting.');
  process.exit(1);
}

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB Atlas!');
    app.listen(PORT, () => console.log(`LEARNX API running on http://localhost:${PORT}`));
  })
  .catch(err => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });
