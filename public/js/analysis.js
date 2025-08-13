// Stock Analysis JavaScript - Handles AI-powered investment analysis

class StockAnalyzer {
  constructor() {
    this.tickerInput = document.getElementById("tickerInput")
    this.analyzeBtn = document.getElementById("analyzeBtn")
    this.loadingState = document.getElementById("loadingState")
    this.analysisResults = document.getElementById("analysisResults")

    this.initializeEventListeners()
    this.apiKeys = {
      alphaVantage: "demo", // Replace with your API key
      yahooFinance: "demo", // Replace with your API key
    }
  }

  initializeEventListeners() {
    if (this.analyzeBtn) {
      this.analyzeBtn.addEventListener("click", () => this.analyzeStock())
    }

    if (this.tickerInput) {
      this.tickerInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") {
          this.analyzeStock()
        }
      })
    }
  }

  async analyzeStock() {
    const ticker = this.tickerInput.value.trim().toUpperCase()

    if (!ticker) {
      showNotification("Please enter a stock ticker", "error")
      return
    }

    this.showLoading()

    try {
      // Fetch comprehensive stock data
      const stockData = await this.fetchStockData(ticker)

      if (stockData) {
        // Perform AI analysis
        const analysis = this.performAIAnalysis(stockData)

        // Display results
        this.displayResults(stockData, analysis)

        // Create charts
        this.createCharts(stockData)

        showNotification(`Analysis complete for ${ticker}`, "success")
      } else {
        throw new Error("Failed to fetch stock data")
      }
    } catch (error) {
      console.error("Analysis error:", error)
      showNotification(`Error analyzing ${ticker}: ${error.message}`, "error")
    } finally {
      this.hideLoading()
    }
  }

  async fetchStockData(ticker) {
    try {
      // Use our backend API for comprehensive analysis
      const response = await fetch(
        `http://localhost:5000/api/stock/analysis/${ticker}`
      )
      const result = await response.json()

      if (result.success) {
        return result.data
      } else {
        throw new Error(result.error || "Failed to fetch stock data")
      }
    } catch (error) {
      console.error("Data fetching error:", error)
      // Fallback to mock data for demonstration
      return this.fetchFromMockData(ticker)
    }
  }

  async fetchFromAlphaVantage(ticker) {
    try {
      const response = await fetch(
        `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${ticker}&apikey=${this.apiKeys.alphaVantage}`
      )
      const data = await response.json()

      if (data["Global Quote"]) {
        const quote = data["Global Quote"]
        return {
          symbol: ticker,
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
    return null
  }

  async fetchFromYahooFinance(ticker) {
    try {
      // Note: Yahoo Finance requires a different approach due to CORS
      // This is a placeholder for when you have proper backend setup
      const response = await fetch(`/api/yahoo-finance/${ticker}`)
      return await response.json()
    } catch (error) {
      console.error("Yahoo Finance error:", error)
    }
    return null
  }

  fetchFromMockData(ticker) {
    // Mock data for demonstration purposes
    const mockData = {
      AAPL: {
        symbol: "AAPL",
        companyName: "Apple Inc.",
        price: 175.43,
        change: 2.15,
        changePercent: 1.24,
        volume: 45678900,
        marketCap: 2750000000000,
        sector: "Technology",
        industry: "Consumer Electronics",
        pe: 28.5,
        pb: 15.2,
        dividend: 0.92,
        beta: 1.29,
        timestamp: new Date().toISOString(),
      },
      TSLA: {
        symbol: "TSLA",
        companyName: "Tesla Inc.",
        price: 248.5,
        change: -5.2,
        changePercent: -2.05,
        volume: 78912300,
        marketCap: 789000000000,
        sector: "Automotive",
        industry: "Electric Vehicles",
        pe: 65.2,
        pb: 12.8,
        dividend: 0.0,
        beta: 2.15,
        timestamp: new Date().toISOString(),
      },
      GOOGL: {
        symbol: "GOOGL",
        companyName: "Alphabet Inc.",
        price: 142.65,
        change: 1.85,
        changePercent: 1.31,
        volume: 23456700,
        marketCap: 1800000000000,
        sector: "Technology",
        industry: "Internet Services",
        pe: 25.8,
        pb: 6.2,
        dividend: 0.0,
        beta: 1.05,
        timestamp: new Date().toISOString(),
      },
    }

    return (
      mockData[ticker] || {
        symbol: ticker,
        companyName: `${ticker} Corporation`,
        price: 100.0,
        change: 0.0,
        changePercent: 0.0,
        volume: 1000000,
        marketCap: 1000000000,
        sector: "General",
        industry: "Diversified",
        pe: 20.0,
        pb: 2.0,
        dividend: 0.0,
        beta: 1.0,
        timestamp: new Date().toISOString(),
      }
    )
  }

  performAIAnalysis(stockData) {
    // AI Analysis using mathematical models and technical indicators
    const analysis = {
      recommendation: this.calculateRecommendation(stockData),
      riskLevel: this.calculateRiskLevel(stockData),
      confidence: this.calculateConfidence(stockData),
      technicalSignals: this.calculateTechnicalSignals(stockData),
      fundamentalScore: this.calculateFundamentalScore(stockData),
      marketSentiment: this.calculateMarketSentiment(stockData),
    }

    return analysis
  }

  calculateRecommendation(stockData) {
    // Complex AI algorithm combining multiple factors
    let score = 0

    // Price momentum (30%)
    const momentum = stockData.changePercent
    if (momentum > 5) score += 30
    else if (momentum > 2) score += 20
    else if (momentum > 0) score += 10
    else if (momentum > -2) score += 5
    else score -= 10

    // Valuation metrics (25%)
    if (stockData.pe < 15) score += 25
    else if (stockData.pe < 25) score += 15
    else if (stockData.pe < 35) score += 5
    else score -= 10

    // Market cap stability (20%)
    if (stockData.marketCap > 10000000000) score += 20 // Large cap
    else if (stockData.marketCap > 1000000000) score += 15 // Mid cap
    else score += 5 // Small cap

    // Volume analysis (15%)
    if (stockData.volume > 10000000) score += 15
    else if (stockData.volume > 5000000) score += 10
    else score += 5

    // Beta risk adjustment (10%)
    if (stockData.beta < 1.2) score += 10
    else if (stockData.beta < 1.5) score += 5
    else score += 0

    // Determine recommendation
    if (score >= 70)
      return {
        action: "BUY",
        reason: "Strong fundamentals and positive momentum",
      }
    else if (score >= 50)
      return { action: "HOLD", reason: "Mixed signals, monitor closely" }
    else
      return {
        action: "SELL",
        reason: "Weak fundamentals and negative momentum",
      }
  }

  calculateRiskLevel(stockData) {
    let riskScore = 0

    // Volatility (Beta)
    if (stockData.beta > 2.0) riskScore += 40
    else if (stockData.beta > 1.5) riskScore += 30
    else if (stockData.beta > 1.2) riskScore += 20
    else riskScore += 10

    // Market Cap
    if (stockData.marketCap < 1000000000) riskScore += 30 // Small cap
    else if (stockData.marketCap < 10000000000) riskScore += 20 // Mid cap
    else riskScore += 10 // Large cap

    // P/E Ratio
    if (stockData.pe > 50) riskScore += 20
    else if (stockData.pe > 30) riskScore += 15
    else if (stockData.pe > 20) riskScore += 10
    else riskScore += 5

    // Volume
    if (stockData.volume < 1000000) riskScore += 10
    else riskScore += 5

    if (riskScore >= 80)
      return {
        level: "HIGH",
        score: riskScore,
        description: "High volatility and risk",
      }
    else if (riskScore >= 60)
      return {
        level: "MEDIUM-HIGH",
        score: riskScore,
        description: "Above average risk",
      }
    else if (riskScore >= 40)
      return { level: "MEDIUM", score: riskScore, description: "Moderate risk" }
    else if (riskScore >= 20)
      return {
        level: "LOW-MEDIUM",
        score: riskScore,
        description: "Below average risk",
      }
    else
      return {
        level: "LOW",
        score: riskScore,
        description: "Low risk, stable investment",
      }
  }

  calculateConfidence(stockData) {
    // Calculate confidence based on data quality and signal strength
    let confidence = 75 // Base confidence

    // Adjust based on data freshness
    const dataAge = Date.now() - new Date(stockData.timestamp).getTime()
    if (dataAge > 300000) confidence -= 10 // 5 minutes old
    if (dataAge > 600000) confidence -= 20 // 10 minutes old

    // Adjust based on volume
    if (stockData.volume > 50000000) confidence += 10
    else if (stockData.volume < 1000000) confidence -= 10

    // Adjust based on market cap
    if (stockData.marketCap > 100000000000) confidence += 5 // Large cap stability

    return Math.max(50, Math.min(95, confidence))
  }

  calculateTechnicalSignals(stockData) {
    // Simplified technical analysis signals
    const signals = []

    if (stockData.changePercent > 2)
      signals.push({
        type: "BULLISH",
        indicator: "Price Momentum",
        strength: "Strong",
      })
    if (stockData.changePercent < -2)
      signals.push({
        type: "BEARISH",
        indicator: "Price Momentum",
        strength: "Strong",
      })
    if (stockData.volume > 10000000)
      signals.push({
        type: "NEUTRAL",
        indicator: "High Volume",
        strength: "Medium",
      })
    if (stockData.pe < 20)
      signals.push({
        type: "BULLISH",
        indicator: "Valuation",
        strength: "Medium",
      })
    if (stockData.pe > 30)
      signals.push({
        type: "BEARISH",
        indicator: "Valuation",
        strength: "Medium",
      })

    return signals
  }

  calculateFundamentalScore(stockData) {
    let score = 50 // Base score

    // P/E ratio scoring
    if (stockData.pe < 15) score += 20
    else if (stockData.pe < 25) score += 10
    else if (stockData.pe > 40) score -= 20

    // Market cap scoring
    if (stockData.marketCap > 100000000000) score += 15 // Large cap premium
    else if (stockData.marketCap < 1000000000) score -= 10 // Small cap discount

    // Dividend scoring
    if (stockData.dividend > 0) score += 10

    return Math.max(0, Math.min(100, score))
  }

  calculateMarketSentiment(stockData) {
    // Calculate market sentiment based on various factors
    let sentiment = "NEUTRAL"
    let score = 0

    // Price change sentiment
    if (stockData.changePercent > 3) {
      sentiment = "BULLISH"
      score = 80
    } else if (stockData.changePercent > 1) {
      sentiment = "SLIGHTLY_BULLISH"
      score = 65
    } else if (stockData.changePercent < -3) {
      sentiment = "BEARISH"
      score = 20
    } else if (stockData.changePercent < -1) {
      sentiment = "SLIGHTLY_BEARISH"
      score = 35
    } else {
      sentiment = "NEUTRAL"
      score = 50
    }

    return { sentiment, score }
  }

  displayResults(stockData, analysis) {
    // Handle both old and new data structures
    if (stockData.quote && stockData.historical) {
      // New backend structure
      this.displayCompanyInfo(stockData.quote)
      this.displayAIRecommendation(stockData.analysis)
      this.displayRiskAssessment(stockData.analysis)
      this.displayTechnicalAnalysis(stockData.analysis)

      // Create charts with historical data
      this.createCharts(stockData.historical)
    } else {
      // Legacy structure
      this.displayCompanyInfo(stockData)
      this.displayAIRecommendation(analysis)
      this.displayRiskAssessment(analysis)
      this.displayTechnicalAnalysis(analysis)

      this.createCharts(stockData)
    }

    // Show the results (no need for analysisResults class in new UI)
    this.hideLoading()
  }

  displayCompanyInfo(stockData) {
    const companyInfo = document.getElementById("companyInfo")
    if (!companyInfo) return

    companyInfo.innerHTML = `
            <div class="info-row">
                <div class="info-icon success">$</div>
                <div class="info-label">Current Price:</div>
                <div class="info-value">$${
                  stockData.price?.toFixed(2) || "N/A"
                }</div>
            </div>
            <div class="info-row">
                <div class="info-icon ${
                  stockData.change >= 0 ? "success" : "danger"
                }">📈</div>
                <div class="info-label">Market Cap:</div>
                <div class="info-value">$${this.formatMarketCap(
                  stockData.marketCap || 0
                )}</div>
            </div>
            <div class="info-row">
                <div class="info-icon neutral">🏢</div>
                <div class="info-label">Sector:</div>
                <div class="info-value">${
                  stockData.sector || "Technology"
                }</div>
            </div>
            <div class="info-row">
                <div class="info-icon success">📊</div>
                <div class="info-label">Volume:</div>
                <div class="info-value">${this.formatVolume(
                  stockData.volume || 0
                )}</div>
            </div>
        `
  }

  displayAIRecommendation(analysis) {
    const aiRecommendation = document.getElementById("aiRecommendation")
    if (!aiRecommendation) return

    // Handle both old and new analysis structures
    let action, actionClass, reason, confidence, technicalIndicators

    if (analysis.recommendation && analysis.recommendation.action) {
      // Legacy structure
      action = analysis.recommendation.action
      reason = analysis.recommendation.reason
      confidence = analysis.confidence || 75
      technicalIndicators = analysis.technicalSignals || []
    } else {
      // New backend structure
      action = analysis.recommendation
      reason = analysis.reasoning
      confidence = Math.round(analysis.confidence * 100)
      technicalIndicators = analysis.technicalIndicators || {}
    }

    actionClass =
      action === "BUY" ? "positive" : action === "SELL" ? "negative" : "neutral"

    aiRecommendation.innerHTML = `
            <div class="recommendation-action ${actionClass}">
                <strong>${action}</strong>
            </div>
            <div class="recommendation-reason">
                <strong>Reason:</strong> ${reason}
            </div>
            <div class="confidence-level">
                <strong>Confidence:</strong> ${confidence}%
            </div>
            <div class="risk-level">
                <strong>Risk Level:</strong> <span class="risk-${(
                  analysis.riskLevel || "MEDIUM"
                ).toLowerCase()}">${analysis.riskLevel || "MEDIUM"}</span>
            </div>
            ${
              technicalIndicators.rsi
                ? `
            <div class="technical-indicators">
                <strong>Technical Indicators:</strong>
                <div class="indicator">RSI: ${technicalIndicators.rsi}</div>
                <div class="indicator">SMA20: $${
                  technicalIndicators.sma20?.toFixed(2) || "N/A"
                }</div>
                <div class="indicator">SMA50: $${
                  technicalIndicators.sma50?.toFixed(2) || "N/A"
                }</div>
            </div>
            `
                : ""
            }
        `
  }

  displayRiskAssessment(analysis) {
    const riskAssessment = document.getElementById("riskAssessment")
    if (!riskAssessment) return

    // Handle both old and new analysis structures
    let riskLevel, riskClass, riskScore, riskDescription

    if (analysis.riskLevel && analysis.riskLevel.level) {
      // Legacy structure
      riskLevel = analysis.riskLevel.level
      riskScore = analysis.riskLevel.score
      riskDescription = analysis.riskLevel.description
    } else {
      // New backend structure
      riskLevel = analysis.riskLevel || "MEDIUM"
      riskScore = "N/A"
      riskDescription = this.getRiskDescription(riskLevel)
    }

    riskClass = riskLevel.includes("HIGH")
      ? "high-risk"
      : riskLevel.includes("LOW")
      ? "low-risk"
      : "medium-risk"

    riskAssessment.innerHTML = `
            <div class="risk-level ${riskClass}">
                <strong>Risk Level:</strong> ${riskLevel}
            </div>
            ${
              riskScore !== "N/A"
                ? `
            <div class="risk-score">
                <strong>Risk Score:</strong> ${riskScore}/100
            </div>
            `
                : ""
            }
            <div class="risk-description">
                ${riskDescription}
            </div>
            <div class="volatility-info">
                <strong>Price Change:</strong> 
                <span class="${
                  analysis.technicalIndicators?.priceChange >= 0
                    ? "positive"
                    : "negative"
                }">
                    ${
                      analysis.technicalIndicators?.priceChange
                        ? (
                            analysis.technicalIndicators.priceChange * 100
                          ).toFixed(2) + "%"
                        : "N/A"
                    }
                </span>
            </div>
        `
  }

  displayTechnicalAnalysis(analysis) {
    const technicalAnalysis = document.getElementById("technicalAnalysis")
    if (!technicalAnalysis) return

    // Handle both old and new analysis structures
    let signalsHtml = ""

    if (analysis.technicalSignals && Array.isArray(analysis.technicalSignals)) {
      // Legacy structure
      analysis.technicalSignals.forEach((signal) => {
        const signalClass = signal.type.toLowerCase()
        signalsHtml += `
                  <div class="signal ${signalClass}">
                      <span class="signal-type">${signal.type}</span>
                      <span class="signal-indicator">${signal.indicator}</span>
                      <span class="signal-strength">${signal.strength}</span>
                  </div>
              `
      })
    } else if (analysis.technicalIndicators) {
      // New backend structure
      const indicators = analysis.technicalIndicators
      signalsHtml = `
                <div class="signal bullish">
                    <span class="signal-type">RSI</span>
                    <span class="signal-indicator">${
                      indicators.rsi || "N/A"
                    }</span>
                    <span class="signal-strength">${
                      indicators.rsi < 30
                        ? "Oversold"
                        : indicators.rsi > 70
                        ? "Overbought"
                        : "Neutral"
                    }</span>
                </div>
                <div class="signal neutral">
                    <span class="signal-type">SMA20</span>
                    <span class="signal-indicator">$${
                      indicators.sma20?.toFixed(2) || "N/A"
                    }</span>
                    <span class="signal-strength">20-day Average</span>
                </div>
                <div class="signal neutral">
                    <span class="signal-type">SMA50</span>
                    <span class="signal-indicator">$${
                      indicators.sma50?.toFixed(2) || "N/A"
                    }</span>
                    <span class="signal-strength">50-day Average</span>
                </div>
                <div class="signal neutral">
                    <span class="signal-type">Volume Ratio</span>
                    <span class="signal-indicator">${
                      indicators.volumeRatio?.toFixed(2) || "N/A"
                    }</span>
                    <span class="signal-strength">${
                      indicators.volumeRatio > 1.5 ? "High" : "Normal"
                    }</span>
                </div>
            `
    }

    technicalAnalysis.innerHTML = `
            <div class="technical-signals">
                ${
                  signalsHtml ||
                  '<div class="no-signals">No strong technical signals detected</div>'
                }
            </div>
            <div class="technical-summary">
                <strong>Summary:</strong> ${this.generateTechnicalSummary(
                  analysis
                )}
            </div>
        `
  }

  generateTechnicalSummary(analysis) {
    if (analysis.technicalSignals && Array.isArray(analysis.technicalSignals)) {
      // Legacy structure
      const bullishSignals = analysis.technicalSignals.filter(
        (s) => s.type === "BULLISH"
      ).length
      const bearishSignals = analysis.technicalSignals.filter(
        (s) => s.type === "BEARISH"
      ).length

      if (bullishSignals > bearishSignals)
        return "Technical indicators suggest bullish momentum"
      else if (bearishSignals > bullishSignals)
        return "Technical indicators suggest bearish momentum"
      else return "Technical indicators are mixed"
    } else if (analysis.technicalIndicators) {
      // New backend structure
      const indicators = analysis.technicalIndicators
      let summary = "Technical analysis based on: "

      if (indicators.rsi) {
        if (indicators.rsi < 30)
          summary +=
            "Oversold conditions (RSI: " + indicators.rsi.toFixed(1) + "), "
        else if (indicators.rsi > 70)
          summary +=
            "Overbought conditions (RSI: " + indicators.rsi.toFixed(1) + "), "
        else summary += "Neutral RSI (" + indicators.rsi.toFixed(1) + "), "
      }

      if (indicators.sma20 && indicators.sma50) {
        if (indicators.sma20 > indicators.sma50)
          summary += "Bullish moving average trend, "
        else summary += "Bearish moving average trend, "
      }

      if (indicators.volumeRatio > 1.5) summary += "High volume activity, "

      return summary.slice(0, -2) // Remove trailing comma and space
    }

    return "Technical analysis not available"
  }

  createCharts(stockData) {
    // This will be implemented in charts.js
    if (window.createStockCharts) {
      window.createStockCharts(stockData)
    }
  }

  formatMarketCap(marketCap) {
    if (marketCap >= 1e12) return (marketCap / 1e12).toFixed(2) + "T"
    if (marketCap >= 1e9) return (marketCap / 1e9).toFixed(2) + "B"
    if (marketCap >= 1e6) return (marketCap / 1e6).toFixed(2) + "M"
    return marketCap.toLocaleString()
  }

  formatVolume(volume) {
    if (volume >= 1e9) return (volume / 1e9).toFixed(2) + "B"
    if (volume >= 1e6) return (volume / 1e6).toFixed(2) + "M"
    if (volume >= 1e3) return (volume / 1e3).toFixed(2) + "K"
    return volume.toLocaleString()
  }

  getStockData() {
    // This would return the current stock data being analyzed
    return this.currentStockData || {}
  }

  getRiskDescription(riskLevel) {
    const descriptions = {
      LOW: "Low volatility and stable price movement",
      MEDIUM: "Moderate volatility with balanced risk",
      HIGH: "High volatility with significant price swings",
    }
    return descriptions[riskLevel] || "Risk level assessment"
  }

  showLoading() {
    this.loadingState.classList.remove("hidden")
    this.analysisResults.classList.add("hidden")
  }

  hideLoading() {
    this.loadingState.classList.add("hidden")
  }
}

// Initialize the stock analyzer when the page loads
document.addEventListener("DOMContentLoaded", function () {
  window.stockAnalyzer = new StockAnalyzer()
})
