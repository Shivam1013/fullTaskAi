# ✦ TaskAI — AI-Powered Task Management System
### Final Year Project | React + Vite + Claude AI

---

## 🚀 Quick Start (Run in 3 steps)

```bash
# 1. Install dependencies
npm install

# 2. Set up your API key
cp .env.example .env
# Open .env and add your Anthropic API key

# 3. Start the development server
npm run dev
# Opens at http://localhost:3000
```

---

## 📁 Project Structure

```
taskai/
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppLayout.jsx       ← Main shell (sidebar + topbar)
│   │   │   ├── Sidebar.jsx         ← Left navigation
│   │   │   └── Topbar.jsx          ← Top bar with search
│   │   ├── board/
│   │   │   ├── TaskCard.jsx        ← Draggable task card
│   │   │   ├── TaskDetailPanel.jsx ← Task detail side panel
│   │   │   └── AddTaskModal.jsx    ← Create task modal
│   │   └── ai/
│   │       └── AIPanel.jsx         ← AI chat assistant panel
│   │
│   ├── pages/
│   │   ├── LoginPage.jsx           ← Sign in screen
│   │   ├── DashboardPage.jsx       ← Overview + stats
│   │   ├── BoardPage.jsx           ← Kanban board (main view)
│   │   ├── TeamPage.jsx            ← Team management + AI distributor
│   │   ├── ChatPage.jsx            ← Team messaging + DMs
│   │   ├── DocumentsPage.jsx       ← File upload + AI analysis
│   │   ├── AnalyticsPage.jsx       ← Charts and metrics
│   │   └── AIInboxPage.jsx         ← Proactive AI notifications
│   │
│   ├── context/
│   │   └── AppContext.jsx          ← Global state (all data lives here)
│   │
│   ├── utils/
│   │   └── aiService.js            ← All Claude AI API calls
│   │
│   ├── styles/
│   │   └── globals.css             ← Design tokens + global styles
│   │
│   ├── App.jsx                     ← Root router
│   └── main.jsx                    ← React entry point
│
├── .env.example                    ← Copy to .env and add your key
├── .gitignore
├── package.json
├── vite.config.js
└── index.html
```

---

## ✨ AI Features (All powered by Claude)

| Feature | Description | File |
|---------|-------------|------|
| **Natural Language Task Creation** | Type "build login page by Friday" → AI creates structured task | `BoardPage.jsx` |
| **Smart Prioritisation** | AI analyses tasks and ranks them by urgency + impact | `aiService.js` |
| **Risk Detection** | Detects overdue tasks, blockers, and deadline conflicts | `AIInboxPage.jsx` |
| **AI Chat Assistant** | Multi-turn conversation about your project | `AIPanel.jsx` |
| **Auto Subtask Generation** | Click one button → AI generates 4–6 subtasks | `TaskDetailPanel.jsx` |
| **AI Task Distributor** | Automatically assigns unassigned tasks to best-fit team member | `TeamPage.jsx` |
| **Document Analysis** | Upload PDF/DOCX → AI summarises and creates tasks | `DocumentsPage.jsx` |
| **Proactive Insights** | AI inbox with suggested actions and weekly summaries | `AIInboxPage.jsx` |

---

## 🛠 Tech Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| Framework | React 18 | Component-based, fast, industry standard |
| Build Tool | Vite | Fastest dev server available |
| Routing | React Router v6 | Clean URL-based navigation |
| State | React Context + useReducer | No extra library needed for this scale |
| AI | Anthropic Claude API | Best reasoning + instruction following |
| Charts | Recharts | Responsive, composable chart library |
| File Upload | react-dropzone | Drag-and-drop with MIME type validation |
| Notifications | react-hot-toast | Lightweight toast messages |
| Styling | CSS Modules | Scoped styles, zero runtime cost |
| Fonts | Syne + DM Sans | Google Fonts — unique and readable |

---

## 🔑 Getting Your Anthropic API Key

1. Go to **https://console.anthropic.com**
2. Sign up / log in
3. Click **API Keys** → **Create Key**
4. Copy the key (starts with `sk-ant-`)
5. Paste it in your `.env` file:
   ```
   VITE_ANTHROPIC_API_KEY=sk-ant-your-key-here
   ```

> **Note:** Without the API key, the app still works with realistic mock responses.
> All UI features are fully functional in demo mode.

---

## 📱 Pages & Features

### Dashboard (`/dashboard`)
- Project stats (total tasks, completion rate, overdue count)
- Recent tasks list
- Team overview with workload
- Quick action buttons

### Board (`/board`) ← Main page
- **Kanban board** with 5 columns: Backlog → To Do → In Progress → Review → Done
- **Drag & drop** tasks between columns
- **AI Natural Language Bar** — describe a task, AI creates it
- Click any task → **detail panel** opens with:
  - Edit title, description, priority, status, due date
  - Assignee selector
  - Subtasks with **AI generation** button
  - Progress bar (auto-calculated from subtasks)
  - Comments thread
- Filter by priority (High / Medium / Low)

### Team (`/team`)
- Member cards with online status, workload bar, task count
- **✦ AI Distribute Tasks** — auto-assigns all unassigned tasks
- Add new team member modal

### Chat (`/chat`)
- **#general** channel for team messages
- **✦ ai-updates** channel for AI-generated insights
- **Direct Messages** with each team member
- Real-time message display with avatars and timestamps

### Documents (`/documents`)
- **Drag-and-drop file upload** (PDF, DOCX, images)
- **✦ Analyse with AI** — generates summary, key points, and suggested tasks
- Document library with metadata

### Analytics (`/analytics`)
- Tasks by status (bar chart)
- Priority distribution (pie chart)
- Team workload (bar chart)
- Weekly progress trend (line chart)

### AI Inbox (`/ai-inbox`)
- Proactive notifications from the AI
- Risk alerts, suggestions, reminders
- **Run Full Analysis** — live Claude analysis of your project

---

## 🎓 Final Year Project Standout Features

These features differentiate TaskAI from existing tools and make it academically interesting:

1. **AI-First Design** — AI is built into every workflow, not added as an afterthought
2. **Natural Language Interface** — no forms needed; just describe what you want
3. **Proactive Intelligence** — AI alerts you before problems become crises
4. **Multi-modal AI** — text chat, document analysis, and structured data generation
5. **Real-time Collaboration** — team chat, DMs, shared task board
6. **Intelligent Resource Allocation** — AI considers skill, role, and workload when assigning tasks

---

## 🚀 Deployment (Free)

```bash
# Build for production
npm run build

# Deploy to Vercel (recommended)
npx vercel --prod

# Or deploy to Netlify
npx netlify deploy --prod --dir=dist
```

---

## 📝 Future Enhancements (for project report)

- [ ] Backend REST API (Node.js + Express + PostgreSQL)
- [ ] Real user authentication (JWT + refresh tokens)
- [ ] WebSocket real-time collaboration (Socket.io)
- [ ] Email notifications for overdue tasks
- [ ] Mobile app (React Native)
- [ ] Calendar integration (Google Calendar API)
- [ ] GitHub integration (link commits to tasks)
- [ ] AI voice commands (Web Speech API)
- [ ] Offline support (Progressive Web App)

---

## 👨‍💻 Author

**Aryan Kumar** | Final Year Project 2024–25
Built with React + Vite + Anthropic Claude API
