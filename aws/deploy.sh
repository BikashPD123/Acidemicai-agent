#!/bin/bash
# ============================================================
# Academic Guide AI — Full AWS ECS Deployment Script
# Deploys to ECS Fargate with ALB, Security Groups, CloudWatch
# ============================================================

set -e

# ===== Configuration =====
AWS_REGION="${AWS_REGION:-us-east-1}"
AWS_ACCOUNT_ID="${AWS_ACCOUNT_ID:-$(aws sts get-caller-identity --query Account --output text)}"
ECR_REGISTRY="${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com"
CLUSTER_NAME="academic-guide-ai-cluster"
SERVICE_NAME="academic-guide-ai-service"
TASK_FAMILY="academic-guide-ai"
VPC_ID="${VPC_ID}"
SUBNET_IDS="${SUBNET_IDS}"  # Comma-separated
IMAGE_TAG="${IMAGE_TAG:-latest}"

echo "============================================"
echo "  Academic Guide AI — AWS ECS Deployment"
echo "============================================"

# ===== Step 1: Push Images to ECR =====
echo ""
echo "📦 Step 1: Pushing images to ECR..."
bash aws/ecr-push.sh

# ===== Step 2: Create CloudWatch Log Group =====
echo ""
echo "📊 Step 2: Creating CloudWatch log group..."
aws logs create-log-group \
  --log-group-name /ecs/academic-guide-ai \
  --region ${AWS_REGION} 2>/dev/null || echo "  Log group already exists"

aws logs put-retention-policy \
  --log-group-name /ecs/academic-guide-ai \
  --retention-in-days 30 \
  --region ${AWS_REGION}

echo "  ✅ Log group configured with 30-day retention"

# ===== Step 3: Store OpenAI API Key in Secrets Manager =====
echo ""
echo "🔐 Step 3: Storing secrets..."
if [ -n "${OPENAI_API_KEY}" ]; then
  aws secretsmanager create-secret \
    --name "academic-guide-ai/openai-api-key" \
    --secret-string "${OPENAI_API_KEY}" \
    --region ${AWS_REGION} 2>/dev/null || \
  aws secretsmanager update-secret \
    --secret-id "academic-guide-ai/openai-api-key" \
    --secret-string "${OPENAI_API_KEY}" \
    --region ${AWS_REGION}
  echo "  ✅ OpenAI API key stored in Secrets Manager"
else
  echo "  ⚠️  OPENAI_API_KEY not set. Set it before deploying."
fi

# ===== Step 4: Create Security Groups =====
echo ""
echo "🔒 Step 4: Creating security groups..."

# ALB Security Group
ALB_SG_ID=$(aws ec2 create-security-group \
  --group-name "academic-guide-ai-alb-sg" \
  --description "ALB Security Group for Academic Guide AI" \
  --vpc-id ${VPC_ID} \
  --region ${AWS_REGION} \
  --query 'GroupId' --output text 2>/dev/null || \
  aws ec2 describe-security-groups \
    --filters Name=group-name,Values="academic-guide-ai-alb-sg" \
    --query 'SecurityGroups[0].GroupId' --output text)

aws ec2 authorize-security-group-ingress \
  --group-id ${ALB_SG_ID} \
  --protocol tcp --port 80 --cidr 0.0.0.0/0 \
  --region ${AWS_REGION} 2>/dev/null || true

aws ec2 authorize-security-group-ingress \
  --group-id ${ALB_SG_ID} \
  --protocol tcp --port 443 --cidr 0.0.0.0/0 \
  --region ${AWS_REGION} 2>/dev/null || true

echo "  ✅ ALB SG: ${ALB_SG_ID}"

# ECS Task Security Group
TASK_SG_ID=$(aws ec2 create-security-group \
  --group-name "academic-guide-ai-task-sg" \
  --description "ECS Task Security Group for Academic Guide AI" \
  --vpc-id ${VPC_ID} \
  --region ${AWS_REGION} \
  --query 'GroupId' --output text 2>/dev/null || \
  aws ec2 describe-security-groups \
    --filters Name=group-name,Values="academic-guide-ai-task-sg" \
    --query 'SecurityGroups[0].GroupId' --output text)

aws ec2 authorize-security-group-ingress \
  --group-id ${TASK_SG_ID} \
  --protocol tcp --port 80 --source-group ${ALB_SG_ID} \
  --region ${AWS_REGION} 2>/dev/null || true

aws ec2 authorize-security-group-ingress \
  --group-id ${TASK_SG_ID} \
  --protocol tcp --port 8000 --source-group ${ALB_SG_ID} \
  --region ${AWS_REGION} 2>/dev/null || true

echo "  ✅ Task SG: ${TASK_SG_ID}"

# ===== Step 5: Create ECS Cluster =====
echo ""
echo "🏗️  Step 5: Creating ECS cluster..."
aws ecs create-cluster \
  --cluster-name ${CLUSTER_NAME} \
  --capacity-providers FARGATE \
  --default-capacity-provider-strategy capacityProvider=FARGATE,weight=1 \
  --region ${AWS_REGION} 2>/dev/null || echo "  Cluster already exists"

echo "  ✅ Cluster: ${CLUSTER_NAME}"

# ===== Step 6: Create Application Load Balancer =====
echo ""
echo "⚖️  Step 6: Creating Application Load Balancer..."

ALB_ARN=$(aws elbv2 create-load-balancer \
  --name "academic-guide-ai-alb" \
  --subnets $(echo ${SUBNET_IDS} | tr ',' ' ') \
  --security-groups ${ALB_SG_ID} \
  --scheme internet-facing \
  --type application \
  --region ${AWS_REGION} \
  --query 'LoadBalancers[0].LoadBalancerArn' --output text 2>/dev/null || \
  aws elbv2 describe-load-balancers \
    --names "academic-guide-ai-alb" \
    --query 'LoadBalancers[0].LoadBalancerArn' --output text)

echo "  ✅ ALB: ${ALB_ARN}"

# Create Target Group
TG_ARN=$(aws elbv2 create-target-group \
  --name "academic-guide-ai-tg" \
  --protocol HTTP \
  --port 80 \
  --vpc-id ${VPC_ID} \
  --target-type ip \
  --health-check-path "/" \
  --health-check-interval-seconds 30 \
  --region ${AWS_REGION} \
  --query 'TargetGroups[0].TargetGroupArn' --output text 2>/dev/null || \
  aws elbv2 describe-target-groups \
    --names "academic-guide-ai-tg" \
    --query 'TargetGroups[0].TargetGroupArn' --output text)

echo "  ✅ Target Group: ${TG_ARN}"

# Create Listener
aws elbv2 create-listener \
  --load-balancer-arn ${ALB_ARN} \
  --protocol HTTP \
  --port 80 \
  --default-actions Type=forward,TargetGroupArn=${TG_ARN} \
  --region ${AWS_REGION} 2>/dev/null || echo "  Listener already exists"

# ===== Step 7: Update Task Definition with real values =====
echo ""
echo "📝 Step 7: Registering task definition..."

# Replace placeholders in task definition
sed -e "s/ACCOUNT_ID/${AWS_ACCOUNT_ID}/g" \
    -e "s/REGION/${AWS_REGION}/g" \
    -e "s/EFS_FILE_SYSTEM_ID/${EFS_FILE_SYSTEM_ID:-fs-placeholder}/g" \
    aws/ecs-task-definition.json > /tmp/task-def.json

TASK_DEF_ARN=$(aws ecs register-task-definition \
  --cli-input-json file:///tmp/task-def.json \
  --region ${AWS_REGION} \
  --query 'taskDefinition.taskDefinitionArn' --output text)

echo "  ✅ Task Definition: ${TASK_DEF_ARN}"

# ===== Step 8: Create or Update ECS Service =====
echo ""
echo "🚀 Step 8: Deploying ECS service..."

aws ecs create-service \
  --cluster ${CLUSTER_NAME} \
  --service-name ${SERVICE_NAME} \
  --task-definition ${TASK_FAMILY} \
  --desired-count 1 \
  --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[$(echo ${SUBNET_IDS} | tr ',' ',')],securityGroups=[${TASK_SG_ID}],assignPublicIp=ENABLED}" \
  --load-balancers "targetGroupArn=${TG_ARN},containerName=frontend,containerPort=80" \
  --region ${AWS_REGION} 2>/dev/null || \
aws ecs update-service \
  --cluster ${CLUSTER_NAME} \
  --service ${SERVICE_NAME} \
  --task-definition ${TASK_FAMILY} \
  --force-new-deployment \
  --region ${AWS_REGION}

echo "  ✅ Service deployed!"

# ===== Step 9: Get ALB DNS =====
echo ""
ALB_DNS=$(aws elbv2 describe-load-balancers \
  --names "academic-guide-ai-alb" \
  --query 'LoadBalancers[0].DNSName' --output text \
  --region ${AWS_REGION})

echo "============================================"
echo "  ✅ Deployment Complete!"
echo "============================================"
echo ""
echo "  Application URL: http://${ALB_DNS}"
echo "  API Docs:        http://${ALB_DNS}/api/docs"
echo "  Cluster:         ${CLUSTER_NAME}"
echo "  Service:         ${SERVICE_NAME}"
echo ""
echo "  Monitor with:"
echo "    aws ecs describe-services --cluster ${CLUSTER_NAME} --services ${SERVICE_NAME}"
echo "    aws logs tail /ecs/academic-guide-ai --follow"
echo ""
