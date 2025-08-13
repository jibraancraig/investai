// Server Configuration
module.exports = {
  // Server settings
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || "development",

  // API Keys (Replace with your actual keys)
  apiKeys: {
    alphaVantage: process.env.ALPHA_VANTAGE_API_KEY || "demo",
    yahooFinance: process.env.YAHOO_FINANCE_API_KEY || "demo",
    finnhub: process.env.FINNHUB_API_KEY || "demo",
  },

  // Database Configuration (for future use)
  database: {
    host: process.env.DB_HOST || "localhost",
    port: process.env.DB_PORT || 5432,
    name: process.env.DB_NAME || "investment_ai",
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASSWORD || "password",
  },

  // Redis Configuration (for future use)
  redis: {
    host: process.env.REDIS_HOST || "localhost",
    port: process.env.REDIS_PORT || 6379,
    password: process.env.REDIS_PASSWORD || "",
  },

  // Security
  jwtSecret:
    process.env.JWT_SECRET || "your-super-secret-jwt-key-change-in-production",
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 900000,
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  },

  // CORS settings
  cors: {
    origins:
      process.env.NODE_ENV === "production"
        ? ["https://yourdomain.com"]
        : ["http://localhost:3000", "http://127.0.0.1:3000"],
  },
}
