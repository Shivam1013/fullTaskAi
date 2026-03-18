# ✦ TaskAI — Backend API
### Node.js + Express + MongoDB + Socket.io + Claude AI

---

## 🚀 Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
# Edit .env and set your MONGODB_URI, JWT_SECRET, ANTHROPIC_API_KEY
```

### 3. Start MongoDB
Make sure MongoDB is running locally. Open **MongoDB Compass** and connect to:
```
mongodb://localhost:27017
```

### 4. Seed sample data
```bash
npm run db:seed
```
This creates 5 team members, 1 project, 15 tasks, 2 channels, and sample messages.

### 5. Start the server
```bash
npm run dev      # Development (auto-reload with nodemon)
npm start        # Production
```

---

## 🍃 MongoDB Compass

After running `npm run db:seed`, open MongoDB Compass and connect to:
```
mongodb://localhost:27017/taskai
```

You'll see these collections:
| Collection    | Description                          |
|---------------|--------------------------------------|
| users         | Team members + auth credentials      |
| projects      | Projects with members array          |
| tasks         | Tasks with embedded subtasks/comments|
| channels      | Chat channels                        |
| messages      | Chat messages                        |
| documents     | Uploaded file metadata               |
| notifications | In-app notifications                 |

---

## 🔑 Default Login
```
Email:    aryan@taskai.com
Password: password123
```

---

## 📡 API Endpoints

| Method | Path                          | Description              |
|--------|-------------------------------|--------------------------|
| POST   | /api/auth/register            | Create account           |
| POST   | /api/auth/login               | Get JWT token            |
| GET    | /api/auth/me                  | Current user profile     |
| GET    | /api/tasks                    | List tasks (filterable)  |
| POST   | /api/tasks                    | Create task              |
| PUT    | /api/tasks/:id                | Update task              |
| DELETE | /api/tasks/:id                | Delete task              |
| PUT    | /api/tasks/:id/move           | Move to kanban column    |
| POST   | /api/tasks/:id/subtasks       | Add subtask              |
| PUT    | /api/tasks/:id/subtasks/:sid  | Toggle subtask done      |
| POST   | /api/tasks/:id/comments       | Add comment              |
| GET    | /api/projects                 | List projects            |
| POST   | /api/projects                 | Create project           |
| GET    | /api/team                     | List team members        |
| GET    | /api/messages?channel_id=     | Get chat messages        |
| GET    | /api/messages/channels        | List channels            |
| GET    | /api/analytics/overview       | Dashboard stats          |
| POST   | /api/ai/create-task           | NL → structured task     |
| POST   | /api/ai/insights              | Project health analysis  |
| POST   | /api/ai/chat                  | AI conversation          |
| POST   | /api/ai/subtasks              | Generate subtasks        |
| POST   | /api/ai/distribute            | Auto-assign tasks        |
| POST   | /api/ai/analyse-document      | Document AI analysis     |
| GET    | /api/health                   | Server health check      |
