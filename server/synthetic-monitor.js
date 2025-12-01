#!/usr/bin/env node

/**
 * Synthetic Monitoring Script
 * 
 * This script performs health checks against staging and production environments
 * to verify the happy path is working correctly.
 * 
 * Usage:
 *   STAGING_HEALTHCHECK_URL=https://staging.example.com/health node synthetic-monitor.js
 *   PROD_HEALTHCHECK_URL=https://prod.example.com/health node synthetic-monitor.js
 * 
 * Exit codes:
 *   0 - All health checks passed
 *   1 - One or more health checks failed
 */

const https = require('https');
const http = require('http');

/**
 * Perform a health check against a URL
 * 
 * @param {string} url - The URL to check
 * @param {string} environment - Environment name (for logging)
 * @returns {Promise<{success: boolean, responseTime: number, statusCode: number, error: string}>}
 */
async function checkHealth(url, environment) {
  const startTime = Date.now();
  
  return new Promise((resolve) => {
   
    const urlObj = new URL(url);
    const client = urlObj.protocol === 'https:' ? https : http;
    
   
    const request = client.get(url, {
      timeout: 5000, 
      headers: {
        'User-Agent': 'Synthetic-Monitor/1.0'
      }
    }, (response) => {
      const responseTime = Date.now() - startTime;
      let data = '';
      
      
      response.on('data', (chunk) => {
        data += chunk;
      });
      
      response.on('end', () => {
        const statusCode = response.statusCode;
        const success = statusCode === 200;
        
        if (success) {
          console.log(`[${environment}] ✓ Health check passed - Status: ${statusCode}, Response time: ${responseTime}ms`);
        } else {
          console.error(`[${environment}] ✗ Health check failed - Status: ${statusCode}, Response time: ${responseTime}ms`);
        }
        
        resolve({
          success,
          responseTime,
          statusCode,
          error: success ? null : `HTTP ${statusCode}`
        });
      });
    });
    
   
    request.on('error', (error) => {
      const responseTime = Date.now() - startTime;
      const errorMessage = error.code === 'ECONNREFUSED' 
        ? 'Connection refused' 
        : error.code === 'ETIMEDOUT' 
        ? 'Timeout after 5 seconds'
        : error.message;
      
      console.error(`[${environment}] ✗ Health check failed - ${errorMessage}, Response time: ${responseTime}ms`);
      
      resolve({
        success: false,
        responseTime,
        statusCode: null,
        error: errorMessage
      });
    });
    
  
    request.on('timeout', () => {
      request.destroy();
      const responseTime = Date.now() - startTime;
      console.error(`[${environment}] ✗ Health check failed - Timeout after 5 seconds, Response time: ${responseTime}ms`);
      
      resolve({
        success: false,
        responseTime,
        statusCode: null,
        error: 'Timeout after 5 seconds'
      });
    });
  });
}


async function main() {
  const stagingUrl = process.env.STAGING_HEALTHCHECK_URL;
  const prodUrl = process.env.PROD_HEALTHCHECK_URL;
  
  console.log('='.repeat(60));
  console.log('Synthetic Monitoring - Happy Path Health Check');
  console.log('='.repeat(60));
  console.log(`Timestamp: ${new Date().toISOString()}\n`);
  
  const results = [];
  let overallSuccess = true;
  
 
  if (stagingUrl) {
    console.log(`Checking staging: ${stagingUrl}`);
    const result = await checkHealth(stagingUrl, 'STAGING');
    result.environment = 'STAGING';
    result.url = stagingUrl;
    results.push(result);
    if (!result.success) {
      overallSuccess = false;
    }
    console.log('');
  } else {
    console.warn('[WARNING] STAGING_HEALTHCHECK_URL not set - skipping staging check\n');
  }
  
  
  if (prodUrl) {
    console.log(`Checking production: ${prodUrl}`);
    const result = await checkHealth(prodUrl, 'PRODUCTION');
    result.environment = 'PRODUCTION';
    result.url = prodUrl;
    results.push(result);
    if (!result.success) {
      overallSuccess = false;
    }
    console.log(''); 
  } else {
    console.warn('[WARNING] PROD_HEALTHCHECK_URL not set - skipping production check\n');
  }
  
 
  console.log('='.repeat(60));
  console.log('Summary:');
  console.log('='.repeat(60));
  
  results.forEach((result) => {
    const status = result.success ? '✓ PASS' : '✗ FAIL';
    const responseTime = result.responseTime !== undefined ? `${result.responseTime}ms` : 'N/A';
    const statusCode = result.statusCode !== null ? result.statusCode : 'N/A';
    const error = result.error || 'None';
    
    console.log(`${result.environment}: ${status} | Status: ${statusCode} | Response time: ${responseTime} | Error: ${error}`);
  });
  
  console.log('='.repeat(60));
  
  if (overallSuccess && results.length > 0) {
    console.log('Result: All health checks passed ✓');
    process.exit(0);
  } else if (results.length === 0) {
    console.error('Result: No health checks performed (URLs not configured)');
    process.exit(1);
  } else {
    console.error('Result: One or more health checks failed ✗');
    process.exit(1);
  }
}


main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});

