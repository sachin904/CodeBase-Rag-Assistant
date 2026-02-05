# Quick Start Guide

Follow these steps to get the Codebase RAG Assistant running locally.

## Prerequisites

Make sure you have the following installed:
- Node.js 18+ ([Download](https://nodejs.org/))
- Python 3.9+ ([Download](https://www.python.org/downloads/))
- Supabase account ([Sign up](https://supabase.com))

## Step-by-Step Setup

### 1. Clone and Navigate

```bash
git clone <your-repo-url>
cd codebase-rag-assistant
```

### 2. Setup Supabase

1. Create a new project at [Supabase](https://supabase.com)
2. The database tables are already created via migrations
3. Get your credentials from Project Settings > API:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`

### 3. Backend Setup

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env and add your Supabase credentials:
# SUPABASE_URL=your-supabase-url
# SUPABASE_ANON_KEY=your-supabase-anon-key
# JWT_SECRET=your-random-secret-key
# RAG_SERVICE_URL=http://localhost:8000
# PORT=3001

# Start the backend server
npm start
```

Backend should now be running on `http://localhost:3001`

### 4. RAG Service Setup

Open a new terminal:

```bash
# Navigate to RAG service
cd rag_service

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On macOS/Linux:
source venv/bin/activate
# On Windows:
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the RAG service
python run.py
```

RAG service should now be running on `http://localhost:8000`

### 5. Frontend Setup

Open a new terminal:

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Create environment file (optional, defaults work)
cp .env.example .env

# Start the frontend
npm run dev
```

Frontend should now be running on `http://localhost:5173`

## First Time Usage

1. Open your browser to `http://localhost:5173`
2. Click "Sign Up" to create an account
3. Enter your name, email, and password
4. After registration, you'll be logged in automatically
5. Click "Index New Repository"
6. Enter a GitHub repository URL (e.g., `https://github.com/username/repo`)
   - Note: The RAG service is currently a stub, so indexing won't actually process the code yet
7. Start asking questions in the chat interface

## Troubleshooting

### Backend won't start
- Check that port 3001 is available
- Verify Supabase credentials in `.env`
- Make sure you're in the `backend` directory

### RAG Service won't start
- Check that port 8000 is available
- Verify Python virtual environment is activated
- Make sure all dependencies are installed

### Frontend won't start
- Check that port 5173 is available
- Verify backend URL in `.env` (default: `http://localhost:3001/api`)
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`

### Authentication errors
- Verify `JWT_SECRET` is set in backend `.env`
- Check browser console for detailed error messages
- Try logging out and back in

## Next Steps

The RAG service is currently a stub implementation. To make it fully functional, you need to implement:

1. Code parsing using tree-sitter
2. Embedding generation using sentence-transformers
3. Vector indexing using FAISS
4. LLM integration using Ollama

See the main [README.md](./README.md) for detailed implementation guidance.

## Development Commands

### Backend
```bash
npm start        # Start backend server
npm run dev      # Start with auto-reload (if configured)
```

### Frontend
```bash
npm run dev      # Start dev server with hot reload
npm run build    # Build for production
npm run preview  # Preview production build
```

### RAG Service
```bash
python run.py    # Start with auto-reload
```

## Production Deployment

For production deployment:

1. Build frontend: `cd frontend && npm run build`
2. Serve frontend build using a static file server or CDN
3. Deploy backend to a Node.js hosting service (Heroku, Railway, etc.)
4. Deploy RAG service to a Python hosting service
5. Update environment variables for production URLs
6. Configure Supabase for production (RLS policies, backups)

## Support

For issues or questions, please:
- Check the [README.md](./README.md) for architecture details
- Review the code comments for implementation guidance
- Open an issue on GitHub

Happy coding!
