from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import os

app = FastAPI(title="Codebase RAG Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class IndexRequest(BaseModel):
    repo_id: str
    repo_url: Optional[str] = None
    repo_path: Optional[str] = None
    repo_type: str


class AskRequest(BaseModel):
    repo_id: str
    question: str
    model: str = "codellama:7b"
    k: int = 5


class CodeSnippet(BaseModel):
    file_path: str
    code: str
    line_start: int
    line_end: int
    score: float


class AskResponse(BaseModel):
    answer: str
    snippets: List[CodeSnippet]


@app.get("/")
async def root():
    return {"message": "Codebase RAG Service", "status": "running"}


@app.get("/health")
async def health():
    return {"status": "healthy"}


@app.post("/index")
async def index_repository(request: IndexRequest):
    """
    Index a repository (GitHub or local) for RAG retrieval.

    TODO: Implement the following steps:
    1. Clone/access the repository
       - For GitHub: Use GitPython to clone the repo
       - For local: Directly access the file system

    2. Parse code files using AST (Abstract Syntax Tree)
       - Use tree-sitter for multi-language support
       - Extract functions, classes, and methods
       - Parse Python: tree-sitter-python
       - Parse JavaScript/TypeScript: tree-sitter-javascript

    3. Chunk code intelligently
       - Extract function-level chunks with context
       - Include docstrings and comments
       - Preserve imports and class definitions

    4. Generate embeddings
       - Use sentence-transformers (e.g., 'all-MiniLM-L6-v2' or 'code-search-net')
       - Generate embeddings for each code chunk
       - Store metadata (file path, line numbers, function name)

    5. Build FAISS index
       - Create FAISS index for fast similarity search
       - Save index to disk with repo_id as identifier
       - Store chunk metadata separately

    6. Persist index
       - Save FAISS index to: ./indexes/{repo_id}/index.faiss
       - Save metadata to: ./indexes/{repo_id}/metadata.json
    """

    print(f"[STUB] Indexing repository: {request.repo_id}")
    print(f"[STUB] Type: {request.repo_type}")
    print(f"[STUB] URL/Path: {request.repo_url or request.repo_path}")

    return {
        "status": "success",
        "message": "Repository indexed (stub implementation)",
        "repo_id": request.repo_id,
        "files_indexed": 0,
        "chunks_created": 0,
        "note": "This is a stub. Implement actual indexing logic."
    }


@app.post("/ask", response_model=AskResponse)
async def ask_question(request: AskRequest):
    """
    Answer a question about the codebase using RAG.

    TODO: Implement the following steps:
    1. Load FAISS index
       - Load the index for the given repo_id
       - Load associated metadata

    2. Generate question embedding
       - Use the same embedding model as indexing
       - Convert user question to vector

    3. Retrieve relevant code snippets
       - Use FAISS to find top-k similar code chunks
       - Return k snippets (default: 5)
       - Include file paths, line numbers, and scores

    4. Re-rank results (optional but recommended)
       - Use cross-encoder for better relevance
       - Re-order snippets based on semantic similarity

    5. Build context prompt
       - Create a prompt with retrieved code snippets
       - Include file paths and line numbers for context
       - Format: "Based on the following code:\n\n[snippets]\n\nAnswer: [question]"

    6. Call Ollama LLM
       - Use local Ollama API (http://localhost:11434)
       - Models: codellama:7b, deepseek-coder
       - Send prompt and get response

    7. Return structured response
       - Answer from LLM
       - Retrieved code snippets with metadata
    """

    print(f"[STUB] Processing question for repo: {request.repo_id}")
    print(f"[STUB] Question: {request.question}")
    print(f"[STUB] Model: {request.model}, k: {request.k}")

    mock_snippets = [
        CodeSnippet(
            file_path="src/example.py",
            code="def example_function():\n    return 'Hello, World!'",
            line_start=10,
            line_end=12,
            score=0.95
        ),
        CodeSnippet(
            file_path="src/utils.py",
            code="class ExampleClass:\n    def __init__(self):\n        pass",
            line_start=5,
            line_end=8,
            score=0.87
        )
    ]

    mock_answer = (
        "This is a stub implementation. "
        "The actual RAG pipeline would retrieve relevant code snippets, "
        "then use a local LLM (via Ollama) to generate an answer based on the code context."
    )

    return AskResponse(
        answer=mock_answer,
        snippets=mock_snippets
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
