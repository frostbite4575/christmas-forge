// Routes for the Christmas Forge API endpoints
const express = require('express');
const router = express.Router();
const anthropicService = require('../services/anthropic.service');

/**
 * POST /api/forge
 * Generate gift suggestions for all recipients
 * 
 * Body should contain:
 * {
 *   recipients: Array of recipient profiles
 *   parameters: Shopping parameters
 * }
 */
router.post('/forge', async (req, res, next) => {
  try {
    console.log('\n🎁 New forge request received');
    
    // Validate request body
    const { recipients, parameters } = req.body;
    
    if (!recipients || !Array.isArray(recipients) || recipients.length === 0) {
      return res.status(400).json({
        error: 'Invalid request',
        message: 'Recipients array is required and must not be empty'
      });
    }

    if (!parameters) {
      return res.status(400).json({
        error: 'Invalid request',
        message: 'Shopping parameters are required'
      });
    }

    // Validate each recipient has required fields
    for (let i = 0; i < recipients.length; i++) {
      const recipient = recipients[i];
      if (!recipient.id || !recipient.name || !recipient.interests || !recipient.budget) {
        return res.status(400).json({
          error: 'Invalid recipient data',
          message: `Recipient at index ${i} is missing required fields (id, name, interests, budget)`
        });
      }
    }

    console.log(`📊 Processing ${recipients.length} recipient(s)`);
    console.log(`💰 Total budget: $${parameters.totalBudget}`);

    // Call the AI service to generate suggestions
    const result = await anthropicService.generateGiftSuggestions(recipients, parameters);

    console.log('✅ Successfully generated gift suggestions\n');

    // Return the result
    res.json(result);

  } catch (error) {
    console.error('❌ Error in /forge endpoint:', error.message);
    next(error);
  }
});

/**
 * POST /api/forge/regenerate
 * Regenerate a single gift suggestion for a specific recipient
 * 
 * Body should contain:
 * {
 *   recipient: Recipient profile object
 *   currentSuggestion: The current suggestion to replace
 *   parameters: Shopping parameters
 * }
 */
router.post('/forge/regenerate', async (req, res, next) => {
  try {
    console.log('\n🔄 Regenerate request received');

    const { recipient, currentSuggestion, parameters } = req.body;

    // Validate request
    if (!recipient || !currentSuggestion) {
      return res.status(400).json({
        error: 'Invalid request',
        message: 'Both recipient and currentSuggestion are required'
      });
    }

    console.log(`🔄 Regenerating for: ${recipient.name}`);

    // Generate a new suggestion
    const newSuggestion = await anthropicService.regenerateSingleSuggestion(
      recipient, 
      currentSuggestion, 
      parameters || {}
    );

    console.log('✅ Generated alternative suggestion\n');

    res.json(newSuggestion);

  } catch (error) {
    console.error('❌ Error in /regenerate endpoint:', error.message);
    next(error);
  }
});

/**
 * GET /api/test
 * Simple test endpoint to verify the API is working
 */
router.get('/test', (req, res) => {
  res.json({
    message: '🎄 Christmas Forge API is working!',
    timestamp: new Date().toISOString(),
    endpoints: {
      forge: 'POST /api/forge - Generate gift suggestions',
      regenerate: 'POST /api/forge/regenerate - Regenerate a single suggestion',
      test: 'GET /api/test - This endpoint'
    }
  });
});

module.exports = router;
