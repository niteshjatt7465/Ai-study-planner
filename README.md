# AI Study Planner + Gabbru Agent (MERN + Docker)

Production-ready AI Study Planner with a real LLM-powered chat agent (`Gabbru`), authentication, memory system, and Dockerized full-stack deployment.

## Core Stack

- **Frontend:** React (Vite), Tailwind CSS, Framer Motion, React Router, Context API, Axios, Toast
- **Backend:** Node.js, Express, MongoDB, JWT, bcrypt, express-validator, rate-limit
- **AI:** OpenAI-compatible Chat Completions API (`AI_BASE_URL`, `AI_MODEL`, `AI_API_KEY`)
- **Infra:** Docker, Docker Compose, Nginx reverse proxy

## SaaS Features

- Secure auth: register/login, JWT, protected routes
- AI-generated study plans from real LLM
- Gabbru AI agent:
  - Hinglish style
  - Context-aware responses
  - short-term + long-term memory
  - dynamic, non-hardcoded chat
- Chat history persistence in MongoDB
- Long-term user memory persistence in MongoDB
- WhatsApp-style chat UI with typing indicator
- Glassmorphism, gradients, dark mode, responsive layout
- Validation + loading states + robust error handling
- Rate limiting for auth and AI routes
- Failsafe: `Bhai thoda issue aa gaya 😅, dubara try kar`

## Database Collections

- `users`
- `studyplans`
- `usermemories`
- `chathistories`

## Project Structure

```text
ai study planner/
  backend/
    src/
      config/
      controllers/
        authController.js
        plannerController.js
        aiController.js
      middleware/
      models/
        User.js
        StudyPlan.js
        UserMemory.js
        ChatHistory.js
      routes/
        authRoutes.js
        plannerRoutes.js
        aiRoutes.js
      services/
        aiService.js
      app.js
      server.js
    .env
    .env.example
    Dockerfile
  frontend/
    src/
      api/
      components/
      context/
      pages/
        RegisterPage.jsx
        LoginPage.jsx
        DashboardPage.jsx
        PlannerPage.jsx
        ChatPage.jsx
    .env.example
    Dockerfile
    nginx/default.conf
  docker-compose.yml
  README.md
```

## Environment Variables

### Backend (`backend/.env`)

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/ai-study-planner
JWT_SECRET=replace_with_strong_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
AI_API_KEY=your_real_ai_key
AI_MODEL=gpt-4o-mini
AI_BASE_URL=https://api.openai.com/v1
```

### Frontend (`frontend/.env`)

```env
VITE_API_URL=/api
```

## API Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/planner/generate` (protected)
- `GET /api/planner/get` (protected)
- `POST /api/ai/chat` (protected)
- `GET /api/ai/history` (protected)

## Local Run (without Docker)

```bash
# backend
cd backend
npm install
npm run dev
```

```bash
# frontend
cd frontend
npm install
npm run dev
```

Frontend: `http://localhost:5173`  
Backend: `http://localhost:5000`

## Docker Run (recommended)

```bash
docker-compose up --build
```

Services:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`
- MongoDB: `mongodb://localhost:27017`

`docker-compose.yml` includes:
- `backend`, `frontend`, `mongodb` services
- persistent Mongo volume (`mongo_data`)
- custom bridge network for service communication
- env-file + overridden internal Docker `MONGO_URI`

## Deployment Notes

- Use managed MongoDB (Atlas) in production
- Set secure `JWT_SECRET` and private `AI_API_KEY`
- Limit CORS origin to deployed frontend
- Put backend behind HTTPS and monitoring
- Tune rate limits for traffic profile
