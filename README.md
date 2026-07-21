<div align="center">
  <div style="background: linear-gradient(135deg, #6366f1, #06b6d4); width: 80px; height: 80px; border-radius: 20px; display: flex; align-items: center; justify-content: center; margin-bottom: 20px;">
    <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
  </div>
  
  # InfraForge
  
  **Enterprise Cloud Infrastructure Automation Platform**
  
  [![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
  [![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
  [![Docker](https://img.shields.io/badge/Docker-2CA5E0?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
</div>

---

InfraForge is a state-of-the-art SaaS platform that enables engineering teams to provision cloud infrastructure, deploy applications, and monitor their environments from a unified, stunning dashboard.

## 🚀 Features

- **Multi-Tenant Architecture**: Organization and Project isolation with Role-Based Access Control (RBAC).
- **Infrastructure as Code (IaC)**: Auto-generates Terraform HCL configurations for AWS, GCP, and Azure resources.
- **Deployment Pipelines**: Visual CI/CD pipeline tracking with auto-rollback capabilities and real-time status.
- **Advanced Monitoring**: Real-time metrics visualization (CPU, Memory, Network) using Recharts.
- **Secrets Management**: AES-256 encryption at rest for environment variables and API keys.
- **Auto-Scaling Engine**: Configurable threshold rules with event tracking and historical logs.
- **Cost Analytics**: Intelligent cost breakdowns by project, resource type, and time.
- **AI Infrastructure Assistant**: Built-in chatbot for incident diagnosis and cost optimization recommendations.
- **Stunning Design**: Built with Tailwind CSS v4 featuring a dark-mode glassmorphism aesthetic.

## 🏗️ Architecture

The platform uses a modern layered architecture designed for extreme scalability:

- **Frontend**: Vite + React 19 + TypeScript + Tailwind v4 + React Query + Recharts.
- **Backend API**: Python + FastAPI + Pydantic + Uvicorn.
- **Database**: PostgreSQL (via SQLAlchemy + asyncpg).
- **Caching & Queues**: Redis.
- **Orchestration**: Docker Compose (Local) and Kubernetes (Production).

## 🏃‍♂️ Getting Started

### Prerequisites
- Docker and Docker Compose
- Node.js 20+

### Run with Docker (Recommended)
This will start the entire stack (PostgreSQL, Redis, Backend API, and Frontend Vite server).
```bash
docker compose up --build
```
- Frontend Dashboard: [http://localhost:5173](http://localhost:5173)
- Backend API Docs: [http://localhost:8000/docs](http://localhost:8000/docs)

### Run Locally (Development)
**Backend:**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python -m app.core.init_db
uvicorn app.main:app --reload
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

## 🔐 Security
- Passwords hashed using bcrypt.
- JWT authentication with access/refresh token rotation.
- Secrets are encrypted at rest using Fernet (AES-128 in CBC mode with HMAC authentication).
- Strictly typed API boundaries using Pydantic.

## 📚 Built as a Mentorship Project
This project was built to demonstrate advanced cloud architecture, DevOps practices, and frontend UI design. It serves as a comprehensive example of how to build production-grade enterprise software.
