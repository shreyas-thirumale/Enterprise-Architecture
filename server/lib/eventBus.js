/**
 * Simple Event Bus Implementation with Idempotency and Dead Letter Queue
 * 
 * This is a basic in-memory event bus for demonstration purposes.
 * In production, consider using Redis, RabbitMQ, or Apache Kafka.
 */

const EventEmitter = require('events');
const crypto = require('crypto');

class EventBus extends EventEmitter {
  constructor(options = {}) {
    super();
    this.maxRetries = options.maxRetries || 3;
    this.retryDelay = options.retryDelay || 1000;
    this.processedEvents = new Map(); // For idempotency
    this.deadLetterQueue = [];
    this.eventLog = [];
    
    // Clean up processed events older than 1 hour
    setInterval(() => {
      const oneHourAgo = Date.now() - (60 * 60 * 1000);
      for (const [eventId, timestamp] of this.processedEvents.entries()) {
        if (timestamp < oneHourAgo) {
          this.processedEvents.delete(eventId);
        }
      }
    }, 60 * 60 * 1000); // Run every hour
  }

  /**
   * Publish an event with idempotency support
   */
  async publish(eventType, data, options = {}) {
    const eventId = options.eventId || this.generateEventId(eventType, data);
    const event = {
      id: eventId,
      type: eventType,
      data: data,
      timestamp: new Date().toISOString(),
      retryCount: 0,
      ...options
    };

    // Check for idempotency
    if (this.processedEvents.has(eventId)) {
      console.log(`Event ${eventId} already processed, skipping`);
      return { success: true, duplicate: true, eventId };
    }

    // Log the event
    this.eventLog.push({
      ...event,
      action: 'published'
    });

    try {
      await this.processEvent(event);
      this.processedEvents.set(eventId, Date.now());
      return { success: true, eventId };
    } catch (error) {
      console.error(`Failed to process event ${eventId}:`, error);
      return { success: false, error: error.message, eventId };
    }
  }

  /**
   * Process an event with retry logic
   */
  async processEvent(event) {
    const listeners = this.listeners(event.type);
    
    if (listeners.length === 0) {
      console.warn(`No listeners for event type: ${event.type}`);
      return;
    }

    for (const listener of listeners) {
      await this.executeWithRetry(listener, event);
    }
  }

  /**
   * Execute listener with retry logic and dead letter queue
   */
  async executeWithRetry(listener, event) {
    let lastError;
    
    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      try {
        await listener(event);
        
        // Log successful processing
        this.eventLog.push({
          ...event,
          action: 'processed',
          attempt: attempt + 1
        });
        
        return; // Success
      } catch (error) {
        lastError = error;
        console.error(`Event ${event.id} failed on attempt ${attempt + 1}:`, error);
        
        if (attempt < this.maxRetries) {
          // Wait before retry
          await this.delay(this.retryDelay * Math.pow(2, attempt)); // Exponential backoff
        }
      }
    }

    // All retries failed, send to dead letter queue
    this.sendToDeadLetterQueue(event, lastError);
  }

  /**
   * Send failed event to dead letter queue
   */
  sendToDeadLetterQueue(event, error) {
    const dlqEntry = {
      ...event,
      failedAt: new Date().toISOString(),
      error: error.message,
      stack: error.stack
    };
    
    this.deadLetterQueue.push(dlqEntry);
    
    // Log DLQ entry
    this.eventLog.push({
      ...event,
      action: 'dead_letter_queued',
      error: error.message
    });
    
    console.error(`Event ${event.id} sent to dead letter queue after ${this.maxRetries} retries`);
    
    // Emit DLQ event for monitoring
    this.emit('deadLetterQueue', dlqEntry);
  }

  /**
   * Generate deterministic event ID for idempotency
   */
  generateEventId(eventType, data) {
    const content = JSON.stringify({ type: eventType, data });
    return crypto.createHash('sha256').update(content).digest('hex').substring(0, 16);
  }

  /**
   * Delay utility for retries
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Get dead letter queue entries
   */
  getDeadLetterQueue() {
    return [...this.deadLetterQueue];
  }

  /**
   * Get event processing statistics
   */
  getStats() {
    const stats = {
      totalEvents: this.eventLog.length,
      processedEvents: this.processedEvents.size,
      deadLetterQueueSize: this.deadLetterQueue.length,
      eventsByType: {},
      eventsByAction: {}
    };

    // Analyze event log
    for (const event of this.eventLog) {
      // Count by type
      stats.eventsByType[event.type] = (stats.eventsByType[event.type] || 0) + 1;
      
      // Count by action
      stats.eventsByAction[event.action] = (stats.eventsByAction[event.action] || 0) + 1;
    }

    return stats;
  }

  /**
   * Reprocess dead letter queue entries
   */
  async reprocessDeadLetterQueue() {
    const entries = [...this.deadLetterQueue];
    this.deadLetterQueue = [];
    
    const results = [];
    for (const entry of entries) {
      // Reset retry count for reprocessing
      entry.retryCount = 0;
      delete entry.failedAt;
      delete entry.error;
      delete entry.stack;
      
      const result = await this.publish(entry.type, entry.data, { eventId: entry.id });
      results.push({ eventId: entry.id, result });
    }
    
    return results;
  }

  /**
   * Clear processed events cache (for testing)
   */
  clearProcessedEvents() {
    this.processedEvents.clear();
  }

  /**
   * Clear event log (for testing)
   */
  clearEventLog() {
    this.eventLog = [];
  }
}

// Singleton instance
const eventBus = new EventBus({
  maxRetries: 3,
  retryDelay: 1000
});

module.exports = {
  EventBus,
  eventBus
};