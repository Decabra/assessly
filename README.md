# Assessly

Full-stack assessment (quiz) application: **Express** API with **MongoDB**, **Redis**, and **Socket.IO** on the backend, and a **Create React App** front end with **Redux Toolkit**.

## Prerequisites

- [Node.js](https://nodejs.org/) (LTS recommended)
- [MongoDB](https://www.mongodb.com/)
- [Redis](https://redis.io/) (used by the job queue and related features)

## Configuration

1. Copy the environment template at the repository root:

   ```bash
   cp .env.example .env
   ```

2. Fill in `.env` with your MongoDB URI, mail settings, Pusher keys, JWT secret, Redis connection, and `FRONT_BASE_URL` as needed. The backend loads this file from the **repo root** (`backend/server.js` uses `../.env`).

## Install dependencies

From the repository root:

```bash
cd backend && npm install
cd ../frontend && npm install
```

## Run in development

Start the **backend** first (port **5000** by default, or `PORT` in `.env`):

```bash
cd backend
npm run server
```

`npm run server` runs the API with **nodemon** so the process restarts on file changes. For a one-off start without nodemon, use `npm start` (runs `node server.js`).

In a second terminal, start the **frontend** (Create React App dev server; typically [http://localhost:3000](http://localhost:3000)):

```bash
cd frontend
npm start
```

The frontend `package.json` sets `"proxy": "http://localhost:5000"`, so API requests from the dev server are forwarded to the backend.

## Other scripts

**Backend** (`backend/package.json`): `npm test`, `npm run test-coverage`, `npm run lint`

**Frontend** (`frontend/package.json`): `npm run build`, `npm test`, `npm run lint`, `npm run lint-fix`

## Production note

When `NODE_ENV` is `production`, the backend can serve the built React app from `frontend/build` after you run `npm run build` in the `frontend` folder.
