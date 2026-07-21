# InfraForge Backend

## FastAPI Backend for InfraForge Cloud Infrastructure Platform

### Setup

```bash
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Architecture

```
app/
├── api/          # Route handlers (Controllers)
├── core/         # Configuration, security, database
├── models/       # SQLAlchemy ORM models
├── schemas/      # Pydantic request/response schemas
├── services/     # Business logic
├── repositories/ # Database access
├── middleware/    # Custom middleware
└── workers/      # Background tasks
```
