# SmartCV – AI-Powered Resume Builder 🚀

\<p align="center"> \<strong>Your Smart Career Companion\</strong> \</p>

\<p align="center"> An AI-powered career development platform to build professional resumes, optimize ATS compatibility, generate personalized cover letters, track job applications, and prepare for interviews. \</p>

\<p align="center"> \<a href="[https://smartcv-1-nam5.onrender.com](https://smartcv-1-nam5.onrender.com)">\<strong>🌐 Live Demo\</strong>\</a> \&nbsp; • \&nbsp; \<a href="[https://github.com/akash-bhunia/SmartCV](https://github.com/akash-bhunia/SmartCV)">\<strong>📂 GitHub Repository\</strong>\</a> \</p>

---

## 📌 Overview

**SmartCV** is a full-stack AI-powered career development platform designed to simplify the resume-building and job application process.

It provides job seekers with an integrated workspace where they can create professional resumes, analyze ATS compatibility, generate tailored cover letters, manage job applications, and practice interview questions.

Powered by Google's Gemini AI and built using the MERN stack, SmartCV combines intelligent career assistance with secure authentication and a modern, responsive user interface.

## ✨ Key Features

### 📄 Resume Builder

- Create and manage professional resumes.
- Multiple customizable resume templates.
- Organize resume sections and personal information.
- Edit, save, and manage multiple resumes.
- Resume version history and restoration.
- PDF resume export.

### 🎯 ATS Resume Analyzer

- Analyze resumes for ATS compatibility.
- Compare resume content against job descriptions.
- Identify missing keywords and relevant skills.
- View detailed scoring and improvement recommendations.
- Upload PDF and DOCX resumes for analysis.
- Apply approved resume improvements.

### 🤖 AI Cover Letter Studio

- Generate personalized cover letters using AI.
- Customize writing tone and length.
- Generate, regenerate, improve, shorten, and simplify content.
- Ground AI-generated content in actual resume information.
- Avoid unsupported experience, qualifications, and achievements.

### 💼 Job Application Tracker

- Track job applications in one place.
- Manage application statuses.
- Kanban and table views.
- Search, filter, and sort applications.
- Link applications with saved resumes.
- Track interview schedules and reminders.

### 🎤 Mock Interview Preparation

- Practice interview questions.
- Prepare for technical and behavioral interviews.
- Improve interview readiness.

### 🔐 Authentication & Security

- Secure user registration and login.
- Cookie-based JWT authentication.
- HTTP-only authentication cookies.
- Protected routes and private API endpoints.
- Independent user sessions.
- User-specific data isolation.
- Secure logout functionality.

### 🎨 Modern User Experience

- Responsive user interface.
- Light and dark themes.
- Modern SaaS dashboard.
- Interactive navigation and reusable components.
- Public landing page and authentication pages.

## 🛠️ Tech Stack

| Category            | Technologies                |
| ------------------- | --------------------------- |
| Frontend            | React 19, Vite              |
| Styling             | Tailwind CSS 4              |
| State Management    | Redux Toolkit               |
| Routing             | React Router                |
| Backend             | Node.js, Express.js         |
| Database            | MongoDB, Mongoose           |
| Authentication      | JWT, HTTP-only Cookies      |
| AI Integration      | Google Gemini API           |
| API Communication   | Axios, REST APIs            |
| Validation          | React Hook Form, Zod        |
| Document Processing | PDF Parsing, Mammoth (DOCX) |
| Security            | Helmet, Rate Limiting       |
| Development Tools   | Git, GitHub, VS Code        |
| Deployment          | Render                      |

## 🏗️ Project Architecture

SmartCV follows a full-stack client-server architecture.

```text
SmartCV/
│
├── client/
│   └── src/
│       ├── components/
│       ├── features/
│       ├── pages/
│       ├── services/
│       ├── hooks/
│       └── assets/
│
├── server/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── services/
│       └── utils/
│
├── README.md
└── .gitignore
```

## ⚙️ Getting Started

Follow these steps to run SmartCV locally.

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB or MongoDB Atlas
- Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/akash-bhunia/SmartCV.git
```

```bash
cd SmartCV
```

### 2. Install Frontend Dependencies

```bash
cd client
npm install
```

### 3. Install Backend Dependencies

Open another terminal:

```bash
cd server
npm install
```

### 4. Configure Environment Variables

Create the required `.env` files for the client and server.

Configure your MongoDB connection, JWT secret, Gemini API key, frontend origin, and other environment settings according to the application's environment configuration.

Never commit `.env` files or expose API keys, database credentials, or JWT secrets.

### 5. Run the Backend

From the `server` directory:

```bash
npm run dev
```

### 6. Run the Frontend

From the `client` directory:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## 🌐 Live Deployment

**Live Application:**
[https://smartcv-1-nam5.onrender.com](https://smartcv-1-nam5.onrender.com)

**Backend API:**
[https://smartcv-51i7.onrender.com](https://smartcv-51i7.onrender.com)

**GitHub Repository:**
[https://github.com/akash-bhunia/SmartCV](https://github.com/akash-bhunia/SmartCV)

## 🔒 Security & Privacy

SmartCV implements security-focused practices, including:

- HTTP-only cookies for authentication.
- Credential-enabled CORS configuration.
- Protected backend API routes.
- Password hashing.
- Rate limiting.
- Secure cookie settings in production.
- User-specific application data.

Each authenticated user accesses their own private workspace.

## 🎯 Project Goals

The primary goal of SmartCV is to make career preparation easier and more accessible by combining resume management, ATS optimization, AI-powered writing assistance, job tracking, and interview preparation in one platform.

## 🚀 Future Improvements

- Advanced AI-powered resume recommendations.
- More resume templates and customization options.
- Enhanced interview feedback and evaluation.
- Additional job application insights.
- More career development tools.

## 👨‍💻 Developer

**Akash Bhunia**

Software Developer | Full-Stack Developer

- GitHub: [https://github.com/akash-bhunia](https://github.com/akash-bhunia)
- LinkedIn: [https://www.linkedin.com/in/akash-bhunia-14834428b/](https://www.linkedin.com/in/akash-bhunia-14834428b/)

---

\<p align="center"> \<strong>Built with ❤️ by Akash Bhunia\</strong> \</p>

\<p align="center"> SmartCV – Build Better Resumes. Apply Smarter. Grow Faster. 🚀 \</p>
