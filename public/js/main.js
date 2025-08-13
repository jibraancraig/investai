// Main JavaScript file for Investment AI Terminal

document.addEventListener('DOMContentLoaded', function() {
    // Initialize the terminal
    initializeTerminal();
    
    // Add scroll effect to header
    window.addEventListener('scroll', function() {
        const header = document.querySelector('.header');
        if (window.scrollY > 100) {
            header.style.background = 'rgba(10, 10, 10, 0.95)';
            header.style.backdropFilter = 'blur(10px)';
        } else {
            header.style.background = 'linear-gradient(90deg, #0a0a0a 0%, #1a1a1a 100%)';
            header.style.backdropFilter = 'none';
        }
    });
});

// Initialize terminal functionality
function initializeTerminal() {
    console.log('🚀 Investment AI Terminal initialized');
    
    // Set focus to search input
    const tickerInput = document.getElementById('tickerInput');
    if (tickerInput) {
        tickerInput.focus();
        
        // Add keyboard shortcuts
        tickerInput.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') {
                const analyzeBtn = document.getElementById('analyzeBtn');
                if (analyzeBtn) {
                    analyzeBtn.click();
                }
            }
        });
    }
    
    // Add terminal-style loading animation
    addTerminalEffects();
}

// Add terminal-style visual effects
function addTerminalEffects() {
    // Add typing effect to search placeholder
    const tickerInput = document.getElementById('tickerInput');
    if (tickerInput) {
        const placeholders = [
            'Search a stock symbol (AAPL, TSLA, GOOGL etc)',
            'Enter ticker for analysis...',
            'AAPL, MSFT, GOOGL...'
        ];
        
        let currentIndex = 0;
        setInterval(() => {
            tickerInput.placeholder = placeholders[currentIndex];
            currentIndex = (currentIndex + 1) % placeholders.length;
        }, 3000);
    }
}

// Utility function to show terminal notifications
function showTerminalNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `terminal-notification ${type}`;
    notification.textContent = message;
    
    // Style the notification
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: var(--bg-secondary);
        border: 2px solid var(--accent-primary);
        color: var(--text-primary);
        padding: 1rem;
        border-radius: 4px;
        z-index: 10000;
        font-family: inherit;
        font-size: 0.9rem;
        max-width: 300px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
    `;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    }, 3000);
}

// Global function for other scripts to use
window.showTerminalNotification = showTerminalNotification; 