# 🎓 Academic Guide AI

An AI-powered learning assistant that helps students learn from uploaded notes, PDFs, and study materials using RAG (Retrieval-Augmented Generation) architecture.

![Design System: Lumina Academic](https://img.shields.io/badge/Design-Lumina%20Academic-cfbcff?style=for-the-badge)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?style=for-the-badge)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge)

## ✨ Features

- **AI Academic Chat** — RAG-powered Q&A from your uploaded study materials
- **PDF Upload & Processing** — Upload PDFs, DOCX, TXT, PPTX for AI indexing
- **Subject-wise Learning** — Organize materials by subject with progress tracking
- **Study Planner** — AI-generated study schedules with task management
- **Exam Preparation** — Auto-generated quizzes and flashcards from your content
- **Progress Dashboard** — Track study hours, scores, and learning streaks
- **Analytics** — Beautiful charts for study trends and performance
- **Chat History** — Persistent conversations with source citations

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Tailwind CSS, Vite |
| Backend | FastAPI (Python 3.11) |
| AI | OpenAI GPT-4, LangChain |
| Vector Store | ChromaDB |
| Architecture | RAG (Retrieval-Augmented Generation) |
| Design | Lumina Academic (Stitch) |
| Deployment | Docker, AWS ECS/ECR |

## 🚀 Quick Start (Docker Desktop)

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running
- OpenAI API key ([get one here](https://platform.openai.com/api-keys))

### 1. Clone & Configure

```bash
cd academic-guide-ai
cp .env.example .env
```

Edit `.env` and add your OpenAI API key:
```
OPENAI_API_KEY=sk-your-actual-key-here
```

### 2. Build & Run

```bash
docker compose up --build
```

### 3. Access

| Service | URL |
|---------|-----|
| 🌐 Frontend | http://localhost:3000 |
| 📡 API Docs | http://localhost:8000/api/docs |
| 🗄️ ChromaDB | http://localhost:8001 |

## 📁 Project Structure

```
academic-guide-ai/
├── frontend/                 # React + TypeScript + Tailwind
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/            # 9 application pages
│   │   ├── services/         # API client
│   │   └── types/            # TypeScript definitions
│   ├── Dockerfile            # Multi-stage build
│   └── nginx.conf            # SPA routing + API proxy
├── backend/                  # FastAPI + LangChain
│   ├── app/
│   │   ├── routers/          # API endpoints
│   │   ├── services/         # Business logic
│   │   ├── models/           # Pydantic schemas
│   │   └── utils/            # PDF processing
│   └── Dockerfile
├── aws/                      # AWS deployment configs
│   ├── ecs-task-definition.json
│   ├── deploy.sh
│   ├── ecr-push.sh
│   └── cloudwatch-config.json
├── docker-compose.yml
├── .env.example
└── README.md
```

## 🐳 Docker Services

| Container | Port | Description |
|-----------|------|-------------|
| `academic-guide-frontend` | 3000 | React app served by Nginx |
| `academic-guide-backend` | 8000 | FastAPI with LangChain |
| `academic-guide-chromadb` | 8001 | ChromaDB vector store |

## ☁️ AWS Deployment

### Prerequisites
- AWS CLI configured with appropriate permissions
- Docker installed locally

### Deploy to AWS ECS

```bash
# Set environment variables
export AWS_REGION=us-east-1
export AWS_ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
export VPC_ID=vpc-xxxxx
export SUBNET_IDS=subnet-xxx,subnet-yyy
export OPENAI_API_KEY=sk-your-key

# Push images to ECR
bash aws/ecr-push.sh

# Full deployment (creates cluster, ALB, service)
bash aws/deploy.sh
```

### Manual ECR Push Commands

```bash
# Login to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com

# Build images
docker build -t academic-guide-ai-frontend ./frontend
docker build -t academic-guide-ai-backend ./backend

# Tag images
docker tag academic-guide-ai-frontend:latest ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/academic-guide-ai-frontend:latest
docker tag academic-guide-ai-backend:latest ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/academic-guide-ai-backend:latest

# Push images
docker push ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/academic-guide-ai-frontend:latest
docker push ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/academic-guide-ai-backend:latest
```

## 🔒 Security

- ✅ API keys stored in environment variables (never hardcoded)
- ✅ AWS Secrets Manager integration for production
- ✅ CORS configured with explicit origins
- ✅ Nginx security headers (X-Frame-Options, XSS Protection)
- ✅ Docker secrets support
- ✅ ECR image scanning enabled

## 🎨 Design System — Lumina Academic

The UI follows the **Lumina Academic** design system generated in Stitch:
- **Background**: `#141218` (deep scholar midnight)
- **Primary**: `#cfbcff` (luminous lavender)
- **Glassmorphism**: Semi-transparent panels with backdrop blur
- **Typography**: Geist (headings) + Inter (body)
- **Animations**: Smooth cubic-bezier transitions, gradient text effects

## 📝 License

MIT License — Built for academic learning purposes.
