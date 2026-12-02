# LabSubmission Tracker

A practical assignment portal built with React, Vite, Node.js, Express and the MongoDB driver. Instructors publish assignments and review each submission. Students submit a file or repository link, read feedback and add revised attempts. Each attempt has its own record and feedback.

## Run locally with MongoDB

1. Install Node.js 24 and start a local MongoDB instance or prepare a MongoDB Atlas cluster.
2. Run `npm ci` and `npm run build` in this folder.
3. Copy `.env.example` to `.env`. Set `MONGODB_URI` and choose an `INSTRUCTOR_SIGNUP_CODE` of at least 20 characters. For local MongoDB, the URI is typically `mongodb://127.0.0.1:27017`.
4. Run `node --env-file=.env server.mjs` and open <http://localhost:3000>.
5. Create an instructor account using your signup code. Create a separate student account to try both roles. For simultaneous testing, use two browser profiles.

The app creates its collections and indexes in `labsubmission_tracker`. For frontend development, keep the API running and start `npm run dev` in another terminal.

### Local demo mode

On bash, run `DEMO_MODE=1 npm start`. In PowerShell, run `$env:DEMO_MODE="1"; npm start`. Use `local-instructor` when registering an instructor. Demo records reset on restart.

## Deploy with MongoDB Atlas and Render

1. In Atlas, create or choose a cluster. Create a database user with read and write access to `labsubmission_tracker`. Copy the Node.js driver URI and fill in that database user's credentials.
2. In Render, create a Blueprint from this repository. Render reads `render.yaml` and prompts for `MONGODB_URI`. Render generates the instructor signup code, which you can find under the service's Environment settings. Share the code with authorized instructors only.
3. In Atlas, allow the outbound IP ranges listed under the Render service's **Connect → Outbound** settings. If the first deploy attempted to connect before Atlas allowed those ranges, redeploy.
4. Open the service URL and check `/api/health` for `{"status":"ok","database":"mongodb"}`. Create an instructor account, create a student account, and verify that a revised attempt appears alongside the original.

## REST API

| Method and path | Purpose |
| --- | --- |
| GET /api/health | Check app and database availability |
| POST /api/auth/register | Create an account |
| POST /api/auth/login | Sign in |
| GET /api/auth/me | Read the signed-in profile |
| POST /api/auth/logout | End the session |
| GET /api/assignments | List assignments and attempts visible to the signed-in user |
| POST /api/assignments | Publish an assignment as an instructor |
| POST /api/assignments/:id/attempts | Submit another attempt as a student |
| PUT /api/attempts/:id/feedback | Save feedback as the assignment's instructor |

Students see published assignments and their own attempts. Each instructor sees the review queue for assignments they created. Due dates are displayed on the assignment. Students can submit revisions after the due date. Submission URLs must use HTTP or HTTPS.
