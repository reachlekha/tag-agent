# Tag Agent

AI-powered tag generation for knowledge base articles with human curator review.

## Workflow

1. Paste article content
2. Generate tags with AI (OpenAI)
3. Review and edit tags as chips
4. Approve final tag set
5. Insert tags as YAML frontmatter
6. Copy or download the updated markdown

## Tech Stack

- **Frontend:** React + Vite + TypeScript + Tailwind CSS
- **Backend:** FastAPI + Pydantic
- **AI:** Local extractor by default (no API key); optional OpenAI (`TAG_GENERATOR=openai`)

## Setup

### Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp ../.env.example ../.env
# Edit ../.env and set OPENAI_API_KEY
uvicorn main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Health check |
| POST | `/api/generate-tags` | Generate tags from article text |
| POST | `/api/finalize` | Insert approved tags into article frontmatter |

## Environment Variables

| Variable | Required | Default |
|----------|----------|---------|
| `TAG_GENERATOR` | No | `local` — use `openai` for OpenAI API |
| `OPENAI_API_KEY` | Only if `TAG_GENERATOR=openai` | — |
| `OPENAI_MODEL` | No | `gpt-4o-mini` |

## Phase Checklist

- [x] Phase 1 — Basic input screen
- [x] Phase 2 — AI tag generation
- [x] Phase 3 — Tag review UI
- [x] Phase 4 — Approval button
- [x] Phase 5 — Insert tags into article
- [x] Phase 6 — Export updated article
