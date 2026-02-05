# Codebase RAG Assistant

A full-stack developer tool that allows users to ask natural-language questions about a codebase and receive AI-generated answers with relevant source code context using a Retrieval-Augmented Generation (RAG) architecture.

## Architecture Overview

This application follows a **microservices architecture** with three distinct services:

```
┌─────────────────────────────────────────────────────────────────┐
│                         Frontend (React)                         │
│                      Port: 5173 (Vite Dev)                       │
│  - Chat interface                                                │
│  - Repository management                                         │
│  - Authentication UI                                             │
└────────────────────────────┬────────────────────────────────────┘
                             │ HTTP/REST
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                   Backend (Node.js + Express)                    │
│                          Port: 3001                              │
│  - JWT Authentication                                            │
│  - API Gateway                                                   │
│  - Supabase Integration (PostgreSQL)                            │
│  - Request forwarding to RAG service                             │
└────────────────────────────┬────────────────────────────────────┘
                             │ HTTP/REST
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                  RAG Service (Python + FastAPI)                  │
│                          Port: 8000                              │
│  - Code indexing (TODO: AST parsing)                            │
│  - Embedding generation (TODO: sentence-transformers)           │
│  - Vector search (TODO: FAISS)                                  │
│  - LLM integration (TODO: Ollama)                               │
└─────────────────────────────────────────────────────────────────┘
```

## Technology Stack

### Frontend
- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling
- **Lucide React** - Icons
- **Axios** - HTTP client

### Backend
- **Node.js** - Runtime environment
- **Express** - Web framework
- **Supabase** - PostgreSQL database with RLS
- **JWT** - Authentication
- **Bcrypt** - Password hashing

### RAG Service (Stub Implementation)
- **FastAPI** - Python web framework
- **Pydantic** - Data validation
- **TODO**: sentence-transformers, FAISS, Ollama, tree-sitter

## Database Schema

### Users Table
```sql
- id (uuid, primary key)
- email (text, unique)
- password (text, hashed)
- name (text)
- created_at (timestamp)
- updated_at (timestamp)
```

### Repositories Table
```sql
- id (uuid, primary key)
- user_id (uuid, foreign key)
- repo_url (text)
- repo_type (text: 'github' | 'local')
- status (text: 'indexing' | 'indexed' | 'failed')
- indexed_at (timestamp)
- created_at (timestamp)
- updated_at (timestamp)
```

### Chat History Table
```sql
- id (uuid, primary key)
- user_id (uuid, foreign key)
- repo_id (uuid, foreign key)
- question (text)
- answer (text)
- retrieved_snippets (jsonb)
- model (text)
- created_at (timestamp)
```

## API Endpoints

### Backend API (Port 3001)

#### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login and receive JWT token

#### Repositories
- `POST /api/repositories/index/github` - Index a GitHub repository
- `POST /api/repositories/index/local` - Index a local repository
- `GET /api/repositories` - Get all user repositories

#### Chat
- `POST /api/ask` - Ask a question about the codebase
- `GET /api/history/:repoId` - Get chat history for a repository
- `GET /api/status` - Health check for backend and RAG service

### RAG Service API (Port 8000)

- `GET /` - Service info
- `GET /health` - Health check
- `POST /index` - Index a repository (stub)
- `POST /ask` - Ask a question (stub)

## Service Communication Flow

### Indexing a Repository
1. User submits repository URL/path via Frontend
2. Frontend sends request to Backend
3. Backend creates repository record in Supabase (status: 'indexing')
4. Backend forwards request to RAG Service
5. RAG Service indexes the code (TODO: implement)
6. Backend updates repository status to 'indexed'
7. Frontend displays success message

### Asking a Question
1. User types question in Frontend
2. Frontend sends question + repo_id + model + k to Backend
3. Backend validates request and checks repository status
4. Backend forwards to RAG Service
5. RAG Service retrieves relevant code snippets (TODO: implement)
6. RAG Service generates answer using LLM (TODO: implement)
7. Backend saves to chat_history table
8. Frontend displays answer and code snippets

## Getting Started

### Prerequisites
- Node.js 18+
- Python 3.9+
- Supabase account
- Ollama (for LLM, optional for stub)

### Step 1: Setup Supabase

The database tables have been created automatically. You need to configure the connection:

1. Get your Supabase credentials from the project dashboard
2. Note your `SUPABASE_URL` and `SUPABASE_ANON_KEY`

### Step 2: Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your values:
# - SUPABASE_URL=your-supabase-url
# - SUPABASE_ANON_KEY=your-supabase-anon-key
# - JWT_SECRET=your-secret-key
# - RAG_SERVICE_URL=http://localhost:8000

# Start the backend server
npm start
```

The backend will run on `http://localhost:3001`

### Step 3: RAG Service Setup

```bash
cd rag_service

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On macOS/Linux:
source venv/bin/activate
# On Windows:
# venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the RAG service
python run.py
```

The RAG service will run on `http://localhost:8000`

### Step 4: Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env if needed (default: http://localhost:3001/api)

# Start the frontend
npm run dev
```

The frontend will run on `http://localhost:5173`

### Step 5: Access the Application

1. Open your browser to `http://localhost:5173`
2. Register a new account
3. Index a repository (GitHub URL or local path)
4. Start asking questions about the codebase

## Development Status

### ✅ Completed
- Full-stack architecture setup
- Frontend React application with chat UI
- Backend Express API with JWT authentication
- Supabase database integration with RLS
- Repository management (CRUD)
- Chat history persistence
- Service communication infrastructure

### 🚧 TODO (RAG Service Implementation)

The RAG service is currently a **stub implementation**. To make it fully functional, implement:

#### 1. Code Ingestion & Parsing
- Clone GitHub repositories using GitPython
- Access local file system
- Parse code using tree-sitter (AST)
- Support multiple languages (Python, JavaScript, TypeScript, etc.)

#### 2. Code Chunking
- Extract functions, classes, and methods
- Include docstrings and comments
- Preserve context (imports, class definitions)
- Store metadata (file path, line numbers, function name)

#### 3. Embedding Generation
- Use sentence-transformers (e.g., 'all-MiniLM-L6-v2' or 'code-search-net')
- Generate embeddings for each code chunk
- Normalize embeddings

#### 4. Vector Indexing
- Build FAISS index for fast similarity search
- Save index to disk: `./indexes/{repo_id}/index.faiss`
- Save metadata: `./indexes/{repo_id}/metadata.json`

#### 5. Retrieval
- Load FAISS index for repository
- Generate query embedding
- Find top-k similar code chunks
- Re-rank results using cross-encoder (optional)

#### 6. LLM Integration
- Connect to Ollama API (http://localhost:11434)
- Build context prompt with retrieved snippets
- Generate answer using codellama:7b or deepseek-coder
- Return structured response

## Project Structure

```
codebase-rag-assistant/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── supabase.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── repoController.js
│   │   │   └── chatController.js
│   │   ├── middleware/
│   │   │   └── auth.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── repoRoutes.js
│   │   │   └── chatRoutes.js
│   │   └── server.js
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Login.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── IndexRepository.jsx
│   │   │   └── ChatInterface.jsx
│   │   ├── contexts/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   └── Dashboard.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── .env.example
├── rag_service/
│   ├── app/
│   │   └── main.py
│   ├── requirements.txt
│   └── run.py
└── README.md
```

## Security Features

- JWT-based authentication
- Bcrypt password hashing
- Row Level Security (RLS) in Supabase
- CORS configuration
- Environment variable protection

## Design Principles

- **Separation of Concerns**: Each service has a single responsibility
- **Local-First**: All AI processing happens locally (Ollama)
- **Privacy-Focused**: No data sent to cloud AI APIs
- **Scalable**: Services can be deployed independently
- **Production-Ready**: Clean code structure with error handling

## Future Enhancements

- [ ] Implement full RAG pipeline
- [ ] Support more programming languages
- [ ] Add code syntax highlighting
- [ ] Implement streaming responses
- [ ] Add repository deletion
- [ ] Support for multiple repositories in one chat
- [ ] Export chat history
- [ ] Docker Compose setup
- [ ] CI/CD pipeline
- [ ] Kubernetes deployment configs

## License

MIT

## Contributing

Contributions are welcome! Please read the contributing guidelines before submitting PRs.
