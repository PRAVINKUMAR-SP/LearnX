# LEARNX — TNPSC Exam Prep App

React Native CLI mobile application (`LEARNX`) with **1,000 official TNPSC Group I Prelims Tamil questions (2019, 2021, 2022, 2024, 2026)** bundled offline, topic-wise across all 10 TNPSC syllabus units with repeated/important question tagging.

## Repository Structure

```text
.
├── TNPSCPrepApp/                                   # React Native CLI 0.89.1 app (JSX/JS)
│   ├── src/
│   │   ├── assets/learnx-logo.png                  # App logo asset
│   │   ├── components/                             # OptionButton, UnitIcon, LearnXLogo, Illustrations, etc.
│   │   ├── context/AppContext.jsx                  # User-scoped offline storage + background MongoDB sync
│   │   ├── data/questions.json                     # 1,000 Tamil PYQs (topic-wise + repeat tags)
│   │   ├── navigation/RootNavigator.jsx            # Splash -> Register (once) -> 4-tab Home/Learn/Practice/Progress
│   │   ├── screens/                                # Splash, Login/Register, Dashboard, Prepare, TestSetup, Quiz, Result, Profile, TopicQuestions
│   │   ├── services/mongoSync.js                   # Optional REST API sync client
│   │   └── theme/colors.js                         # Warm cream + terracotta light/dark themes
│   └── android/                                    # Android project with LEARNX launcher icons & splash screen
├── server/                                         # Optional Node.js + Express + MongoDB Atlas API bridge
│   ├── server.js                                   # User register, progress, results, bookmarks & leaderboard endpoints
│   ├── package.json
│   └── .env.example                                # Template (never commit real .env)
├── TNPSC_Group1_2019_2026_TopicWise_QA.json        # Master 1,000 Tamil Q&A JSON
├── TNPSC_2022_CCS1P22_Topic_Wise_Analysis.md       # Detailed 2022 paper analysis
└── TNPSC_Important_Repeated_Questions_2019_2026.md # Cross-year repeat & high-yield study guide
```

## Key Features
- **First-time flow:** Native + JS Splash → Register once (`Full Name`, `@gmail.com`, 10-digit `Phone`) → Home (subsequent launches open directly to Home).
- **4-tab UI:** `Home` (Accuracy, Marks, Tests, Attended/Correct/Incorrect, 20-Q Daily Test, 10 colored syllabus unit cards with custom SVG icons), `Learn` (topic-wise browse, search, filters), `Practice` (custom instant/timed tests + exam summary), `Progress` (readiness ring, shortcuts, live **Leaderboard** sorted by Top Marks / Accuracy / Correct Qs, Dark Mode).
- **100% offline-first:** Works immediately with zero backend; all data is stored per user in `AsyncStorage`.

## Run the Mobile App

```powershell
cd TNPSCPrepApp
npm install
npx react-native run-android
```

## Run / Deploy the Optional MongoDB API

```powershell
cd server
Copy-Item .env.example .env   # add your MongoDB Atlas MONGO_URI
npm install
npm start
```

Update `API_BASE_URL` in `TNPSCPrepApp/src/services/mongoSync.js` to your deployed API URL (e.g. Render/Railway) to enable cross-device sync and the multi-user Leaderboard.
