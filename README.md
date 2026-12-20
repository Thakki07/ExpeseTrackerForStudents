# StudentSpend AI

**A practical money companion for college students.** StudentSpend helps students record income and expenses, create category-wise monthly budgets, understand their spending, and receive AI-powered saving suggestions based on their own transaction history.

## 1. Problem statement

Many students manage a limited monthly allowance without a clear picture of where it goes. Small daily purchases, travel, food and subscriptions add up, while manual tracking can be inconsistent. StudentSpend brings transactions and budgets into one place and turns the recorded data into clear, actionable insights.

## 2. Features

### Dashboard
- Monthly income, expenses, balance and budget remaining.
- Six-month cash-flow comparison.
- Category-level spending progress.
- Recent transaction activity.

### Transactions
- Create, read, update and delete income and expense records.
- Categories, dates, amounts and optional notes.
- Search by title, note or category.
- Filter by transaction type and category.
- Form validation and confirmation before deletion.

### Budgets
- Set or update monthly limits for Food, Transport, Education, Shopping, Health, Entertainment, Bills and Other.
- See spent amount, remaining amount and percentage used.
- Highlight budgets that have been exceeded.

### AI money coach
- Analyses actual transaction and budget data from the selected month.
- Answers questions such as “Where is most of my money going?” and “Give me a 7-day savings plan”.
- Uses Google Gemini through a server-side API call when a Gemini key is configured.
- Includes a local demo-insights mode when no API key is configured or Gemini is temporarily unavailable.
- The AI provider receives transaction titles, categories, dates and amounts for the purpose of generating the response. The request uses the Gemini Interactions API with `store: false`. Do not enter bank account numbers or sensitive credentials in the AI prompt. See the [Gemini API documentation](https://aistudio.google.com/docs).

### Technical implementation
- React functional components and JSX.
- React Hooks (`useState`, `useEffect`, `useMemo`, `useCallback`).
- React Context API (`createContext`, Provider and `useContext`) for shared application state.
- Tailwind CSS, responsive Flexbox and Grid layouts.
- REST API using Express and Fetch API.
- Persistent JSON data store written by the backend.
- Loading, error and success feedback.
- Environment variables for server configuration and the Gemini API key.

## 3. Technology stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, React Router |
| Styling | Tailwind CSS 3 |
| Icons | Lucide React |
| Backend | Node.js, Express |
| Data storage | JSON file (`server/data/db.json`) |
| AI | Google Gemini Interactions API |

## 4. Requirements

- Node.js 18.18+ (Node.js 20 LTS or later is recommended).
- npm.
- A modern browser.
- Optional: a Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey) to enable live AI responses. The application works in demo-insights mode without a key.

## 5. Run locally

Open a terminal in the `studentspend-ai` project folder.

### Step 1 — Install dependencies

```bash
npm install
npm install --prefix server
npm install --prefix client
```

### Step 2 — Configure the backend environment

Copy `server/.env.example` to `server/.env`.

Windows PowerShell:

```powershell
Copy-Item server/.env.example server/.env
```

Windows Command Prompt:

```cmd
copy server\.env.example server\.env
```

macOS / Linux:

```bash
cp server/.env.example server/.env
```

Open `server/.env` and add your Gemini key:

```env
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
GEMINI_MODEL=gemini-4-hydrogen
```

Keep the key in `server/.env`. Never put it in a React file, `client/.env`, screenshots, or GitHub.

To use demo-insights mode, leave `GEMINI_API_KEY` empty.

### Step 3 — Start the frontend and backend

From the project root:

```bash
npm run dev
```

Open:

- Frontend: http://localhost:5173
- Backend health check: http://localhost:5000/api/health

The Vite development server forwards `/api` requests to Express on port 5000.

### Alternative — Start them separately

Terminal 1:

```bash
npm run dev --prefix server
```

Terminal 2:

```bash
npm run dev --prefix client
```

## 6. Build for production

```bash
npm run build
npm start
```

The Express server serves the compiled frontend from `client/dist` and the REST API from `/api`.

## 7. API reference

Base URL in local development: `http://localhost:5000/api`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Check API status |
| GET | `/summary?month=YYYY-MM` | Monthly totals, category spend and six-month trend |
| GET | `/transactions` | List transactions; supports `month`, `type`, `category`, `search` query parameters |
| POST | `/transactions` | Create a transaction |
| PUT | `/transactions/:id` | Update a transaction |
| DELETE | `/transactions/:id` | Delete a transaction |
| GET | `/budgets?month=YYYY-MM` | List monthly category budgets and spent totals |
| PUT | `/budgets` | Create or update a category budget |
| DELETE | `/budgets/:category?month=YYYY-MM` | Remove a category budget |
| POST | `/ai/coach` | Generate an AI or demo money insight |
| POST | `/demo/reset` | Restore sample transactions and budgets |

### Example transaction payload

```json
{
  "title": "Lunch",
  "type": "expense",
  "amount": 120,
  "category": "Food",
  "date": "2026-12-20",
  "note": "Lunch after class"
}
```

### Example budget payload

```json
{
  "category": "Food",
  "limit": 2500,
  "month": "2026-12"
}
```

## 8. Data storage and demo mode

On the first backend start, the server creates `server/data/db.json` and seeds sample student transactions and budgets for the current and previous month. The file persists changes between restarts. Use **POST `/api/demo/reset`** to restore the original sample data.

This JSON storage is suitable for a coursework demo and a single-user local application. For a multi-user production deployment, replace it with a database such as PostgreSQL or MongoDB and add authentication, authorization and per-user data isolation.

## 9. Deploying

The project can be deployed as a single Node web service that builds the React app and lets Express serve it.

Suggested build command:

```bash
npm install && npm install --prefix server && npm install --prefix client && npm run build
```

Suggested start command:

```bash
npm start
```

Set `GEMINI_API_KEY` and optionally `GEMINI_MODEL` in the hosting provider's server-side environment settings. Do not commit `.env`. Since the demo database is a local JSON file, use a hosting plan with a persistent disk. Mount it (for example) at `/var/data` and set `DATA_DIR=/var/data` so the database survives service restarts and redeploys. For a separately hosted frontend, set `CLIENT_ORIGIN` to its exact origin and set `VITE_API_BASE_URL` at frontend build time to `https://your-api-host.example/api` (replace this placeholder with your actual API URL). The simplest coursework deployment is a single Node service serving both the built frontend and API.

## 10. Suggested screenshots for submission

Capture these screens after starting the project:

1. Dashboard — overview cards, cash-flow chart and recent transactions.
2. Transactions — transaction list with search and filters.
3. Add transaction — the controlled form modal.
4. Budgets — category limits and usage progress.
5. AI money coach — a generated spending analysis and savings plan.

Suggested filenames: `dashboard.png`, `transactions.png`, `add-transaction.png`, `budgets.png`, `ai-coach.png`.

## 11. GitHub checklist

Before pushing:

- Make sure `server/.env` is not committed. It is already ignored by `.gitignore`.
- Never paste an API key into frontend source code or README examples.
- Verify `.env.example` contains placeholders only.
- Run `npm run build` and fix any build errors.
- Include your GitHub repository URL and deployed application URL in your submission.

## 12. Future improvements

- User authentication and separate student accounts.
- CSV export and monthly PDF reports.
- Recurring transactions and allowance reminders.
- Multi-currency support.
- PostgreSQL or MongoDB persistence for a multi-user production version.
