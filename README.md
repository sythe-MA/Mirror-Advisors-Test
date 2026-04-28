# MA Language Proficiency Assessment

A full-stack language proficiency exam platform built with **React + Vite**, **Convex** (database + file storage), deployed on **Vercel**.

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Database | Convex (real-time, serverless) |
| File Storage | Convex Storage (voice recordings) |
| Deployment | Vercel (frontend) + Convex (auto-hosted) |
| Version Control | GitHub |

---

## 🚀 Setup & Deployment (Step by Step)

### 1. Clone & Install

```bash
git clone https://github.com/YOUR_USERNAME/ma-exam.git
cd ma-exam
npm install
```

### 2. Set Up Convex

```bash
npx convex dev
```

- This will prompt you to log in to Convex (free account at convex.dev)
- It creates a project and generates `convex/_generated/`
- Copy the **Convex URL** it gives you (looks like `https://xxxxx.convex.cloud`)

### 3. Configure Environment Variables

Create a `.env.local` file in the project root:

```
VITE_CONVEX_URL=https://YOUR_CONVEX_DEPLOYMENT.convex.cloud
```

### 4. Run Locally

In one terminal:
```bash
npx convex dev
```

In another terminal:
```bash
npm run dev
```

Open `http://localhost:5173`

### 5. Deploy to Vercel

#### a. Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/ma-exam.git
git push -u origin main
```

#### b. Connect to Vercel
1. Go to [vercel.com](https://vercel.com) → New Project
2. Import your GitHub repo
3. Add Environment Variable:
   - **Key:** `VITE_CONVEX_URL`
   - **Value:** your Convex URL
4. Click **Deploy**

#### c. Connect Convex to Production
```bash
npx convex deploy
```

---

## 🔑 Default Admin Credentials

| Role | Username | Password |
|------|----------|----------|
| Master Admin | `MAAdmin1` | `MA20262027` |

> ⚠️ Change these immediately after first login via **Admin Panel → Credentials**.

---

## 📋 Features

- **2 Exam Types:** General Project Manager & Developer
- **Voice Recordings:** 2 per exam, stored in Convex Storage
- **Tab Monitoring:** Tracks exits, time away, risk level
- **Resume Exam:** Candidates can return after accidental navigation
- **Admin Dashboard:**
  - View all submissions
  - Grade voice recordings (clarity + content → 20% of score)
  - Manage exam codes
  - Edit questions (both exam types)
  - Master: manage sub-admin accounts, change credentials
- **PDF Results:** Browser print-to-PDF

---

## 📁 Project Structure

```
ma-exam/
├── convex/               # Backend (Convex)
│   ├── schema.js         # Database schema
│   ├── auth.js           # Admin login/credentials
│   ├── examCodes.js      # Exam code management
│   ├── submissions.js    # Exam submissions & grading
│   ├── inProgress.js     # Resume exam state
│   ├── voices.js         # Voice file storage
│   └── questionSets.js   # Custom question sets
├── src/
│   ├── lib/
│   │   └── examData.js   # Default PM & Dev question sets
│   ├── components/
│   │   ├── Header.jsx
│   │   ├── ResumeModal.jsx
│   │   └── admin/
│   │       ├── SubmissionsTab.jsx
│   │       ├── CodesTab.jsx
│   │       ├── QuestionsTab.jsx
│   │       └── CredentialsTab.jsx
│   ├── pages/
│   │   ├── LandingPage.jsx
│   │   ├── ExamPage.jsx
│   │   ├── ResultsPage.jsx
│   │   └── AdminPage.jsx
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── public/
│   └── logo.png
├── index.html
├── vite.config.js
├── vercel.json
└── package.json
```
