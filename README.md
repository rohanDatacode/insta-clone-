# insta-clone-

# Instagram Clone (React + Vite + Supabase)

This is a frontend-only Instagram-like application built using **React, TypeScript, Vite, Tailwind CSS**, and **Supabase** for authentication and database.

---

## 🚀 Tech Stack

- React + TypeScript
- Vite
- Tailwind CSS
- Supabase (Auth + Database)
- Context API (AuthContext)

---

## 📁 Project Structure

project/
├── src/
│ ├── components/
│ │ ├── Auth/
│ │ │ ├── Login.tsx
│ │ │ └── Signup.tsx
│ │ ├── Feed/
│ │ │ └── HomeFeed.tsx
│ │ ├── Layout/
│ │ ├── Post/
│ │ └── Profile/
│ │
│ ├── contexts/
│ │ └── AuthContext.tsx
│ │
│ ├── lib/
│ │ └── supabase.ts
│ │
│ ├── App.tsx
│ ├── main.tsx
│ ├── index.css
│ └── vite-env.d.ts
│
├── supabase/
├── .env
├── package.json
├── tailwind.config.js
├── postcss.config.js
├── tsconfig.json
├── vite.config.ts
└── index.html

yaml
Copy code

---

## 🧑‍💻 Prerequisites

Make sure the following are installed:

- **Node.js (v18+)**
- **npm**
- **Supabase account** (free)

---

## 🔧 Installation

### 1️⃣ Clone or Extract Project
```bash
cd project
2️⃣ Install Dependencies
bash
Copy code
npm install
🔐 Supabase Setup (Required)
Step 1: Create Supabase Project
Go to https://supabase.com

Create a new project

Wait until the project is fully initialized

Step 2: Get API Keys
Supabase Dashboard → Settings → API

Copy:

Project URL

anon public API key

Step 3: Configure Environment Variables
Create or update .env file in project root:

env
Copy code
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_public_key
⚠️ Important:

VITE_ prefix is mandatory

Restart dev server after updating .env

🗄️ Supabase Client Configuration
Ensure this file exists:

src/lib/supabase.ts

ts
Copy code
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL!;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY!;

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey
);
▶️ Run the Project
bash
Copy code
npm run dev
Open in browser:

arduino
Copy code
http://localhost:5173
🔑 Authentication
Signup & Login handled via Supabase Auth

Auth state managed using AuthContext

No custom backend required

🧪 Testing
Run the app

Signup with a new email

Check Supabase → Authentication → Users

User should appear in dashboard

❌ Common Issues & Fixes
Supabase API keys not loading
Project might be paused

Resume project and wait 2–5 minutes

Blank Screen
Check browser console

Verify .env variables

Restart dev server

process is not defined
Use:

ts
Copy code
import.meta.env
(Not process.env)

❓ FAQ
Do I need MongoDB?
❌ No. This project uses Supabase only.

Is there a backend server?
❌ No. Supabase replaces backend.

📦 Build for Production
bash
Copy code
npm run build
🙌 Notes
This project was generated using Bolt AI Builder

Suitable for learning full-stack concepts with Supabase

🧑‍🎓 Author
Rohan Verma
B.Tech Computer Science
Instagram Clone Project

yaml
Copy code

---

## ✅ Next (Optional Improvements)

If you want, I can:
- Add DB schema SQL
- Protect routes (private routes)
- Add image upload (Supabase Storage)
- Deploy to Vercel

Just tell me 👍
