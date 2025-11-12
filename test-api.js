// Quick test script to verify the backend is working
// Run with: node test-api.js

const testRecipients = [
  {
    id: 'test1',
    name: 'Sarah',
    age: 28,
    relationship: 'Best Friend',
    interests: ['yoga', 'plants', 'coffee'],
    preferences: 'Loves eco-friendly products',
    budget: 60,
    restrictions: 'Vegan lifestyle'
  },
  {
    id: 'test2',
    name: 'Dad',
    age: 62,
    relationship: 'Father',
    interests: ['golf', 'fishing', 'grilling'],
    preferences: 'Practical gifts',
    budget: 100,
    restrictions: 'None'
  }
];

const testParameters = {
  totalBudget: 160,
  shippingPreference: 'balanced',
  storePreferences: ['Amazon', 'Target'],
  giftWrappingPreferred: true,
  primeEligibleOnly: false
};

async function testAPI() {
  console.log('🧪 Testing Christmas Forge Backend...\n');

  try {
    // Test 1: Health check
    console.log('1️⃣ Testing health endpoint...');
    const healthResponse = await fetch('http://localhost:3000/health');
    const healthData = await healthResponse.json();
    console.log('✅ Health check:', healthData);
    console.log('');

    // Test 2: Generate gifts
    console.log('2️⃣ Testing gift generation...');
    console.log('Sending request for', testRecipients.length, 'recipients...');
    
    const forgeResponse = await fetch('http://localhost:3000/api/forge', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        recipients: testRecipients,
        parameters: testParameters
      })
    });

    if (!forgeResponse.ok) {
      const error = await forgeResponse.json();
      console.error('❌ Error:', error);
      return;
    }

    const forgeData = await forgeResponse.json();
    console.log('✅ Received gift suggestions!');
    console.log('');
    console.log('📊 Results:');
    console.log('- Total suggestions:', forgeData.suggestions.length);
    console.log('- Total cost: $' + forgeData.totalCost.toFixed(2));
    console.log('- Budget remaining: $' + forgeData.budgetRemaining.toFixed(2));
    console.log('');
    console.log('🎁 Suggestions:');
    forgeData.suggestions.forEach((suggestion, index) => {
      console.log(`\n${index + 1}. For ${suggestion.recipientName}:`);
      console.log(`   Product: ${suggestion.productName}`);
      console.log(`   Price: $${suggestion.price}`);
      console.log(`   Store: ${suggestion.store}`);
      console.log(`   Reasoning: ${suggestion.reasoning.substring(0, 80)}...`);
    });
    console.log('');
    console.log('💬 Summary:', forgeData.summary);
    console.log('');
    console.log('✅ All tests passed!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.log('');
    console.log('Make sure:');
    console.log('1. Backend is running (npm run dev)');
    console.log('2. ANTHROPIC_API_KEY is set in .env');
    console.log('3. Server is on http://localhost:3000');
  }
}

// Run the test
testAPI();
