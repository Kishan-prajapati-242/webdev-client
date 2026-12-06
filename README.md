# Kambaz Pazza

Kishan Shaileshkumar Prajapati · CS 5610-02 · Fall 2026

This Next.js app adds a course-specific Q&A area to Kambaz. The companion [Express API](https://github.com/Kishan-prajapati-242/webdev-server/tree/pazza) stores posts, answers, discussions, and folders in MongoDB.

See [PROJECT.md](PROJECT.md) for the design, user guide, and limitations. On the live site, the landing page links to both repositories and the deployed API.

## Run locally

Start the server first. Set `NEXT_PUBLIC_HTTP_SERVER` to its origin (usually `http://localhost:4000`), then run:

```bash
npm install
npm run dev
```

Open `http://localhost:3000`, sign in, choose a course, and select Pazza. Run `npm run build` before deploying. The `pazza` branch is the project version; `ch6` remains the submitted A6 version.
