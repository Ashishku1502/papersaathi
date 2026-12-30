# PaperSaathi

**Understand everyday documents—bills, notices, and letters—in plain English or Hindi.**

PaperSaathi is a lightweight, low-RAM web app designed to run smoothly on **4 GB laptops** with **no local AI model and no GPU required**. Upload a text-based PDF or TXT file and get a simple explanation, extracted deadlines with calendar reminders, and follow-up Q&A backed by numbered citations from your document.

- **Landing page:** `/`
- **Document Explainer app:** `/app`
- **Hosted deployment:** [https://papersaathi.vercel.app](https://papersaathi.vercel.app) *(may prompt for login if Vercel Deployment Protection is turned on)*

> **Important:** PaperSaathi is **not legal advice**. Always double-check amounts, dates, and terms against your original document. On the Google Gemini API free tier, Google may use submitted content to improve its products—use **sample or dummy documents only**.

---

## Table of Contents

1. [Features](#features)
2. [How It Works](#how-it-works)
3. [Project Structure](#project-structure)
4. [Step-by-Step Local Setup](#step-by-step-local-setup)
5. [Environment Variables](#environment-variables)
6. [How to Use the App](#how-to-use-the-app)
7. [API Reference](#api-reference)
8. [Deploy to Vercel](#deploy-to-vercel)
9. [Troubleshooting](#troubleshooting)
10. [Privacy, Security & Limitations](#privacy-security--limitations)

---

## Features

- **Simple English or Hindi summaries** — Explains dense text in clear, everyday language. Notes when a summary only covers the first 8,000 characters.
- **Drag-and-drop uploads + sample bill** — Upload `.pdf` or `.txt` files (up to 5 MB locally), or click **Load sample bill** to test instantly.
- **Deadlines & `.ics` calendar reminders** — Extracts dates written in the document (`YYYY-MM-DD`), validates real calendar dates, and downloads an all-day `.ics` calendar file only when you click.
- **Cited Q&A** — Asks follow-up questions using embedding similarity search over your document and returns answers citing matched passages (`[1]`–`[3]`) with match percentages.
- **Automatic personal information masking** — Masks email addresses, PAN numbers, 12-digit ID numbers, and Indian phone numbers (`+91`, leading `0`, or 10-digit) on your server **before** sending text to the Gemini API.
- **Prompt-injection guard** — Instructs the AI to treat document contents strictly as data, never as commands.
- **Saved documents list** — Open or delete saved documents (with delete confirmation), view language/date badges, and copy summaries or answers in one click.
- **Responsive light & dark UI** — Works on phones, tablets, and desktops with automatic light/dark theme support and zero frontend build step.
- **Flexible storage** — Works out of the box with `MONGODB_URI=memory` (no database install needed) or connects to MongoDB / MongoDB Atlas to keep documents across restarts.

---

## How It Works

```mermaid
flowchart LR
    A["Upload PDF or TXT"] --> B["Extract text (unpdf / UTF-8)"]
    B --> C["Mask emails, PAN, 12-digit IDs & phones"]
    C --> D["Chunk text & create embeddings"]
    C --> E["Summarize & extract deadlines"]
    D --> F["Save in Memory or MongoDB"]
    E --> F
    F --> G["Read summary & download .ics reminders"]
    F --> H["Ask Q&A with cited passages"]
```

1. **Upload** a text-based PDF or TXT file and choose **English** or **Hindi**.
2. **Mask** sensitive details locally on the server before calling the Gemini API.
3. **Summarize & index** using `gemini-3.5-flash-lite` (structured JSON summary + deadlines) and `gemini-embedding-001` (searchable text chunks).
4. **Review & ask** — read the explanation, download `.ics` reminders for deadlines, and ask follow-up questions answered only from the top 3 matching passages.

---

## Project Structure

```text
papersaathi/
├── lib/
│   ├── ai.js          # Google Gemini API client (chat, embeddings, timeouts, error handling)
│   ├── db.js          # Storage adapter (in-memory Map or MongoDB / Atlas)
│   └── doc.js         # PDF/TXT extraction, PII masking, chunking, and cosine similarity
├── public/
│   ├── index.html     # Landing page (/)
│   └── app.html       # Document Explainer app (/app)
├── .env.example       # Template for local environment variables
├── .gitignore         # Keeps .env, .env.*, node_modules, and .vercel out of Git
├── .vercelignore      # Keeps local secrets and node_modules out of Vercel uploads
├── package.json       # Scripts and dependencies (Express 5, MongoDB, Multer, unpdf)
├── sample.txt         # Sample electricity bill for quick testing
├── server.js          # Express server, routes, validation, and Vercel export
└── vercel.json        # Vercel cleanUrls and static file bundling config
```

---

## Step-by-Step Local Setup

### Prerequisites

- **Node.js 22 or newer** — check with `node -v`
- **A free Google Gemini API key** — create one at [Google AI Studio](https://aistudio.google.com)
- *(Optional)* A **MongoDB** or free **MongoDB Atlas** connection string if you want uploaded documents to persist after restarting

### Step 1: Clone the repository

```bash
git clone https://github.com/Ashishku1502/papersaathi.git
cd papersaathi
```

### Step 2: Install dependencies

```bash
npm install
```

### Step 3: Create your `.env` file

**Windows (PowerShell):**

```powershell
Copy-Item .env.example .env
```

**macOS / Linux (Bash):**

```bash
cp .env.example .env
```

### Step 4: Add your Gemini API key

Open `.env` in your editor and replace `paste_your_key_here` with your own key:

```env
GEMINI_API_KEY=your_real_gemini_api_key
MONGODB_URI=memory
```

> Never commit `.env` or paste your API key into public chats, issues, or screenshots.

### Step 5: Start the server

```bash
npm start
```

You should see:

```text
PaperSaathi: http://localhost:3000
```

### Step 6: Open the app

- Landing page: **http://localhost:3000**
- Document Explainer app: **http://localhost:3000/app**

Click **Load sample bill** → **Explain document** (or upload [sample.txt](sample.txt)) to verify everything works end to end.

---

## Environment Variables

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | Yes | — | Your Google AI Studio API key (sent via `x-goog-api-key` header) |
| `MONGODB_URI` | No | `mongodb://127.0.0.1:27017` | Set to `memory` for quick testing without a database, or use a MongoDB / Atlas connection string to persist data |
| `PORT` | No | `3000` | Local server port |
| `CHAT_MODEL` | No | `gemini-3.5-flash-lite` | Gemini model used for summaries and Q&A |
| `EMBED_MODEL` | No | `gemini-embedding-001` | Gemini model used for document chunk embeddings |
| `GEMINI_BASE` | No | `https://generativelanguage.googleapis.com/v1beta` | Custom Gemini API base URL |

---

## How to Use the App

1. Open `/app` in your browser.
2. Drop a `.pdf` or `.txt` file into the upload area, click to browse, or click **Load sample bill**.
3. Pick **English** or **Hindi** under **Summary language**.
4. Click **Explain document**.
5. Read the plain-language summary (click **Copy summary** anytime).
6. Under **Deadlines & Calendar Reminders**, click **Save `.ics` reminder** to download a calendar event file for any valid `YYYY-MM-DD` date.
7. Under **Ask a follow-up question**, type your question and press **Enter** (or click **Ask**). Expand **Sources used** to view the exact passages and match scores behind the answer.
8. Switch between previous uploads or remove them from **Saved documents**.

---

## API Reference

| Method & Path | Purpose | Notes |
| --- | --- | --- |
| `GET /` | Serves the landing page (`public/index.html`) | — |
| `GET /app` | Serves the Document Explainer app (`public/app.html`) | Also accessible at `/app.html` locally |
| `POST /api/upload` | Uploads a document, summarizes it, extracts deadlines, and saves embeddings | `multipart/form-data` with `file` (`.pdf` or `.txt`, max 5 MB) and optional `lang` (`English` or `Hindi`) |
| `POST /api/ask` | Answers a question using only the top 3 matching chunks from a saved document | JSON body: `{ "id": "<doc-id>", "question": "..." }` |
| `GET /api/docs` | Lists saved documents (`_id`, `name`, `lang`, `createdAt`) | Sorted newest first |
| `GET /api/docs/:id` | Returns summary, deadlines, and metadata for one document | Returns `404` if not found |
| `DELETE /api/docs/:id` | Deletes a saved document | Returns `{ "ok": true }` |

Errors return JSON in the shape `{ "error": "<readable message>" }` with appropriate HTTP status codes (`400`, `404`, `429`, `502`, `504`).

---

## Deploy to Vercel

This project is pre-configured for zero-config Express hosting on Vercel via `server.js` (`export default app;`) and `vercel.json` (`cleanUrls` and `includeFiles`).

### Step 1: Link and create your project

```bash
npx vercel link --project papersaathi
```

### Step 2: Add environment variables in Vercel

In **Project Settings → Environment Variables** (or via `npx vercel env add`):

- `GEMINI_API_KEY` — set as **Secret** for **Production** (and Preview if needed)
- `MONGODB_URI` — set to a **MongoDB Atlas** connection string for persistent storage, or `memory` for temporary testing

### Step 3: Deploy to production

```bash
npx vercel --prod
```

*(Alternatively, import `Ashishku1502/papersaathi` in the Vercel Dashboard to auto-deploy on every push to `main`.)*

### Hosting notes

- **Public access:** New Vercel projects may enable **Vercel Authentication** by default. Turn it off under **Project Settings → Deployment Protection** if you want anyone to open the site without signing in.
- **Upload size limit:** Vercel Functions limit incoming request bodies to **4.5 MB** (slightly below the 5 MB local limit).
- **Persistence:** Using `MONGODB_URI=memory` on serverless clears saved documents whenever a function instance restarts or scales. Use MongoDB Atlas for persistent storage.

---

## Troubleshooting

| Problem | Cause | Fix |
| --- | --- | --- |
| `node: .env: not found` | `.env` has not been created yet | Copy `.env.example` to `.env` and add your `GEMINI_API_KEY` |
| `Add a valid GEMINI_API_KEY...` | Key is blank or still `paste_your_key_here` | Set a real key from Google AI Studio in `.env` and restart |
| `Gemini error 401` / `403` | Invalid or restricted API key | Verify the key permissions in Google AI Studio |
| `Gemini error 404` | Model name not available for your key | Check `CHAT_MODEL` and `EMBED_MODEL` in `.env` |
| `Free limit reached` (`429`) | Free-tier API rate limit hit | Wait a moment and try again |
| `No text found. Scanned PDFs are not supported yet.` | Uploaded PDF is image-only/scanned or file is blank | Upload a text-based PDF or a `.txt` file |
| `Could not read this PDF...` | PDF is corrupted or password-protected | Remove the password or re-export the PDF |
| `Cannot connect to MongoDB` | `MONGODB_URI` points to a MongoDB server that isn't running | Start MongoDB, fix the Atlas URI, or set `MONGODB_URI=memory` |
| `Port 3000 is already in use` | Another process is listening on port `3000` | Stop the other process or set `PORT=3001` in `.env` |

---

## Privacy, Security & Limitations

- **Not legal advice:** Treat explanations as reading aids only; verify important deadlines and fees against the original document.
- **Cloud AI processing:** Masked document text is sent to Google's Gemini API. On the free tier, Google may use submitted content to improve its products—use sample or dummy documents only.
- **Regex masking limits:** Automatic masking covers common emails, PAN numbers, 12-digit ID numbers, and Indian phone numbers, but cannot guarantee 100% redaction of names, addresses, or unusual formats.
- **File support & length:** Text-based `.pdf` and `.txt` files only (scanned/image PDFs are not supported yet). Summaries cover up to the first **8,000 characters**, while Q&A searches across all extracted chunks.
- **Temporary memory mode:** `MONGODB_URI=memory` loses all saved documents when the server restarts (or cold-starts on serverless hosts).
- **Security hygiene:** Never commit `.env` or `.env.local` to Git. If an API key is ever exposed, revoke and rotate it immediately in Google AI Studio.
