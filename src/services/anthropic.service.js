// Service for interacting with Anthropic's Claude AI
const Anthropic = require('@anthropic-ai/sdk');

class AnthropicService {
  constructor() {
    // Initialize the Anthropic client
    this.client = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY
    });
    
    this.model = 'claude-sonnet-4-20250514'; // Using Claude Sonnet 4.5
  }

  /**
   * Build a detailed prompt for the AI to generate gift suggestions
   */
  buildGiftPrompt(recipients, parameters) {
    // Create recipient descriptions
    const recipientDescriptions = recipients.map(recipient => `
📋 ${recipient.name} (${recipient.relationship})
   • Age: ${recipient.age || 'Not specified'}
   • Budget: $${recipient.budget}
   • Interests: ${recipient.interests.join(', ')}
   ${recipient.preferences ? `• Preferences: ${recipient.preferences}` : ''}
   ${recipient.restrictions ? `• Restrictions/Dislikes: ${recipient.restrictions}` : ''}
`).join('\n');

    // Build the complete prompt
    const prompt = `You are an expert gift recommendation AI. Your job is to find the PERFECT Christmas gift for each person based on their profile.

🎄 RECIPIENTS:
${recipientDescriptions}

🛍️ SHOPPING PARAMETERS:
• Total Budget: $${parameters.totalBudget}
• Preferred Stores: ${parameters.storePreferences?.join(', ') || 'Any'}
• Shipping Preference: ${parameters.shippingPreference}
• Gift Wrapping Preferred: ${parameters.giftWrappingPreferred ? 'Yes' : 'No'}

📝 INSTRUCTIONS:
1. For EACH recipient, suggest ONE perfect gift that matches their interests and budget
2. Be creative and thoughtful - consider their age, relationship, and specific interests
3. Stay within each person's individual budget (but you can go slightly under)
4. Choose gifts that are actually available at the preferred stores
5. Provide realistic pricing and product information

⚠️ CRITICAL: Return ONLY valid JSON. No markdown, no backticks, no explanations. Just pure JSON.

Use this EXACT format:
{
  "suggestions": [
    {
      "recipientId": "exact ID from the recipient",
      "recipientName": "recipient's name",
      "productName": "Specific product name",
      "description": "Brief 1-2 sentence description",
      "price": 49.99,
      "store": "Store name from preferred list",
      "productUrl": "https://example.com/product (realistic URL)",
      "imageUrl": "https://via.placeholder.com/300",
      "shippingInfo": "Shipping details (e.g., 'Free 2-day shipping', 'Standard shipping')",
      "inStock": true,
      "reasoning": "Why this gift perfectly matches their interests and personality"
    }
  ],
  "totalCost": 150.00,
  "budgetRemaining": 350.00,
  "summary": "A warm, personalized summary about the gift selections and any shopping tips"
}

IMPORTANT RULES:
- Each suggestion MUST have a recipientId that matches the input recipient's id
- Prices should be realistic for the products
- Make sure totalCost equals the sum of all suggestion prices
- Make sure budgetRemaining equals totalBudget minus totalCost
- The reasoning should be personal and specific to that recipient
- Product names should be specific (not generic like "A book" but "The Midnight Library by Matt Haig")

Return ONLY the JSON object. Nothing else.`;

    return prompt;
  }

  /**
   * Generate gift suggestions using Claude AI
   */
  async generateGiftSuggestions(recipients, parameters) {
    try {
      console.log('🤖 Calling Claude AI for gift suggestions...');
      
      const prompt = this.buildGiftPrompt(recipients, parameters);
      
      // Call the Anthropic API
      const message = await this.client.messages.create({
        model: this.model,
        max_tokens: 4096,
        temperature: 0.7, // Balanced creativity
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ]
      });

      // Extract the AI's response
      const aiResponse = message.content[0].text;
      console.log('✅ Received response from Claude AI');

      // Parse the JSON response
      let giftData;
      try {
        // Try to parse the response as JSON
        giftData = JSON.parse(aiResponse);
      } catch (parseError) {
        // If JSON parsing fails, try to extract JSON from markdown
        console.warn('⚠️  Response was not pure JSON, attempting to extract...');
        const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          giftData = JSON.parse(jsonMatch[0]);
        } else {
          throw new Error('Could not parse AI response as JSON');
        }
      }

      // Add unique IDs to each suggestion (in case AI didn't provide them)
      giftData.suggestions = giftData.suggestions.map(suggestion => ({
        id: this.generateId(),
        liked: undefined,
        purchased: false,
        ...suggestion
      }));

      // Add metadata
      giftData.id = this.generateId();
      giftData.timestamp = new Date().toISOString();

      return giftData;

    } catch (error) {
      console.error('❌ Error calling Anthropic API:', error.message);
      
      // Provide helpful error messages
      if (error.message.includes('api_key')) {
        throw new Error('Invalid or missing Anthropic API key. Check your .env file.');
      } else if (error.message.includes('rate_limit')) {
        throw new Error('API rate limit exceeded. Please try again in a moment.');
      } else if (error.message.includes('parse')) {
        throw new Error('AI returned invalid data format. Please try again.');
      }
      
      throw error;
    }
  }

  /**
   * Regenerate a single gift suggestion for a recipient
   */
  async regenerateSingleSuggestion(recipient, currentSuggestion, parameters) {
    try {
      console.log(`🔄 Regenerating suggestion for ${recipient.name}...`);

      const prompt = `You are a gift recommendation expert. A previous suggestion didn't work out, so provide an ALTERNATIVE gift.

RECIPIENT:
Name: ${recipient.name} (${recipient.relationship})
Age: ${recipient.age || 'Not specified'}
Budget: $${recipient.budget}
Interests: ${recipient.interests.join(', ')}
${recipient.preferences ? `Preferences: ${recipient.preferences}` : ''}
${recipient.restrictions ? `Restrictions: ${recipient.restrictions}` : ''}

PREVIOUS SUGGESTION (don't suggest this again):
${currentSuggestion.productName}

SHOPPING PARAMETERS:
Preferred Stores: ${parameters.storePreferences?.join(', ') || 'Any'}
Shipping Preference: ${parameters.shippingPreference}

Provide ONE alternative gift suggestion. Return ONLY valid JSON in this format:
{
  "recipientId": "${recipient.id}",
  "recipientName": "${recipient.name}",
  "productName": "Specific product name",
  "description": "Brief description",
  "price": 49.99,
  "store": "Store name",
  "productUrl": "https://example.com/product",
  "imageUrl": "https://via.placeholder.com/300",
  "shippingInfo": "Shipping details",
  "inStock": true,
  "reasoning": "Why this alternative gift is perfect"
}`;

      const message = await this.client.messages.create({
        model: this.model,
        max_tokens: 1024,
        temperature: 0.8, // Higher creativity for alternatives
        messages: [{ role: 'user', content: prompt }]
      });

      const aiResponse = message.content[0].text;
      let suggestionData = JSON.parse(aiResponse.match(/\{[\s\S]*\}/)[0]);

      // Add metadata
      suggestionData.id = this.generateId();
      suggestionData.liked = undefined;
      suggestionData.purchased = false;

      console.log('✅ Generated alternative suggestion');
      return suggestionData;

    } catch (error) {
      console.error('❌ Error regenerating suggestion:', error.message);
      throw error;
    }
  }

  /**
   * Generate a simple unique ID
   */
  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
  }
}

// Export a singleton instance
module.exports = new AnthropicService();
