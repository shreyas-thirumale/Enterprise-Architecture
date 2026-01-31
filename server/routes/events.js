/**
 * Event Bus API Routes
 * 
 * Provides REST endpoints for event bus management and monitoring
 */

const express = require('express');
const { eventBus } = require('../lib/eventBus');

const router = express.Router();

// Example event listeners for demonstration
eventBus.on('user.created', async (event) => {
  console.log('Processing user.created event:', event.data);
  // Simulate some processing
  await new Promise(resolve => setTimeout(resolve, 100));
  console.log('User created event processed successfully');
});

eventBus.on('user.updated', async (event) => {
  console.log('Processing user.updated event:', event.data);
  // Simulate potential failure for testing
  if (event.data.shouldFail) {
    throw new Error('Simulated processing failure');
  }
  await new Promise(resolve => setTimeout(resolve, 100));
  console.log('User updated event processed successfully');
});

eventBus.on('note.created', async (event) => {
  console.log('Processing note.created event:', event.data);
  await new Promise(resolve => setTimeout(resolve, 50));
  console.log('Note created event processed successfully');
});

// Publish an event
router.post('/publish', async (req, res) => {
  try {
    const { eventType, data, eventId } = req.body;
    
    if (!eventType || !data) {
      return res.status(400).json({
        error: 'eventType and data are required'
      });
    }

    const result = await eventBus.publish(eventType, data, { eventId });
    
    res.status(200).json({
      success: true,
      result,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to publish event',
      message: error.message
    });
  }
});

// Get event bus statistics
router.get('/stats', (req, res) => {
  try {
    const stats = eventBus.getStats();
    
    res.status(200).json({
      success: true,
      stats,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to get stats',
      message: error.message
    });
  }
});

// Get dead letter queue
router.get('/dead-letter-queue', (req, res) => {
  try {
    const dlq = eventBus.getDeadLetterQueue();
    
    res.status(200).json({
      success: true,
      deadLetterQueue: dlq,
      count: dlq.length,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to get dead letter queue',
      message: error.message
    });
  }
});

// Reprocess dead letter queue
router.post('/dead-letter-queue/reprocess', async (req, res) => {
  try {
    const results = await eventBus.reprocessDeadLetterQueue();
    
    res.status(200).json({
      success: true,
      reprocessed: results.length,
      results,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to reprocess dead letter queue',
      message: error.message
    });
  }
});

// Test endpoint for demonstrating idempotency
router.post('/test/idempotency', async (req, res) => {
  try {
    const eventId = 'test-idempotency-' + Date.now();
    const eventData = { message: 'Testing idempotency', timestamp: new Date().toISOString() };
    
    // Publish the same event twice
    const result1 = await eventBus.publish('test.idempotency', eventData, { eventId });
    const result2 = await eventBus.publish('test.idempotency', eventData, { eventId });
    
    res.status(200).json({
      success: true,
      message: 'Idempotency test completed',
      firstPublish: result1,
      secondPublish: result2,
      explanation: 'Second publish should be marked as duplicate',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      error: 'Idempotency test failed',
      message: error.message
    });
  }
});

// Test endpoint for demonstrating retry and DLQ
router.post('/test/retry-dlq', async (req, res) => {
  try {
    const eventData = { 
      message: 'Testing retry and DLQ', 
      shouldFail: true,
      timestamp: new Date().toISOString() 
    };
    
    const result = await eventBus.publish('user.updated', eventData);
    
    res.status(200).json({
      success: true,
      message: 'Retry and DLQ test initiated',
      result,
      explanation: 'Event should fail and be sent to dead letter queue after retries',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      error: 'Retry and DLQ test failed',
      message: error.message
    });
  }
});

module.exports = router;