#!/bin/bash
# ============================================================
# Academic Guide AI — ECR Push Script
# Build, tag, and push Docker images to Amazon ECR
# ============================================================

set -e

# ===== Configuration =====
AWS_REGION="${AWS_REGION:-us-east-1}"
AWS_ACCOUNT_ID="${AWS_ACCOUNT_ID:-$(aws sts get-caller-identity --query Account --output text)}"
ECR_REGISTRY="${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com"
IMAGE_TAG="${IMAGE_TAG:-latest}"

FRONTEND_REPO="academic-guide-ai-frontend"
BACKEND_REPO="academic-guide-ai-backend"

echo "============================================"
echo "  Academic Guide AI — ECR Push"
echo "============================================"
echo "  Region:    ${AWS_REGION}"
echo "  Account:   ${AWS_ACCOUNT_ID}"
echo "  Registry:  ${ECR_REGISTRY}"
echo "  Tag:       ${IMAGE_TAG}"
echo "============================================"

# ===== Step 1: Authenticate Docker with ECR =====
echo ""
echo "🔐 Authenticating with ECR..."
aws ecr get-login-password --region ${AWS_REGION} | \
  docker login --username AWS --password-stdin ${ECR_REGISTRY}

# ===== Step 2: Create ECR Repositories (if they don't exist) =====
echo ""
echo "📦 Creating ECR repositories..."

for REPO in ${FRONTEND_REPO} ${BACKEND_REPO}; do
  aws ecr describe-repositories --repository-names ${REPO} --region ${AWS_REGION} 2>/dev/null || \
  aws ecr create-repository \
    --repository-name ${REPO} \
    --region ${AWS_REGION} \
    --image-scanning-configuration scanOnPush=true \
    --encryption-configuration encryptionType=AES256
  echo "  ✅ ${REPO}"
done

# ===== Step 3: Build Docker Images =====
echo ""
echo "🔨 Building Docker images..."

echo "  Building frontend..."
docker build -t ${FRONTEND_REPO}:${IMAGE_TAG} ./frontend

echo "  Building backend..."
docker build -t ${BACKEND_REPO}:${IMAGE_TAG} ./backend

# ===== Step 4: Tag Images =====
echo ""
echo "🏷️  Tagging images..."

docker tag ${FRONTEND_REPO}:${IMAGE_TAG} ${ECR_REGISTRY}/${FRONTEND_REPO}:${IMAGE_TAG}
docker tag ${BACKEND_REPO}:${IMAGE_TAG} ${ECR_REGISTRY}/${BACKEND_REPO}:${IMAGE_TAG}

# Also tag with git commit hash if available
GIT_HASH=$(git rev-parse --short HEAD 2>/dev/null || echo "unknown")
docker tag ${FRONTEND_REPO}:${IMAGE_TAG} ${ECR_REGISTRY}/${FRONTEND_REPO}:${GIT_HASH}
docker tag ${BACKEND_REPO}:${IMAGE_TAG} ${ECR_REGISTRY}/${BACKEND_REPO}:${GIT_HASH}

echo "  ✅ Tagged with: ${IMAGE_TAG}, ${GIT_HASH}"

# ===== Step 5: Push Images =====
echo ""
echo "🚀 Pushing images to ECR..."

docker push ${ECR_REGISTRY}/${FRONTEND_REPO}:${IMAGE_TAG}
docker push ${ECR_REGISTRY}/${FRONTEND_REPO}:${GIT_HASH}
echo "  ✅ Frontend pushed"

docker push ${ECR_REGISTRY}/${BACKEND_REPO}:${IMAGE_TAG}
docker push ${ECR_REGISTRY}/${BACKEND_REPO}:${GIT_HASH}
echo "  ✅ Backend pushed"

echo ""
echo "============================================"
echo "  ✅ All images pushed to ECR successfully!"
echo "============================================"
echo ""
echo "Frontend: ${ECR_REGISTRY}/${FRONTEND_REPO}:${IMAGE_TAG}"
echo "Backend:  ${ECR_REGISTRY}/${BACKEND_REPO}:${IMAGE_TAG}"
