# A5 source QA report — before deployment

**Baseline inspected:** `webdev-client` branch `a4`, SHA `dff9319e6826275cf9a8ed236472b2581616cfe1` (previously auto-graded 100/100).

**Implemented:** Express project with Lab 5 arithmetic, objects, todo REST operations; in-memory courses, modules, assignments, user sessions, enrollments; Next.js `/api/lab5/hello` and `/calculator`; Lab 5 React UI; client Axios wrappers and HTTP-backed A4 screens; Labs navigation with Node links.

**Executed and passed locally in artifact environment:**

- `node --test tests/*.test.js` on the server: 7/7 test groups passed, covering 50+ route assertions and HTTP behaviors through a lightweight Express route-registration harness. This is a route-level simulation, **not a real installed Express/network integration run**.
- `node --check` across all server `.js` files: no syntax errors.
- TypeScript transpilation syntax check across 40 combined A4+A5 `.ts`/`.tsx` files: 0 syntax errors.
- `a5-static-audit.mjs`: 17/17 rubric-oriented static checks passed.
- `GET` Next.js route-handler test invoked directly after TypeScript transpilation: hello JSON and calculator all four operations, invalid inputs, and divide by zero passed.
- Relative-import audit across changed files: 41 references inspected; the only reference not in the overlay bundle was the **existing** `app/(kambaz)/courses/[cid]/Navigation.tsx` from the GitHub A4 baseline. It is present in the repository.

**Not executed / not claimed:** `npm install`, full `npm run build`, real Express HTTP testing with dependencies installed, real Chrome/Playwright screenshots of the new A5 site, Render deployment, Vercel preview deployment, official A5 auto-grader, and submission. Internet access/npm registry and user Render/Vercel deployment configuration were unavailable in the artifact environment. The client ZIP includes a script to perform the actual browser checks after deployment.

**Caution:** In-memory data resets when the Express process restarts. Do not confuse persistence across browser refreshes with MongoDB persistence.

**Ship status:** source candidate ready for installation/build/deployment checks, **not yet proven 100/100**.
