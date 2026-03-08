# ⬡ DevQuiz — GitHub Actions Demo

A simple developer quiz web app used to demonstrate **GitHub** and **GitHub Actions** to freshers.

---

## 📁 Project Structure

```
demo-webapp/
├── index.html                    # App entry point
├── style.css                     # Styles
├── app.js                        # Quiz logic (also exports for tests)
├── Dockerfile                    # Multi-stage: test → production image
├── .gitignore
├── tests/
│   └── quiz.test.js              # Automated tests (Node built-in test runner)
└── .github/
    └── workflows/
        └── ci.yml                # GitHub Actions CI/CD pipeline
```

---

## 🚀 Running Locally

**Option 1 — Open directly in browser:**
```bash
open index.html
```

**Option 2 — Run with Docker:**
```bash
docker build -t devquiz .
docker run -p 8080:80 devquiz
# Visit http://localhost:8080
```

---

## 🧪 Running Tests

```bash
node --test tests/quiz.test.js
```

No dependencies required — uses Node.js 18+ built-in test runner.

---

## ⚙️ CI/CD Pipeline (GitHub Actions)

Every push to `main` triggers the workflow in `.github/workflows/ci.yml`:

```
Push to main
     │
     ▼
┌─────────────┐
│  JOB: test  │  Checkout → Setup Node → Run tests
└──────┬──────┘
       │  (only if tests pass)
       ▼
┌───────────────────┐
│ JOB: build-push   │  Login to ghcr.io → Build Docker image → Push
└──────┬────────────┘
       │
       ▼
┌──────────────┐
│ JOB: summary │  Write a markdown summary to the Actions run page
└──────────────┘
```

The Docker image is pushed to **GitHub Container Registry** (ghcr.io) and tagged with:
- `latest`
- `<short-git-sha>` (e.g. `a1b2c3d`)

**Pull & run the published image:**
```bash
docker pull ghcr.io/<your-username>/demo-webapp:latest
docker run -p 8080:80 ghcr.io/<your-username>/demo-webapp:latest
```

---

## 🎓 Learning Goals

| Concept | Where to look |
|---------|--------------|
| Git basics | Make a commit and push to `main` |
| Workflow triggers | `on: push: branches: [main]` in `ci.yml` |
| Jobs & steps | Each job block in `ci.yml` |
| Job dependencies | `needs: test` on the build job |
| Secrets & tokens | `GITHUB_TOKEN` used to push to ghcr.io |
| Docker multi-stage builds | `Dockerfile` (test stage + production stage) |
| Build caching | `cache-from / cache-to: type=gha` |
| Run summaries | `$GITHUB_STEP_SUMMARY` in the summary job |
