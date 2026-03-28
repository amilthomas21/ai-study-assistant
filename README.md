# 🧠 AI Study Assistant

An AI-powered study app that generates personalized quizzes on any topic using LLM technology.

**Live Demo:** [ai-study-assistant.vercel.app](https://ai-study-assistant-lime.vercel.app)

---

## ✨ Features

- 🔐 **Passwordless Auth** — Magic link login via Supabase
- 🤖 **AI Quiz Generation** — Enter any topic, get 5 questions instantly
- 📊 **Progress Dashboard** — Track scores, streaks, and history
- 🎯 **Difficulty Levels** — Beginner, Intermediate, Advanced
- 💾 **Score Saving** — All results saved to PostgreSQL database
- 📱 **Responsive Design** — Works on mobile and desktop

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16, TypeScript, Tailwind CSS |
| Backend | Next.js API Routes (Serverless) |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Magic Link |
| AI | OpenRouter API (Llama, Gemma models) |
| Hosting | Vercel |

---

## 🚀 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/amilthomas21/ai-study-assistant.git
cd ai-study-assistant
npm install
```

### 2. Set up environment variables
Create a `.env.local` file:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
OPENROUTER_API_KEY=your_openrouter_api_key
```

### 3. Set up Supabase database
Run this SQL in your Supabase SQL Editor:
```sql
create table profiles (
  id uuid references auth.users on delete cascade,
  email text,
  full_name text,
  created_at timestamp default now(),
  primary key (id)
);

create table quiz_sessions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade,
  topic text not null,
  score integer default 0,
  total_questions integer default 5,
  created_at timestamp default now()
);

alter table profiles enable row level security;
alter table quiz_sessions enable row level security;
```

### 4. Run the development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📸 Screenshots

### Login Page
![Login](public/screenshots/login.png)

### Dashboard
![Dashboard](public/screenshots/dashboard.png)

### AI Quiz
![Quiz](public/screenshots/quiz.png)

---

## 🏗️ Project Structure
```
src/
├── app/
│   ├── api/
│   │   └── generate-quiz/    # AI quiz generation endpoint
│   ├── dashboard/            # User dashboard
│   ├── quiz/                 # Quiz interface
│   └── page.tsx              # Login page
└── lib/
    └── supabase.ts           # Supabase client
```

---

## 👨‍💻 Author

**Amil Thomas**
- GitHub: [@amilthomas21](https://github.com/amilthomas21)
- LinkedIn: [linkedin.com/in/your-profile](https://linkedin.com/in/your-profile)

---

## 📄 License

MIT License — feel free to use this project for learning!
