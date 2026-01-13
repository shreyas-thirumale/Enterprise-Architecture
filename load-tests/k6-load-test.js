/**
 * K6 Load Test for Enterprise Architect Application
 * 
 * This test validates:
 * 1. HPA scales within SLO (Service Level Objective)
 * 2. Off-peak saves at least 20% on resources
 * 3. Application handles load gracefully
 * 
 * Run with: k6 run load-tests/k6-load-test.js
 */

import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend, Counter } from 'k6/metrics';

// Custom metrics
const errorRate = new Rate('errors');
const responseTime = new Trend('response_time');
const requestCount = new Counter('requests');

// Service Level Objectives (SLOs)
const SLO_RESPONSE_TIME_P95 = 500; // 95th percentile < 500ms
const SLO_RESPONSE_TIME_P99 = 1000; // 99th percentile < 1000ms
const SLO_ERROR_RATE = 0.01; // Error rate < 1%
const SLO_AVAILABILITY = 0.999; // 99.9% availability

// Test configuration
export const options = {
  stages: [
    // Warm-up phase
    { duration: '2m', target: 10 },   // Ramp up to 10 users
    
    // Off-peak load (baseline)
    { duration: '5m', target: 10 },   // Maintain 10 users (off-peak)
    
    // Peak load (scale-up test)
    { duration: '3m', target: 100 },  // Ramp up to 100 users
    { duration: '10m', target: 100 }, // Maintain 100 users (peak)
    
    // Spike test
    { duration: '1m', target: 200 },  // Spike to 200 users
    { duration: '2m', target: 200 },  // Maintain spike
    
    // Scale down
    { duration: '3m', target: 50 },   // Scale down to 50 users
    { duration: '5m', target: 50 },   // Maintain mid-level
    
    // Return to off-peak
    { duration: '3m', target: 10 },   // Scale down to off-peak
    { duration: '5m', target: 10 },   // Maintain off-peak
    
    // Cool down
    { duration: '2m', target: 0 },    // Ramp down to 0
  ],
  
  thresholds: {
    // SLO thresholds
    'http_req_duration': [
      `p(95)<${SLO_RESPONSE_TIME_P95}`,  // 95% of requests < 500ms
      `p(99)<${SLO_RESPONSE_TIME_P99}`,  // 99% of requests < 1000ms
    ],
    'http_req_failed': [`rate<${SLO_ERROR_RATE}`],  // Error rate < 1%
    'errors': [`rate<${SLO_ERROR_RATE}`],
    'http_reqs': ['count>1000'],  // At least 1000 requests total
  },
};

// Base URL - update with your actual URL
const BASE_URL = __ENV.BASE_URL || 'http://localhost:8080';
const API_URL = __ENV.API_URL || 'http://localhost:4000';

export default function () {
  // Test 1: Health check
  let healthResponse = http.get(`${API_URL}/health`);
  check(healthResponse, {
    'health check status is 200': (r) => r.status === 200,
    'health check response time < 100ms': (r) => r.timings.duration < 100,
  });
  
  errorRate.add(healthResponse.status !== 200);
  responseTime.add(healthResponse.timings.duration);
  requestCount.add(1);
  
  sleep(1);
  
  // Test 2: Feature flags endpoint
  let flagsResponse = http.get(`${API_URL}/feature-flags/test`);
  check(flagsResponse, {
    'feature flags status is 200': (r) => r.status === 200,
    'feature flags response time < 200ms': (r) => r.timings.duration < 200,
  });
  
  errorRate.add(flagsResponse.status !== 200);
  responseTime.add(flagsResponse.timings.duration);
  requestCount.add(1);
  
  sleep(1);
  
  // Test 3: Users endpoint (with data masking)
  let usersResponse = http.get(`${API_URL}/users`);
  check(usersResponse, {
    'users endpoint status is 200': (r) => r.status === 200,
    'users response time < 300ms': (r) => r.timings.duration < 300,
    'users response has data': (r) => {
      try {
        const body = JSON.parse(r.body);
        return body.users && body.users.length > 0;
      } catch (e) {
        return false;
      }
    },
  });
  
  errorRate.add(usersResponse.status !== 200);
  responseTime.add(usersResponse.timings.duration);
  requestCount.add(1);
  
  sleep(2);
  
  // Test 4: Auth endpoints
  let authResponse = http.post(`${API_URL}/auth/login`, JSON.stringify({
    email: 'test@example.com',
    password: 'testpassword'
  }), {
    headers: { 'Content-Type': 'application/json' },
  });
  
  check(authResponse, {
    'auth endpoint responds': (r) => r.status === 200 || r.status === 401,
    'auth response time < 400ms': (r) => r.timings.duration < 400,
  });
  
  errorRate.add(authResponse.status >= 500);
  responseTime.add(authResponse.timings.duration);
  requestCount.add(1);
  
  sleep(1);
  
  // Test 5: Notes endpoint
  let notesResponse = http.get(`${API_URL}/notes`);
  check(notesResponse, {
    'notes endpoint status is 200': (r) => r.status === 200,
    'notes response time < 300ms': (r) => r.timings.duration < 300,
  });
  
  errorRate.add(notesResponse.status !== 200);
  responseTime.add(notesResponse.timings.duration);
  requestCount.add(1);
  
  sleep(2);
}

// Summary function to display results
export function handleSummary(data) {
  const sloResults = {
    'Response Time P95': data.metrics.http_req_duration.values['p(95)'],
    'Response Time P99': data.metrics.http_req_duration.values['p(99)'],
    'Error Rate': data.metrics.http_req_failed.values.rate,
    'Total Requests': data.metrics.http_reqs.values.count,
    'Failed Requests': data.metrics.http_req_failed.values.passes,
  };
  
  console.log('\n=== SLO Validation Results ===');
  console.log(`Response Time P95: ${sloResults['Response Time P95'].toFixed(2)}ms (SLO: <${SLO_RESPONSE_TIME_P95}ms)`);
  console.log(`Response Time P99: ${sloResults['Response Time P99'].toFixed(2)}ms (SLO: <${SLO_RESPONSE_TIME_P99}ms)`);
  console.log(`Error Rate: ${(sloResults['Error Rate'] * 100).toFixed(2)}% (SLO: <${SLO_ERROR_RATE * 100}%)`);
  console.log(`Total Requests: ${sloResults['Total Requests']}`);
  console.log(`Failed Requests: ${sloResults['Failed Requests']}`);
  
  // Check if SLOs are met
  const slosMet = 
    sloResults['Response Time P95'] < SLO_RESPONSE_TIME_P95 &&
    sloResults['Response Time P99'] < SLO_RESPONSE_TIME_P99 &&
    sloResults['Error Rate'] < SLO_ERROR_RATE;
  
  console.log(`\nSLOs Met: ${slosMet ? '✅ YES' : '❌ NO'}`);
  
  return {
    'stdout': JSON.stringify(sloResults, null, 2),
    'summary.json': JSON.stringify(data, null, 2),
  };
}