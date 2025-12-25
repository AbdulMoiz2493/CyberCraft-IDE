# CyberCraft IDE

A full-featured web-based IDE built with the MERN stack, featuring AI assistance, integrated terminal, and a modern interface.

## Features

- **Project Management** - Create, import (ZIP), download, and manage projects
- **File Explorer** - Full file tree with create, rename, delete operations
- **Code Editor** - Monaco Editor with syntax highlighting for 20+ languages
- **Integrated Terminal** - Run commands, install packages, command history
- **AI Assistant** - OpenAI-powered coding assistant (requires API key)
- **Dark/Light Mode** - Full theme support
- **Resizable Panels** - Customizable layout
- **Real-time Updates** - Socket.IO powered file watching
- **Keyboard Shortcuts** - Ctrl+S to save, Ctrl+L to clear terminal

## Project Structure

```
cybercraft-ide/
├── client/                     # React frontend
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── editor/         # Code editor components
│   │   │   └── ui/             # Reusable UI components
│   │   ├── contexts/
│   │   │   ├── AuthContext.jsx # Authentication state
│   │   │   └── ThemeContext.jsx# Theme management
│   │   ├── lib/
│   │   │   ├── api.js          # API client
│   │   │   └── utils.js        # Utility functions
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx   # Project dashboard
│   │   │   ├── EditorPage.jsx  # Main IDE editor
│   │   │   ├── LoginPage.jsx   # User login
│   │   │   └── SignupPage.jsx  # User registration
│   │   ├── App.jsx             # Main app component
│   │   ├── index.css           # Global styles
│   │   └── main.jsx            # Entry point
│   ├── .env                    # Environment variables
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── server/                     # Express backend
│   ├── middleware/
│   │   ├── auth.js             # JWT authentication
│   │   └── upload.js           # File upload handling
│   ├── models/
│   │   ├── Project.js          # Project schema
│   │   └── User.js             # User schema
│   ├── routes/
│   │   ├── auth.js             # Auth endpoints
│   │   ├── project.js          # Project CRUD
│   │   ├── file.js             # File operations
│   │   ├── terminal.js         # Terminal commands
│   │   └── ai.js               # AI assistant
│   ├── sockets/
│   │   ├── fileWatcher.js      # Real-time file updates
│   │   └── terminal.js         # Terminal socket
│   ├── projects/               # User project files
│   ├── uploads/                # Uploaded files
│   ├── .env                    # Environment variables
│   ├── package.json
│   └── server.js               # Entry point
│
└── README.md
```

## Quick Start

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas connection string)

### Server Setup

```bash
cd server
npm install
```

Configure `server/.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/cybercraft-ide
JWT_SECRET=your-super-secret-jwt-key
OPENAI_API_KEY=your-openai-api-key
```

Start the server:
```bash
npm run dev
```

### Client Setup

```bash
cd client
npm install
```

Configure `client/.env`:
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

Start the client:
```bash
npm run dev
```

Open http://localhost:5173 in your browser.

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React, Vite, TailwindCSS, Monaco Editor, Radix UI |
| Backend | Express.js, MongoDB, Mongoose, Socket.IO |
| Auth | JWT (JSON Web Tokens) |
| AI | OpenAI GPT-4o-mini |

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/login` | User login |
| GET | `/api/projects` | List user projects |
| POST | `/api/projects` | Create new project |
| GET | `/api/files/:projectId` | Get project files |
| POST | `/api/ai/chat` | AI assistant chat |

## Environment Variables

### Server
| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default: 5000) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key for JWT tokens |
| `OPENAI_API_KEY` | OpenAI API key for AI features |

### Client
| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Backend API URL |
| `VITE_SOCKET_URL` | Socket.IO server URL |

## Contact

**Abdul Moiz**  
Email: abdulmoiz8895@gmail.com

## License

MIT License
