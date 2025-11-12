# 🎄 Christmas Forge Backend

Express.js backend server that powers the Christmas Forge AI gift recommendation system using Anthropic's Claude API.

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Anthropic API key ([Get one here](https://console.anthropic.com/))

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env
   ```

3. **Edit `.env` file and add your API key:**
   ```env
   ANTHROPIC_API_KEY=your_actual_api_key_here
   PORT=3000
   CORS_ORIGIN=http://localhost:4200
   ```

4. **Start the server:**
   ```bash
   # Development mode (with auto-restart)
   npm run dev

   # Production mode
   npm start
   ```

5. **Verify it's running:**
   - Open http://localhost:3000/health
   - You should see: `{"status":"ok","message":"Christmas Forge Backend is running!"}`

## 📁 Project Structure

```
christmas-forge-backend/
├── src/
│   ├── server.js                    # Main Express server
│   ├── routes/
│   │   └── forge.routes.js         # API route handlers
│   └── services/
│       └── anthropic.service.js    # Claude AI integration
├── .env                             # Environment variables (create this!)
├── .env.example                     # Template for .env
├── .gitignore                       # Git ignore rules
├── package.json                     # Dependencies and scripts
└── README.md                        # This file
```

## 🔌 API Endpoints

### 1. Health Check
```http
GET /health
```

**Response:**
```json
{
  "status": "ok",
  "message": "Christmas Forge Backend is running!",
  "timestamp": "2025-11-12T01:30:00.000Z"
}
```

### 2. Generate Gift Suggestions
```http
POST /api/forge
Content-Type: application/json
```

**Request Body:**
```json
{
  "recipients": [
    {
      "id": "abc123",
      "name": "Mom",
      "age": 55,
      "relationship": "Mother",
      "interests": ["gardening", "cooking", "mystery novels"],
      "preferences": "Loves practical gifts",
      "budget": 75,
      "restrictions": "Allergic to lavender"
    }
  ],
  "parameters": {
    "totalBudget": 500,
    "shippingPreference": "balanced",
    "storePreferences": ["Amazon", "Target"],
    "giftWrappingPreferred": true
  }
}
```

**Response:**
```json
{
  "id": "xyz789",
  "timestamp": "2025-11-12T01:30:00.000Z",
  "suggestions": [
    {
      "id": "sugg1",
      "recipientId": "abc123",
      "recipientName": "Mom",
      "productName": "Premium Herb Garden Kit",
      "description": "Complete indoor herb garden with LED grow light",
      "price": 69.99,
      "store": "Amazon",
      "productUrl": "https://amazon.com/...",
      "imageUrl": "https://via.placeholder.com/300",
      "shippingInfo": "Free 2-day Prime shipping",
      "inStock": true,
      "reasoning": "Perfect for her love of gardening and cooking...",
      "liked": null,
      "purchased": false
    }
  ],
  "totalCost": 69.99,
  "budgetRemaining": 430.01,
  "summary": "Found wonderful gifts that match each person's interests..."
}
```

### 3. Regenerate Single Suggestion
```http
POST /api/forge/regenerate
Content-Type: application/json
```

**Request Body:**
```json
{
  "recipient": {
    "id": "abc123",
    "name": "Mom",
    "interests": ["gardening", "cooking"],
    "budget": 75
  },
  "currentSuggestion": {
    "productName": "Herb Garden Kit"
  },
  "parameters": {
    "storePreferences": ["Amazon"]
  }
}
```

**Response:**
```json
{
  "id": "newsugg1",
  "recipientId": "abc123",
  "recipientName": "Mom",
  "productName": "Professional Chef Knife Set",
  "description": "High-quality stainless steel knives",
  "price": 72.50,
  "store": "Amazon",
  "reasoning": "Alternative gift for cooking enthusiast..."
}
```

### 4. Test Endpoint
```http
GET /api/test
```

Shows available endpoints and confirms API is working.

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `ANTHROPIC_API_KEY` | Your Anthropic API key | - | ✅ Yes |
| `PORT` | Server port | 3000 | No |
| `NODE_ENV` | Environment (development/production) | development | No |
| `CORS_ORIGIN` | Allowed origin for CORS | http://localhost:4200 | No |

### Getting an Anthropic API Key

1. Go to [console.anthropic.com](https://console.anthropic.com/)
2. Sign up or log in
3. Navigate to API Keys
4. Create a new API key
5. Copy it to your `.env` file

**Important:** Never commit your `.env` file to git! It contains your secret API key.

## 🔗 Connecting to Your Angular Frontend

In your Angular app's `ai-agent.service.ts`, update the API URL:

```typescript
private apiUrl = 'http://localhost:3000/api/forge';
```

Make sure your Angular app is running on the same origin you specified in `CORS_ORIGIN` (default: http://localhost:4200).

## 🧪 Testing

### Manual Testing with curl

**Test health endpoint:**
```bash
curl http://localhost:3000/health
```

**Test forge endpoint:**
```bash
curl -X POST http://localhost:3000/api/forge \
  -H "Content-Type: application/json" \
  -d '{
    "recipients": [
      {
        "id": "test1",
        "name": "Test Person",
        "relationship": "Friend",
        "interests": ["gaming", "technology"],
        "budget": 50
      }
    ],
    "parameters": {
      "totalBudget": 100,
      "storePreferences": ["Amazon"],
      "shippingPreference": "balanced",
      "giftWrappingPreferred": false
    }
  }'
```

### Using Postman or Thunder Client

1. Import the request as a POST to `http://localhost:3000/api/forge`
2. Set Content-Type header to `application/json`
3. Paste the request body from above
4. Send!

## 🚨 Error Handling

The API returns appropriate HTTP status codes:

- `200` - Success
- `400` - Bad request (invalid data)
- `401` - Unauthorized (invalid API key)
- `429` - Rate limit exceeded
- `500` - Server error

Error response format:
```json
{
  "error": "Error type",
  "message": "Detailed error message"
}
```

## 💡 How It Works

1. **Angular app sends recipient data** → Backend receives POST request
2. **Backend builds AI prompt** → Formats data for Claude
3. **Calls Anthropic API** → Gets gift suggestions from Claude AI
4. **Parses and validates response** → Ensures proper JSON format
5. **Returns to Angular** → Frontend displays suggestions

## 🎯 AI Prompt Strategy

The backend uses carefully crafted prompts to get high-quality suggestions:

- **Detailed recipient profiles** - Includes all interests, preferences, restrictions
- **Clear JSON format requirements** - Ensures consistent responses
- **Specific instructions** - Tells Claude exactly what to include
- **Realistic constraints** - Stays within budgets and preferred stores

## 📊 API Usage & Costs

Anthropic's Claude API charges based on tokens (input + output).

**Approximate costs per request:**
- 3 recipients: ~$0.03 - $0.05
- 10 recipients: ~$0.10 - $0.15

Check current pricing at [anthropic.com/pricing](https://www.anthropic.com/pricing)

## 🔒 Security Best Practices

✅ **DO:**
- Keep API keys in `.env` file (never in code)
- Use `.gitignore` to exclude `.env` from git
- Validate all incoming request data
- Use CORS to restrict origins
- Add rate limiting in production

❌ **DON'T:**
- Commit API keys to version control
- Share your `.env` file
- Expose backend URL publicly without authentication
- Skip input validation

## 🚀 Deployment

### Deploy to Heroku

```bash
# Install Heroku CLI and login
heroku login

# Create app
heroku create christmas-forge-backend

# Set environment variables
heroku config:set ANTHROPIC_API_KEY=your_key_here
heroku config:set NODE_ENV=production

# Deploy
git push heroku main

# View logs
heroku logs --tail
```

### Deploy to Railway

1. Push to GitHub
2. Connect Railway to your repo
3. Add environment variables in Railway dashboard
4. Deploy automatically!

### Deploy to Render

1. Create new Web Service
2. Connect your repo
3. Set environment variables
4. Deploy!

## 🐛 Troubleshooting

### "API key not found" error
- Check that `.env` file exists
- Verify `ANTHROPIC_API_KEY` is set correctly
- Make sure you copied `.env.example` to `.env`

### CORS errors from Angular
- Check `CORS_ORIGIN` matches your Angular app URL
- Restart the backend after changing `.env`

### AI returns invalid JSON
- The AI service attempts to extract JSON automatically
- Check the console logs for parsing errors
- May need to adjust the prompt in `anthropic.service.js`

### Port already in use
- Change `PORT` in `.env` to a different number
- Or kill the process using that port

## 📚 Learn More

- [Express.js Documentation](https://expressjs.com/)
- [Anthropic API Docs](https://docs.anthropic.com/)
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)

## 🤝 Contributing

Feel free to:
- Add more AI features
- Integrate real store APIs
- Improve error handling
- Add tests
- Optimize performance

## 📝 License

This project is provided as-is for educational purposes.

---

Built with ❤️ and AI for making Christmas shopping easier!
