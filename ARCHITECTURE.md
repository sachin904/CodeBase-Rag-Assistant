# System Architecture

## High-Level Overview

The Codebase RAG Assistant is built as a **three-tier microservices architecture** with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────────┐
│                      Presentation Layer                      │
│                     Frontend (React/Vite)                    │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           │ REST API (HTTP/JSON)
                           │
┌──────────────────────────┴──────────────────────────────────┐
│                      Application Layer                       │
│                 Backend (Node.js/Express)                    │
│  - JWT Authentication                                        │
│  - API Gateway                                               │
│  - Business Logic                                            │
└──────────────────────┬───────────────────┬──────────────────┘
                       │                   │
                       │                   │ REST API
                       │                   │
           ┌───────────┴────────┐    ┌────┴──────────────────┐
           │   Data Layer       │    │   AI/ML Layer         │
           │   Supabase         │    │   RAG Service         │
           │   (PostgreSQL)     │    │   (FastAPI/Python)    │
           └────────────────────┘    └───────────────────────┘
```

## Component Details

### 1. Frontend (Presentation Layer)

**Technology**: React 18 + Vite + Tailwind CSS

**Responsibilities**:
- User interface rendering
- User authentication (login/register forms)
- Repository management UI
- Chat interface
- Code snippet display
- State management (React Context)

**Key Components**:
- `Login.jsx` - Authentication UI
- `Sidebar.jsx` - Navigation and settings
- `IndexRepository.jsx` - Repository indexing form
- `ChatInterface.jsx` - Main chat UI
- `Dashboard.jsx` - Main application layout
- `AuthContext.jsx` - Authentication state management

**Communication**:
- Communicates with Backend via REST API
- Uses Axios for HTTP requests
- JWT tokens stored in localStorage

### 2. Backend (Application Layer)

**Technology**: Node.js + Express + Supabase Client

**Responsibilities**:
- User authentication (JWT)
- API gateway
- Request validation
- Business logic
- Database operations
- Request forwarding to RAG service

**Architecture**:
```
src/
├── config/          - Configuration (Supabase client)
├── controllers/     - Request handlers
│   ├── authController.js
│   ├── repoController.js
│   └── chatController.js
├── middleware/      - Authentication middleware
├── routes/          - API route definitions
└── server.js        - Express app setup
```

**API Endpoints**:

Authentication:
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

Repositories:
- `POST /api/repositories/index/github` - Index GitHub repo
- `POST /api/repositories/index/local` - Index local repo
- `GET /api/repositories` - List user repositories

Chat:
- `POST /api/ask` - Ask question
- `GET /api/history/:repoId` - Get chat history
- `GET /api/status` - Health check

**Communication**:
- Frontend → Backend: REST API (JSON)
- Backend → Supabase: Supabase Client Library
- Backend → RAG Service: REST API (Axios)

### 3. Database (Data Layer)

**Technology**: Supabase (PostgreSQL with RLS)

**Schema**:

```sql
users (
  id uuid PRIMARY KEY,
  email text UNIQUE NOT NULL,
  password text NOT NULL,
  name text NOT NULL,
  created_at timestamptz,
  updated_at timestamptz
)

repositories (
  id uuid PRIMARY KEY,
  user_id uuid REFERENCES users(id),
  repo_url text NOT NULL,
  repo_type text CHECK (repo_type IN ('github', 'local')),
  status text CHECK (status IN ('indexing', 'indexed', 'failed')),
  indexed_at timestamptz,
  created_at timestamptz,
  updated_at timestamptz
)

chat_history (
  id uuid PRIMARY KEY,
  user_id uuid REFERENCES users(id),
  repo_id uuid REFERENCES repositories(id),
  question text NOT NULL,
  answer text NOT NULL,
  retrieved_snippets jsonb,
  model text,
  created_at timestamptz
)
```

**Security**:
- Row Level Security (RLS) enabled on all tables
- Users can only access their own data
- Foreign key constraints for data integrity

### 4. RAG Service (AI/ML Layer)

**Technology**: FastAPI + Python

**Current Status**: Stub implementation with TODO comments

**Planned Responsibilities**:
- Code ingestion from GitHub/local filesystem
- AST-based code parsing (tree-sitter)
- Code chunking (functions, classes, methods)
- Embedding generation (sentence-transformers)
- Vector indexing (FAISS)
- Similarity search
- LLM integration (Ollama)
- Answer generation

**Architecture**:
```
app/
├── main.py          - FastAPI app and endpoints
├── models/          - Pydantic models (TODO)
├── services/        - Business logic (TODO)
│   ├── ingestion.py
│   ├── embedding.py
│   ├── indexing.py
│   └── llm.py
└── routes/          - API routes (TODO)
```

**API Endpoints**:
- `GET /` - Service info
- `GET /health` - Health check
- `POST /index` - Index repository
- `POST /ask` - Ask question

**Planned Data Flow**:
1. Receive repository info
2. Clone/access repository
3. Parse code files using AST
4. Chunk code intelligently
5. Generate embeddings
6. Store in FAISS index
7. Save to disk: `./indexes/{repo_id}/`

## Data Flow

### Repository Indexing Flow

```
User Input (Frontend)
  → POST /api/repositories/index/github
    → Backend validates request
      → Creates repository record (status: 'indexing')
        → POST /index to RAG Service
          → RAG Service processes code (TODO)
            → Returns success
        → Backend updates status to 'indexed'
      → Returns success to Frontend
    → Frontend updates UI
```

### Question Answering Flow

```
User Question (Frontend)
  → POST /api/ask
    → Backend validates request
      → Checks repository status
        → POST /ask to RAG Service
          → RAG Service:
            1. Loads FAISS index (TODO)
            2. Generates question embedding (TODO)
            3. Retrieves top-k code snippets (TODO)
            4. Calls Ollama LLM (TODO)
            5. Returns answer + snippets
        → Backend saves to chat_history
      → Returns answer + snippets to Frontend
    → Frontend displays answer and expandable snippets
```

## Security Architecture

### Authentication Flow

```
User → Register/Login → Backend
  → Hash password with bcrypt
    → Store in Supabase
      → Generate JWT token
        → Return to Frontend
          → Store in localStorage
            → Include in all subsequent requests
```

### Data Security

1. **Password Security**:
   - Bcrypt hashing with salt rounds
   - Never stored in plain text

2. **API Security**:
   - JWT-based authentication
   - Token expiration (7 days)
   - Auth middleware on protected routes

3. **Database Security**:
   - Row Level Security (RLS)
   - User isolation
   - Foreign key constraints

4. **Environment Variables**:
   - Sensitive data in `.env` files
   - Not committed to version control

## Scalability Considerations

### Current Architecture Strengths

1. **Service Independence**: Each service can be scaled independently
2. **Stateless Backend**: No session state, can scale horizontally
3. **Database Connection Pooling**: Supabase handles connections
4. **Local AI**: No external API rate limits

### Future Scaling Options

1. **Frontend**:
   - Deploy to CDN (Vercel, Netlify)
   - Static file serving
   - Edge caching

2. **Backend**:
   - Horizontal scaling with load balancer
   - Container orchestration (Kubernetes)
   - Rate limiting per user
   - Caching layer (Redis)

3. **RAG Service**:
   - GPU instances for embedding generation
   - Distributed FAISS indices
   - Model serving infrastructure
   - Batch processing for indexing

4. **Database**:
   - Read replicas
   - Connection pooling
   - Query optimization
   - Partitioning by user_id

## Technology Choices

### Why React?
- Component-based architecture
- Large ecosystem
- Great developer experience
- Fast with Vite

### Why Node.js + Express?
- JavaScript everywhere
- Fast for I/O operations
- Large ecosystem
- Easy to integrate with Supabase

### Why Supabase?
- Managed PostgreSQL
- Built-in authentication
- Row Level Security
- Real-time capabilities (future)

### Why FastAPI?
- High performance
- Async support
- Type safety with Pydantic
- Great for ML services

### Why Local LLM (Ollama)?
- Privacy-first
- No API costs
- No rate limits
- Full control

## Design Patterns Used

1. **MVC Pattern**: Controllers handle requests, services handle business logic
2. **Repository Pattern**: Supabase client abstracts database operations
3. **Middleware Pattern**: Authentication middleware for protected routes
4. **Context API Pattern**: React Context for global state (auth)
5. **Microservices Pattern**: Independent, loosely coupled services

## Error Handling Strategy

1. **Frontend**: Try-catch with user-friendly error messages
2. **Backend**: Centralized error handling with appropriate HTTP status codes
3. **Database**: Transaction rollbacks on errors
4. **RAG Service**: Graceful degradation with error responses

## Monitoring & Observability (Future)

Recommended additions:
- Logging (Winston for Node.js, Loguru for Python)
- Error tracking (Sentry)
- Performance monitoring (New Relic)
- Health checks on all services
- Metrics collection (Prometheus)
- Distributed tracing (Jaeger)

## Deployment Architecture (Future)

```
                    ┌─────────────┐
                    │   CDN       │
                    │  (Frontend) │
                    └──────┬──────┘
                           │
                    ┌──────┴──────┐
                    │Load Balancer│
                    └──────┬──────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
   ┌────┴────┐       ┌─────┴─────┐     ┌─────┴─────┐
   │Backend 1│       │Backend 2   │     │Backend 3   │
   └────┬────┘       └─────┬─────┘     └─────┬─────┘
        │                  │                  │
        └──────────────────┼──────────────────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
   ┌────┴────┐       ┌─────┴─────┐     ┌─────┴─────┐
   │ RAG 1   │       │ RAG 2     │     │ RAG 3     │
   └─────────┘       └───────────┘     └───────────┘
        │                  │                  │
        └──────────────────┼──────────────────┘
                           │
                    ┌──────┴──────┐
                    │  Supabase   │
                    │ (Database)  │
                    └─────────────┘
```

## Conclusion

This architecture provides:
- Clear separation of concerns
- Independent service scaling
- Strong security boundaries
- Local-first AI processing
- Production-ready structure
- Easy to extend and maintain

The stub implementation in the RAG service provides a clear path for implementing the full AI/ML pipeline while maintaining the architectural integrity of the system.
