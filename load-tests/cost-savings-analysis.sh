#!/bin/bash
# Cost Savings Analysis Script
# Monitors HPA behavior and calculates cost savings

set -e

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

# Configuration
NAMESPACE="${NAMESPACE:-enterprise-architect}"
DEPLOYMENTS=("client" "server" "oauth2-proxy")
MONITORING_DURATION="${MONITORING_DURATION:-3600}"  # 1 hour default
SAMPLE_INTERVAL="${SAMPLE_INTERVAL:-60}"  # 1 minute

echo -e "${BLUE}=== HPA Cost Savings Analysis ===${NC}"
echo "Namespace: $NAMESPACE"
echo "Deployments: ${DEPLOYMENTS[@]}"
echo "Monitoring Duration: ${MONITORING_DURATION}s ($(($MONITORING_DURATION / 60)) minutes)"
echo "Sample Interval: ${SAMPLE_INTERVAL}s"
echo ""

# Check if kubectl is available
if ! command -v kubectl &> /dev/null; then
    echo -e "${RED}Error: kubectl not found${NC}"
    exit 1
fi

# Check if HPA exists
echo -e "${BLUE}Checking HPA configuration...${NC}"
for deployment in "${DEPLOYMENTS[@]}"; do
    if kubectl get hpa "${deployment}-hpa" -n "$NAMESPACE" &> /dev/null; then
        echo -e "${GREEN}✓${NC} HPA found for $deployment"
    else
        echo -e "${RED}✗${NC} HPA not found for $deployment"
    fi
done
echo ""

# Initialize tracking
declare -A baseline_replicas
declare -A min_replicas
declare -A max_replicas
declare -A total_pod_hours
declare -A samples_count

# Get baseline (current replicas)
echo -e "${BLUE}Recording baseline...${NC}"
for deployment in "${DEPLOYMENTS[@]}"; do
    replicas=$(kubectl get deployment "$deployment" -n "$NAMESPACE" -o jsonpath='{.spec.replicas}' 2>/dev/null || echo "0")
    baseline_replicas[$deployment]=$replicas
    min_replicas[$deployment]=$replicas
    max_replicas[$deployment]=$replicas
    total_pod_hours[$deployment]=0
    samples_count[$deployment]=0
    echo "  $deployment: $replicas replicas"
done
echo ""

# Monitor pod counts over time
echo -e "${BLUE}Monitoring pod counts (this will take ${MONITORING_DURATION}s)...${NC}"
echo "Press Ctrl+C to stop early"
echo ""

start_time=$(date +%s)
end_time=$((start_time + MONITORING_DURATION))

while [ $(date +%s) -lt $end_time ]; do
    current_time=$(date +%s)
    elapsed=$((current_time - start_time))
    remaining=$((end_time - current_time))
    
    echo -ne "\rElapsed: ${elapsed}s | Remaining: ${remaining}s | "
    
    for deployment in "${DEPLOYMENTS[@]}"; do
        # Get current replica count
        replicas=$(kubectl get deployment "$deployment" -n "$NAMESPACE" -o jsonpath='{.status.replicas}' 2>/dev/null || echo "0")
        
        # Update statistics
        if [ "$replicas" -lt "${min_replicas[$deployment]}" ]; then
            min_replicas[$deployment]=$replicas
        fi
        if [ "$replicas" -gt "${max_replicas[$deployment]}" ]; then
            max_replicas[$deployment]=$replicas
        fi
        
        # Accumulate pod-hours
        pod_seconds=$((replicas * SAMPLE_INTERVAL))
        total_pod_hours[$deployment]=$((${total_pod_hours[$deployment]} + pod_seconds))
        samples_count[$deployment]=$((${samples_count[$deployment]} + 1))
        
        echo -ne "$deployment:$replicas "
    done
    
    sleep $SAMPLE_INTERVAL
done

echo -e "\n"

# Calculate results
echo -e "${BLUE}=== Cost Savings Analysis Results ===${NC}"
echo ""

total_savings_percent=0
deployments_with_savings=0

for deployment in "${DEPLOYMENTS[@]}"; do
    baseline=${baseline_replicas[$deployment]}
    min=${min_replicas[$deployment]}
    max=${max_replicas[$deployment]}
    samples=${samples_count[$deployment]}
    
    # Calculate average replicas
    total_seconds=$((samples * SAMPLE_INTERVAL))
    avg_replicas=$(echo "scale=2; ${total_pod_hours[$deployment]} / $total_seconds" | bc)
    
    # Calculate cost savings (comparing average to baseline)
    if [ "$baseline" -gt 0 ]; then
        savings_percent=$(echo "scale=2; (($baseline - $avg_replicas) / $baseline) * 100" | bc)
    else
        savings_percent=0
    fi
    
    echo -e "${YELLOW}$deployment:${NC}"
    echo "  Baseline Replicas: $baseline"
    echo "  Min Replicas: $min"
    echo "  Max Replicas: $max"
    echo "  Average Replicas: $avg_replicas"
    echo "  Cost Savings: ${savings_percent}%"
    
    if (( $(echo "$savings_percent >= 20" | bc -l) )); then
        echo -e "  Status: ${GREEN}✓ Meets 20% savings target${NC}"
        deployments_with_savings=$((deployments_with_savings + 1))
    else
        echo -e "  Status: ${RED}✗ Below 20% savings target${NC}"
    fi
    echo ""
    
    total_savings_percent=$(echo "$total_savings_percent + $savings_percent" | bc)
done

# Overall summary
avg_savings=$(echo "scale=2; $total_savings_percent / ${#DEPLOYMENTS[@]}" | bc)

echo -e "${BLUE}=== Summary ===${NC}"
echo "Total Deployments: ${#DEPLOYMENTS[@]}"
echo "Deployments Meeting 20% Savings: $deployments_with_savings"
echo "Average Cost Savings: ${avg_savings}%"
echo ""

if [ "$deployments_with_savings" -ge 3 ]; then
    echo -e "${GREEN}✓ SUCCESS: At least 3 apps achieve 20%+ cost savings${NC}"
    exit 0
else
    echo -e "${RED}✗ FAIL: Only $deployments_with_savings apps achieve 20%+ cost savings (need 3)${NC}"
    exit 1
fi