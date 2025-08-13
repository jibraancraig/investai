// Charts JavaScript - Handles Chart.js implementation for stock analysis

class StockCharts {
  constructor() {
    this.priceChart = null
    this.volumeChart = null
    this.chartOptions = this.getDefaultChartOptions()
  }

  getDefaultChartOptions() {
    return {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        intersect: false,
        mode: "index",
      },
      plugins: {
        legend: {
          display: true,
          position: "top",
          labels: {
            color: "#ff8c00",
            font: {
              family: "SF Mono, Monaco, monospace",
              size: 12,
            },
          },
        },
        tooltip: {
          backgroundColor: "rgba(26, 26, 26, 0.95)",
          titleColor: "#ff8c00",
          bodyColor: "#ffffff",
          borderColor: "#ff8c00",
          borderWidth: 2,
          cornerRadius: 4,
          displayColors: true,
          titleFont: {
            family: "SF Mono, Monaco, monospace",
            size: 14,
            weight: "bold",
          },
          bodyFont: {
            family: "SF Mono, Monaco, monospace",
            size: 12,
          },
        },
      },
      scales: {
        x: {
          grid: {
            color: "rgba(255, 140, 0, 0.2)",
          },
          ticks: {
            color: "#cccccc",
            font: {
              family: "SF Mono, Monaco, monospace",
              size: 10,
            },
          },
        },
        y: {
          grid: {
            color: "rgba(255, 140, 0, 0.2)",
          },
          ticks: {
            color: "#cccccc",
            font: {
              family: "SF Mono, Monaco, monospace",
              size: 10,
            },
          },
        },
      },
    }
  }

  createStockCharts(stockData) {
    this.createPriceChart(stockData)
  }

  createPriceChart(stockData) {
    const ctx = document.getElementById("priceChart")
    if (!ctx) return

    // Destroy existing chart if it exists
    if (this.priceChart) {
      this.priceChart.destroy()
    }

    // Generate sample price data (in real app, this would come from API)
    const priceData = this.generatePriceData(stockData)

    this.priceChart = new Chart(ctx, {
      type: "line",
      data: {
        labels: priceData.labels,
        datasets: [
          {
            label: "Stock Price",
            data: priceData.prices,
            borderColor: "#ff8c00",
            backgroundColor: "rgba(255, 140, 0, 0.1)",
            borderWidth: 3,
            fill: true,
            tension: 0.4,
            pointBackgroundColor: "#ff8c00",
            pointBorderColor: "#1a1a1a",
            pointBorderWidth: 2,
            pointRadius: 4,
            pointHoverRadius: 6,
          },
          {
            label: "Moving Average (20)",
            data: priceData.movingAverage,
            borderColor: "#00ff88",
            backgroundColor: "transparent",
            borderWidth: 2,
            fill: false,
            tension: 0.4,
            pointRadius: 0,
            borderDash: [5, 5],
          },
        ],
      },
      options: {
        ...this.chartOptions,
        plugins: {
          ...this.chartOptions.plugins,
          title: {
            display: true,
            text: `${stockData.symbol} Price Chart`,
            color: "#1f2937",
            font: {
              size: 16,
              weight: "bold",
            },
          },
        },
        scales: {
          ...this.chartOptions.scales,
          y: {
            ...this.chartOptions.scales.y,
            title: {
              display: true,
              text: "Price ($)",
              color: "#6b7280",
            },
          },
        },
      },
    })
  }

  createVolumeChart(stockData) {
    const ctx = document.getElementById("volumeChart")
    if (!ctx) return

    // Destroy existing chart if it exists
    if (this.volumeChart) {
      this.volumeChart.destroy()
    }

    // Generate sample volume data
    const volumeData = this.generateVolumeData(stockData)

    this.volumeChart = new Chart(ctx, {
      type: "bar",
      data: {
        labels: volumeData.labels,
        datasets: [
          {
            label: "Volume",
            data: volumeData.volumes,
            backgroundColor: volumeData.colors,
            borderColor: "#667eea",
            borderWidth: 1,
            borderRadius: 4,
            borderSkipped: false,
          },
        ],
      },
      options: {
        ...this.chartOptions,
        plugins: {
          ...this.chartOptions.plugins,
          title: {
            display: true,
            text: `${stockData.symbol} Volume Analysis`,
            color: "#1f2937",
            font: {
              size: 16,
              weight: "bold",
            },
          },
        },
        scales: {
          ...this.chartOptions.scales,
          y: {
            ...this.chartOptions.scales.y,
            title: {
              display: true,
              text: "Volume",
              color: "#6b7280",
            },
          },
        },
      },
    })
  }

  generatePriceData(stockData) {
    // Generate 30 days of sample price data
    const days = 30
    const labels = []
    const prices = []
    const movingAverage = []

    let currentPrice = stockData.price
    let priceSum = 0

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      labels.push(
        date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
      )

      // Add some realistic price variation
      const variation = (Math.random() - 0.5) * 0.02 // ±1% daily variation
      currentPrice = currentPrice * (1 + variation)
      prices.push(parseFloat(currentPrice.toFixed(2)))

      priceSum += currentPrice
      if (i <= 19) {
        // 20-day moving average
        movingAverage.push(parseFloat((priceSum / (days - i)).toFixed(2)))
      } else {
        movingAverage.push(null)
      }
    }

    return { labels, prices, movingAverage }
  }

  generateVolumeData(stockData) {
    // Generate 30 days of sample volume data
    const days = 30
    const labels = []
    const volumes = []
    const colors = []

    const baseVolume = stockData.volume

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      labels.push(
        date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
      )

      // Add realistic volume variation
      const variation = 0.5 + Math.random() * 1.0 // 50% to 150% of base volume
      const volume = Math.floor(baseVolume * variation)
      volumes.push(volume)

      // Color based on volume (higher volume = more intense color)
      const intensity = Math.min(0.8, variation / 1.5)
      colors.push(`rgba(102, 126, 234, ${intensity})`)
    }

    return { labels, volumes, colors }
  }

  updateCharts(newData) {
    if (this.priceChart) {
      this.priceChart.data.datasets[0].data = newData.prices
      this.priceChart.data.datasets[1].data = newData.movingAverage
      this.priceChart.update("none")
    }

    if (this.volumeChart) {
      this.volumeChart.data.datasets[0].data = newData.volumes
      this.volumeChart.update("none")
    }
  }

  addTechnicalIndicators(stockData) {
    // Add RSI, MACD, Bollinger Bands, etc.
    this.addRSI(stockData)
    this.addMACD(stockData)
    this.addBollingerBands(stockData)
  }

  addRSI(stockData) {
    // RSI calculation and display
    const rsiData = this.calculateRSI(stockData)

    // Create RSI subplot or overlay
    if (this.priceChart) {
      // Add RSI as a separate dataset or create subplot
      console.log("RSI calculated:", rsiData)
    }
  }

  addMACD(stockData) {
    // MACD calculation and display
    const macdData = this.calculateMACD(stockData)

    if (this.priceChart) {
      // Add MACD line and signal line
      console.log("MACD calculated:", macdData)
    }
  }

  addBollingerBands(stockData) {
    // Bollinger Bands calculation and display
    const bbData = this.calculateBollingerBands(stockData)

    if (this.priceChart) {
      // Add upper and lower bands
      console.log("Bollinger Bands calculated:", bbData)
    }
  }

  calculateRSI(stockData, period = 14) {
    // RSI calculation
    const prices = this.generatePriceData(stockData).prices
    const gains = []
    const losses = []

    for (let i = 1; i < prices.length; i++) {
      const change = prices[i] - prices[i - 1]
      gains.push(change > 0 ? change : 0)
      losses.push(change < 0 ? Math.abs(change) : 0)
    }

    const avgGain = gains.slice(-period).reduce((a, b) => a + b, 0) / period
    const avgLoss = losses.slice(-period).reduce((a, b) => a + b, 0) / period

    const rs = avgGain / avgLoss
    const rsi = 100 - 100 / (1 + rs)

    return rsi
  }

  calculateMACD(stockData, fastPeriod = 12, slowPeriod = 26, signalPeriod = 9) {
    // MACD calculation
    const prices = this.generatePriceData(stockData).prices

    const ema12 = this.calculateEMA(prices, fastPeriod)
    const ema26 = this.calculateEMA(prices, slowPeriod)

    const macdLine = ema12 - ema26
    const signalLine = this.calculateEMA([macdLine], signalPeriod)
    const histogram = macdLine - signalLine

    return { macdLine, signalLine, histogram }
  }

  calculateBollingerBands(stockData, period = 20, stdDev = 2) {
    // Bollinger Bands calculation
    const prices = this.generatePriceData(stockData).prices
    const sma = this.calculateSMA(prices, period)
    const std = this.calculateStandardDeviation(prices, period)

    const upperBand = sma + stdDev * std
    const lowerBand = sma - stdDev * std

    return { upperBand, middleBand: sma, lowerBand }
  }

  calculateEMA(prices, period) {
    const multiplier = 2 / (period + 1)
    let ema = prices[0]

    for (let i = 1; i < prices.length; i++) {
      ema = prices[i] * multiplier + ema * (1 - multiplier)
    }

    return ema
  }

  calculateSMA(prices, period) {
    const sum = prices.slice(-period).reduce((a, b) => a + b, 0)
    return sum / period
  }

  calculateStandardDeviation(prices, period) {
    const mean = this.calculateSMA(prices, period)
    const squaredDiffs = prices
      .slice(-period)
      .map((price) => Math.pow(price - mean, 2))
    const variance = squaredDiffs.reduce((a, b) => a + b, 0) / period
    return Math.sqrt(variance)
  }

  destroyCharts() {
    if (this.priceChart) {
      this.priceChart.destroy()
      this.priceChart = null
    }

    if (this.volumeChart) {
      this.volumeChart.destroy()
      this.volumeChart = null
    }
  }
}

// Global function to create stock charts (called from analysis.js)
window.createStockCharts = function (stockData) {
  if (!window.stockCharts) {
    window.stockCharts = new StockCharts()
  }
  window.stockCharts.createStockCharts(stockData)
}

// Initialize charts when page loads
document.addEventListener("DOMContentLoaded", function () {
  window.stockCharts = new StockCharts()
})
