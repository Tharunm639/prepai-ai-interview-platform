# PrepAI — AI Interview Preparation Platform

![PrepAI Banner](./public/vite.svg)

PrepAI is a modern, production-ready AI Interview Preparation Platform designed to help students and job seekers ace their technical interviews. It provides a comprehensive suite of tools including AI-powered mock interviews, intelligent resume analysis, personalized learning roadmaps, and detailed performance tracking.

## Features

- **🧠 AI-Powered Mock Interviews:** Dynamic generation of interview questions tailored to your target role, experience level, and difficulty.
- **📊 Real-time Evaluation:** Comprehensive feedback on your answers using Gemini 1.5 Flash, including strengths, weaknesses, and ideal answers.
- **📄 Resume Analyzer:** Client-side PDF text extraction and ATS compatibility scoring to optimize your resume.
- **🗺️ Personalized Roadmaps:** AI-generated weekly learning plans to bridge your skill gaps.
- **📈 Performance Dashboard:** Track your progress over time with visual charts and analytics.
- **🌓 Dark Mode:** Built-in dark mode support for a comfortable viewing experience.

## Screenshots
*(Add your screenshots here)*
- Dashboard View
- Mock Interview Session
- Resume Analysis Report
- Learning Roadmap

## Tech Stack

- **Frontend:** React.js (Vite), Tailwind CSS, Framer Motion
- **Routing:** React Router v6
- **Data Visualization:** Recharts
- **PDF Processing:** React Dropzone, PDF.js (pdfjs-dist)
- **Authentication & Database:** Firebase Auth, Firestore
- **AI Integration:** Google Gemini API (gemini-1.5-flash)

## Folder Structure

\`\`\`
src/
├── components/      # Reusable UI components (Navbar, Charts, ProtectedRoute)
├── context/         # React Context providers (Auth, Interview)
├── hooks/           # Custom React hooks (useAuth, useGemini, useInterview)
├── pages/           # Application routes (Dashboard, MockInterview, etc.)
├── services/        # External service integrations (Firebase, Gemini)
├── utils/           # Helper functions and AI prompts
├── App.jsx          # Main application component and routing
└── main.jsx         # Application entry point
\`\`\`

## Setup Instructions

### Prerequisites
- Node.js 18+
- A Firebase project
- A Google Gemini API Key

### 1. Clone & Install
\`\`\`bash
git clone <repository-url>
cd prepai-ai-interview-platform
npm install
\`\`\`

### 2. Firebase Setup
1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Create a new project.
3. Enable **Authentication** (Email/Password).
4. Enable **Firestore Database** (Start in test mode or configure security rules).
5. Go to Project Settings and add a Web App to get your Firebase configuration.

### 3. Gemini API Setup
1. Go to Google AI Studio.
2. Generate an API Key for Gemini.

### 4. Environment Variables
Copy the `.env.example` file to `.env.local`:
\`\`\`bash
cp .env.example .env.local
\`\`\`
Populate it with your Firebase config and Gemini API key:
\`\`\`env
VITE_FIREBASE_API_KEY="your_api_key"
VITE_FIREBASE_AUTH_DOMAIN="your_project_id.firebaseapp.com"
VITE_FIREBASE_PROJECT_ID="your_project_id"
VITE_FIREBASE_STORAGE_BUCKET="your_project_id.appspot.com"
VITE_FIREBASE_MESSAGING_SENDER_ID="your_sender_id"
VITE_FIREBASE_APP_ID="your_app_id"
VITE_GEMINI_API_KEY="your_gemini_api_key"
\`\`\`

### 5. Run Locally
\`\`\`bash
npm run dev
\`\`\`
The application will be available at \`http://localhost:5173\`.

## Deployment Guide (Vercel)

1. Push your code to a GitHub repository.
2. Log in to [Vercel](https://vercel.com/) and click **Add New > Project**.
3. Import your GitHub repository.
4. Vercel will automatically detect Vite. 
5. In the **Environment Variables** section, add all variables from your \`.env.local\` file.
6. Click **Deploy**.

## License
MIT
