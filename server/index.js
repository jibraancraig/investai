const express = require("express")
const cors = require("cors")
const helmet = require("helmet")
const compression = require("compression")
const morgan = require("morgan")
const rateLimit = require("express-rate-limit")
const axios = require("axios")
const NodeCache = require("node-cache")
const config = require("./config")

const app = express()
const PORT = config.port

// Initialize cache for API responses
const cache = new NodeCache({ stdTTL: 300 }) // 5 minutes cache

// Rate limiting
const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  message: "Too many requests from this IP, please try again later.",
})

// Middleware
app.use(helmet())
app.use(compression())
app.use(morgan("combined"))
app.use(
  cors({
    origin: config.cors.origins,
    credentials: true,
  })
)
app.use(limiter)
app.use(express.json({ limit: "10mb" }))
app.use(express.urlencoded({ extended: true, limit: "10mb" }))

// API Keys from config
const API_KEYS = config.apiKeys

// Utility function to get cached data or fetch new data
async function getCachedOrFetch(key, fetchFunction, ttl = 300) {
  const cached = cache.get(key)
  if (cached) {
    return cached
  }

  try {
    const data = await fetchFunction()
    cache.set(key, data, ttl)
    return data
  } catch (error) {
    console.error(`Error fetching data for key ${key}:`, error)
    throw error
  }
}

// Stock data endpoints
app.get("/api/stock/quote/:symbol", async (req, res) => {
  try {
    const { symbol } = req.params
    const cacheKey = `quote_${symbol}`

    const data = await getCachedOrFetch(cacheKey, async () => {
      // Try Alpha Vantage first
      try {
        const response = await axios.get(
          `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${API_KEYS.alphaVantage}`
        )

        if (response.data["Global Quote"]) {
          const quote = response.data["Global Quote"]
          return {
            symbol: symbol,
            price: parseFloat(quote["05. price"]),
            change: parseFloat(quote["09. change"]),
            changePercent: parseFloat(
              quote["10. change percent"].replace("%", "")
            ),
            volume: parseInt(quote["06. volume"]),
            marketCap: parseFloat(quote["07. market cap"]) || 0,
            timestamp: new Date().toISOString(),
          }
        }
      } catch (error) {
        console.error("Alpha Vantage error:", error)
      }

      // Fallback to mock data
      return generateMockStockData(symbol)
    })

    res.json({ success: true, data })
  } catch (error) {
    console.error("Quote endpoint error:", error)
    res.status(500).json({
      success: false,
      error: "Failed to fetch stock quote",
      details: error.message,
    })
  }
})

app.get("/api/stock/historical/:symbol", async (req, res) => {
  try {
    const { symbol } = req.params
    const { timeframe = "daily" } = req.query
    const cacheKey = `historical_${symbol}_${timeframe}`

    const data = await getCachedOrFetch(cacheKey, async () => {
      // Try Alpha Vantage for historical data
      try {
        const function_name =
          timeframe === "daily" ? "TIME_SERIES_DAILY" : "TIME_SERIES_INTRADAY"
        const response = await axios.get(
          `https://www.alphavantage.co/query?function=${function_name}&symbol=${symbol}&apikey=${API_KEYS.alphaVantage}`
        )

        if (
          response.data["Time Series (Daily)"] ||
          response.data["Time Series (1min)"]
        ) {
          const timeSeries =
            response.data["Time Series (Daily)"] ||
            response.data["Time Series (1min)"]
          const dates = Object.keys(timeSeries).sort().slice(-30) // Last 30 data points

          return dates.map((date) => ({
            date: date,
            open: parseFloat(timeSeries[date]["1. open"]),
            high: parseFloat(timeSeries[date]["2. high"]),
            low: parseFloat(timeSeries[date]["3. low"]),
            close: parseFloat(timeSeries[date]["4. close"]),
            volume: parseInt(timeSeries[date]["5. volume"]),
          }))
        }
      } catch (error) {
        console.error("Alpha Vantage historical error:", error)
      }

      // Fallback to mock data
      return generateMockHistoricalData(symbol, timeframe)
    })

    res.json({ success: true, data })
  } catch (error) {
    console.error("Historical endpoint error:", error)
    res.status(500).json({
      success: false,
      error: "Failed to fetch historical data",
      details: error.message,
    })
  }
})

app.get("/api/stock/analysis/:symbol", async (req, res) => {
  try {
    const { symbol } = req.params
    const cacheKey = `analysis_${symbol}`

    const data = await getCachedOrFetch(cacheKey, async () => {
      // Get quote and historical data
      const [quote, historical] = await Promise.all([
        axios.get(
          `${req.protocol}://${req.get("host")}/api/stock/quote/${symbol}`
        ),
        axios.get(
          `${req.protocol}://${req.get("host")}/api/stock/historical/${symbol}`
        ),
      ])

      const quoteData = quote.data.data
      const historicalData = historical.data.data

      // Perform AI analysis
      const analysis = performAIAnalysis(quoteData, historicalData)

      return {
        symbol,
        quote: quoteData,
        historical: historicalData,
        analysis,
      }
    })

    res.json({ success: true, data })
  } catch (error) {
    console.error("Analysis endpoint error:", error)
    res.status(500).json({
      success: false,
      error: "Failed to perform analysis",
      details: error.message,
    })
  }
})

// AI Analysis function
function performAIAnalysis(quote, historical) {
  if (!historical || historical.length < 2) {
    return {
      recommendation: "HOLD",
      confidence: 0.5,
      reasoning: "Insufficient data for analysis",
      riskLevel: "MEDIUM",
      technicalIndicators: {},
    }
  }

  // Calculate technical indicators
  const prices = historical.map((h) => h.close)
  const volumes = historical.map((h) => h.volume)

  // RSI calculation
  const rsi = calculateRSI(prices, 14)

  // Moving averages
  const sma20 = calculateSMA(prices, 20)
  const sma50 = calculateSMA(prices, 50)

  // Volume analysis
  const avgVolume = volumes.reduce((a, b) => a + b, 0) / volumes.length
  const currentVolume = volumes[volumes.length - 1]
  const volumeRatio = currentVolume / avgVolume

  // Price momentum
  const priceChange = (prices[prices.length - 1] - prices[0]) / prices[0]

  // AI decision logic
  let recommendation = "HOLD"
  let confidence = 0.5
  let reasoning = []
  let riskLevel = "MEDIUM"

  // RSI analysis
  if (rsi < 30) {
    recommendation = "BUY"
    confidence += 0.2
    reasoning.push("Oversold conditions (RSI: " + rsi.toFixed(2) + ")")
  } else if (rsi > 70) {
    recommendation = "SELL"
    confidence += 0.2
    reasoning.push("Overbought conditions (RSI: " + rsi.toFixed(2) + ")")
  }

  // Moving average analysis
  if (sma20 > sma50) {
    confidence += 0.1
    reasoning.push("Bullish moving average crossover")
  } else if (sma20 < sma50) {
    confidence -= 0.1
    reasoning.push("Bearish moving average crossover")
  }

  // Volume analysis
  if (volumeRatio > 1.5) {
    confidence += 0.1
    reasoning.push("High volume confirms price movement")
  }

  // Price momentum
  if (priceChange > 0.05) {
    confidence += 0.1
    reasoning.push("Positive price momentum")
  } else if (priceChange < -0.05) {
    confidence -= 0.1
    reasoning.push("Negative price momentum")
  }

  // Risk assessment
  if (Math.abs(priceChange) > 0.1) {
    riskLevel = "HIGH"
  } else if (Math.abs(priceChange) < 0.02) {
    riskLevel = "LOW"
  }

  // Clamp confidence to 0-1 range
  confidence = Math.max(0, Math.min(1, confidence))

  return {
    recommendation,
    confidence: parseFloat(confidence.toFixed(2)),
    reasoning:
      reasoning.length > 0 ? reasoning.join("; ") : "Neutral market conditions",
    riskLevel,
    technicalIndicators: {
      rsi: parseFloat(rsi.toFixed(2)),
      sma20: parseFloat(sma20.toFixed(2)),
      sma50: parseFloat(sma50.toFixed(2)),
      volumeRatio: parseFloat(volumeRatio.toFixed(2)),
      priceChange: parseFloat(priceChange.toFixed(4)),
    },
  }
}

// Technical indicator calculations
function calculateRSI(prices, period = 14) {
  if (prices.length < period + 1) return 50

  let gains = 0
  let losses = 0

  for (let i = 1; i <= period; i++) {
    const change = prices[i] - prices[i - 1]
    if (change > 0) {
      gains += change
    } else {
      losses -= change
    }
  }

  const avgGain = gains / period
  const avgLoss = losses / period

  if (avgLoss === 0) return 100

  const rs = avgGain / avgLoss
  return 100 - 100 / (1 + rs)
}

function calculateSMA(prices, period) {
  if (prices.length < period) return prices[prices.length - 1]

  const sum = prices.slice(-period).reduce((a, b) => a + b, 0)
  return sum / period
}

// Mock data generators for fallback
function generateMockStockData(symbol) {
  const basePrice = 100 + Math.random() * 900
  const change = (Math.random() - 0.5) * 20

  return {
    symbol: symbol,
    price: parseFloat(basePrice.toFixed(2)),
    change: parseFloat(change.toFixed(2)),
    changePercent: parseFloat(((change / basePrice) * 100).toFixed(2)),
    volume: Math.floor(Math.random() * 10000000) + 1000000,
    marketCap: parseFloat(
      (basePrice * (Math.random() * 1000000 + 100000)).toFixed(0)
    ),
    timestamp: new Date().toISOString(),
  }
}

function generateMockHistoricalData(symbol, timeframe) {
  const data = []
  const basePrice = 100 + Math.random() * 900
  let currentPrice = basePrice

  for (let i = 30; i >= 0; i--) {
    const date = new Date()
    date.setDate(date.getDate() - i)

    const volatility = 0.02
    const change = (Math.random() - 0.5) * volatility * currentPrice
    currentPrice += change

    const high = currentPrice + Math.random() * volatility * currentPrice
    const low = currentPrice - Math.random() * volatility * currentPrice

    data.push({
      date: date.toISOString().split("T")[0],
      open: parseFloat(currentPrice.toFixed(2)),
      high: parseFloat(high.toFixed(2)),
      low: parseFloat(low.toFixed(2)),
      close: parseFloat(currentPrice.toFixed(2)),
      volume: Math.floor(Math.random() * 10000000) + 1000000,
    })
  }

  return data
}

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
  })
})

// Error handling middleware
app.use((error, req, res, next) => {
  console.error("Unhandled error:", error)
  res.status(500).json({
    success: false,
    error: "Internal server error",
    message:
      process.env.NODE_ENV === "development"
        ? error.message
        : "Something went wrong",
  })
})

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    error: "Endpoint not found",
    message: `The requested endpoint ${req.originalUrl} does not exist`,
  })
})

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Investment AI Server running on port ${PORT}`)
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`)
  console.log(
    `🔍 Stock analysis: http://localhost:${PORT}/api/stock/analysis/AAPL`
  )
})

module.exports = app
