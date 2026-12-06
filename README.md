# SmartCV - AI-Powered Resume Builder

SmartCV is a full-stack AI-powered resume builder that helps job seekers create professional resumes and prepare for job applications.

## Features

- Professional Resume Builder with multiple templates
- AI-powered Resume Assistance
- ATS Resume Analyzer
- AI Cover Letter Studio
- Job Application Tracker
- Mock Interview Practice
- Resume Version History
- User Authentication
- Responsive Dashboard

## Technology Stack

**Frontend:** React 19, Vite, Tailwind CSS, Redux Toolkit, React Router, Axios

**Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT, bcrypt

**AI:** Google Gemini API

**Other Tools:** Git, GitHub, PDF and DOCX parsing

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas or local MongoDB
- Google Gemini API key

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd SmartCV
```

### 2. Install frontend dependencies

```bash
cd client
npm ci
```

### 3. Install backend dependencies

```bash
cd ../server
npm ci
```

### 4. Configure environment variables

Create server/.env with the following variables:

```env
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
GEMINI_API_KEY=your_gemini_api_key
```

Create client/.env with:

```env
VITE_API_URL=http://localhost:5000/api
```

Never commit environment files or secret credentials.

### 5. Start the application

Backend (inside server directory):
```bash
npm run dev
```

Frontend (inside client directory, in another terminal):
```bash
npm run dev
```

## Deployment on Render

SmartCV uses separate frontend and backend services.

### Backend - Web Service

- Root Directory: server
- Build Command: npm ci
- Start Command: npm start
- Health Check Path: /api/health

Configure these environment variables in Render:

- NODE_ENV=production
- CLIENT_URL=your_deployed_frontend_url
- MONGODB_URI=your_mongodb_connection_string
- JWT_SECRET=your_production_jwt_secret
- JWT_EXPIRES_IN=7d
- GEMINI_API_KEY=your_gemini_api_key

Render automatically provides the PORT environment variable.

### Frontend - Static Site

- Root Directory: client
- Build Command: npm ci && npm run build
- Publish Directory: dist

Configure this frontend environment variable:

- VITE_API_URL=https://your-backend-url.onrender.com/api

### React Router Rewrite

Add this rewrite rule in the Render Static Site settings:

- Source: /*
- Destination: /index.html
- Action: Rewrite

Set the backend CLIENT_URL to the exact deployed frontend origin.

## Security

- Never upload .env files or API keys to GitHub.
- Use strong production secrets.
- Keep database credentials private.

## License

This project is currently provided without an explicit open-source license.
All rights reserved unless a license is added by the project owner.

---

Built with React, Node.js, MongoDB, and Google Gemini.
