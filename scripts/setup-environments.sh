#!/bin/bash
# Setup script for environment isolation, secrets, and data masking

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if kubectl is available
if ! command -v kubectl &> /dev/null; then
    print_error "kubectl is not installed or not in PATH"
    exit 1
fi

# Check if cluster is accessible
if ! kubectl cluster-info &> /dev/null; then
    print_error "Cannot connect to Kubernetes cluster"
    exit 1
fi

print_status "Setting up environment isolation for Enterprise Architect..."

# Function to deploy environment
deploy_environment() {
    local env=$1
    local namespace=$2
    
    print_status "Deploying $env environment..."
    
    # Create namespace and network policies
    if [ "$env" == "production" ]; then
        kubectl apply -f k8s/client-deployment.yaml
        kubectl apply -f k8s/server-deployment.yaml
        kubectl apply -f k8s/networkpolicy-default-deny.yaml
        kubectl apply -f k8s/networkpolicy-allow-dns.yaml
        kubectl apply -f k8s/networkpolicy-allow-client-to-server.yaml
        kubectl apply -f k8s/networkpolicy-allow-client-egress-to-server.yaml
        kubectl apply -f k8s/networkpolicy-allow-health-checks.yaml
        kubectl apply -f k8s/networkpolicy-allow-ingress-to-client.yaml
    else
        kubectl apply -f "k8s/environments/${env}-namespace.yaml"
        kubectl apply -f "k8s/environments/${env}-deployment.yaml"
    fi
    
    # Deploy environment-specific secrets
    kubectl apply -f "k8s/environments/secrets-${env}.yaml"
    
    # Deploy environment configuration
    kubectl apply -f k8s/environments/environment-config.yaml
    
    print_success "$env environment deployed to namespace: $namespace"
}

# Function to verify environment
verify_environment() {
    local env=$1
    local namespace=$2
    
    print_status "Verifying $env environment..."
    
    # Check if namespace exists
    if ! kubectl get namespace "$namespace" &> /dev/null; then
        print_error "Namespace $namespace does not exist"
        return 1
    fi
    
    # Check deployments
    local deployments=$(kubectl get deployments -n "$namespace" --no-headers 2>/dev/null | wc -l)
    if [ "$deployments" -eq 0 ]; then
        print_warning "No deployments found in $namespace"
    else
        print_success "Found $deployments deployment(s) in $namespace"
    fi
    
    # Check services
    local services=$(kubectl get services -n "$namespace" --no-headers 2>/dev/null | wc -l)
    if [ "$services" -eq 0 ]; then
        print_warning "No services found in $namespace"
    else
        print_success "Found $services service(s) in $namespace"
        
        # Check if services are ClusterIP only for non-prod
        if [ "$env" != "production" ]; then
            local loadbalancers=$(kubectl get services -n "$namespace" -o jsonpath='{.items[?(@.spec.type=="LoadBalancer")].metadata.name}' 2>/dev/null)
            if [ -n "$loadbalancers" ]; then
                print_error "Found LoadBalancer services in non-production environment: $loadbalancers"
                return 1
            else
                print_success "All services are ClusterIP (private) in $env environment"
            fi
        fi
    fi
    
    # Check network policies
    local netpols=$(kubectl get networkpolicies -n "$namespace" --no-headers 2>/dev/null | wc -l)
    if [ "$netpols" -eq 0 ]; then
        print_warning "No network policies found in $namespace"
    else
        print_success "Found $netpols network policy(ies) in $namespace"
    fi
    
    # Check secrets
    local secrets=$(kubectl get secrets -n "$namespace" --no-headers 2>/dev/null | grep -v default-token | wc -l)
    if [ "$secrets" -eq 0 ]; then
        print_warning "No custom secrets found in $namespace"
    else
        print_success "Found $secrets custom secret(s) in $namespace"
    fi
    
    return 0
}

# Function to test data masking
test_data_masking() {
    local env=$1
    local namespace=$2
    
    if [ "$env" == "production" ]; then
        print_status "Skipping data masking test for production environment"
        return 0
    fi
    
    print_status "Testing data masking in $env environment..."
    
    # Port forward to server service
    local service_name="server-service-${env}"
    kubectl port-forward -n "$namespace" "service/$service_name" 4000:4000 &
    local pf_pid=$!
    
    # Wait for port forward to be ready
    sleep 5
    
    # Test health endpoint
    if curl -f -s http://localhost:4000/health > /dev/null; then
        print_success "Health endpoint accessible"
    else
        print_error "Health endpoint not accessible"
        kill $pf_pid 2>/dev/null || true
        return 1
    fi
    
    # Test data masking
    local response=$(curl -s http://localhost:4000/users 2>/dev/null || echo '{"dataMasked": false}')
    local data_masked=$(echo "$response" | jq -r '.dataMasked // false' 2>/dev/null || echo "false")
    
    if [ "$data_masked" == "true" ]; then
        print_success "Data masking is enabled in $env environment"
    else
        print_warning "Data masking may not be working in $env environment"
    fi
    
    # Clean up port forward
    kill $pf_pid 2>/dev/null || true
    
    return 0
}

# Main deployment logic
main() {
    local deploy_env=${1:-"all"}
    
    case $deploy_env in
        "dev"|"development")
            deploy_environment "dev" "enterprise-architect-dev"
            verify_environment "dev" "enterprise-architect-dev"
            test_data_masking "dev" "enterprise-architect-dev"
            ;;
        "test")
            deploy_environment "test" "enterprise-architect-test"
            verify_environment "test" "enterprise-architect-test"
            test_data_masking "test" "enterprise-architect-test"
            ;;
        "prod"|"production")
            deploy_environment "prod" "enterprise-architect"
            verify_environment "prod" "enterprise-architect"
            ;;
        "all")
            print_status "Deploying all environments..."
            
            # Deploy development
            deploy_environment "dev" "enterprise-architect-dev"
            verify_environment "dev" "enterprise-architect-dev"
            
            # Deploy test
            deploy_environment "test" "enterprise-architect-test"
            verify_environment "test" "enterprise-architect-test"
            
            # Deploy production
            deploy_environment "prod" "enterprise-architect"
            verify_environment "prod" "enterprise-architect"
            
            # Test data masking in non-prod environments
            test_data_masking "dev" "enterprise-architect-dev"
            test_data_masking "test" "enterprise-architect-test"
            ;;
        *)
            print_error "Invalid environment: $deploy_env"
            echo "Usage: $0 [dev|test|prod|all]"
            exit 1
            ;;
    esac
    
    print_success "Environment setup completed!"
    
    # Display access instructions
    echo ""
    print_status "Access Instructions:"
    echo ""
    
    if [ "$deploy_env" == "all" ] || [ "$deploy_env" == "dev" ] || [ "$deploy_env" == "development" ]; then
        echo "Development Environment:"
        echo "  kubectl port-forward -n enterprise-architect-dev service/client-service-dev 8080:80"
        echo "  Access at: http://localhost:8080"
        echo ""
    fi
    
    if [ "$deploy_env" == "all" ] || [ "$deploy_env" == "test" ]; then
        echo "Test Environment:"
        echo "  kubectl port-forward -n enterprise-architect-test service/client-service-test 8081:80"
        echo "  Access at: http://localhost:8081"
        echo ""
    fi
    
    if [ "$deploy_env" == "all" ] || [ "$deploy_env" == "prod" ] || [ "$deploy_env" == "production" ]; then
        echo "Production Environment:"
        echo "  Access via configured ingress: https://your-domain.com"
        echo ""
    fi
    
    print_warning "Remember to update secrets with real values before production use!"
}

# Run main function with all arguments
main "$@"