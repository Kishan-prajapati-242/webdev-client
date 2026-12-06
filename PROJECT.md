# Kambaz Pazza

Kishan Shaileshkumar Prajapati · CS 5610-02 · Fall 2026

## Goal and design

Pazza adds a course-specific Q&A area to Kambaz. Students can post questions or notes to the whole class or selected members. Questions can receive a student answer, an instructor answer, and threaded follow-up discussions. Instructors manage folders for organizing posts.

The Next.js client uses the existing Kambaz account and course navigation. Its Pazza screens call the Express API with the signed-in session cookie. The API checks course enrollment, controls instructor-only folder changes, and stores folders, posts, answers, discussions, and view records in MongoDB through Mongoose. Post HTML is sanitized on the server and again before display.

## Use the app

1. Open the deployed client and sign in. Select an enrolled course on the Dashboard, then choose **Pazza** in the course menu.
2. Select a folder, search, or use the sidebar filters to find posts. Unread posts have a blue dot. **Unanswered** means nobody has answered the question; **Unresolved** means its author or an instructor has not marked it resolved. These are separate states. Select a post to read it, answer a question, or add a follow-up.
3. Select **New Post** to create a question or note; choose at least one folder and enter a summary and details. The author or an instructor can mark a question resolved or reopen it. That status persists in MongoDB.
4. To address a post to particular people, select **Individual Students/Instructors** and choose recipients. Other course members will not see that post. Authors and instructors can edit or delete content as allowed by the API.
5. An instructor can open **Manage Class → Manage Folders** to add, rename, or delete folders. A student cannot open that API screen.

Use two enrolled student accounts and one instructor account when demonstrating visibility and permissions. Do not put instructor passwords in this repository.

## Run locally

The client and server are separate repositories. In the server, configure `DATABASE_CONNECTION_STRING`, `SESSION_SECRET`, `CLIENT_URL`, and `SERVER_URL` in an ignored `.env` file, then run `npm install` and `npm start`. In the client, set `NEXT_PUBLIC_HTTP_SERVER` to the server origin, then run `npm install` and `npm run dev`. Open `http://localhost:3000`. The MongoDB seed and server test instructions are in the server's `README-A6.md`.

## Limitations

The app uses Express's in-memory session store, so a server restart signs users out. The enrollment and account APIs inherited from A6 should be reviewed before using this as a production service. This is a course project, not a hosted discussion service for real classes.
