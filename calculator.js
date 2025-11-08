/**
 * Financial Freedom Calculator - Main JavaScript
 * Calculates FIRE (Financial Independence, Retire Early) projections
 */

// Global chart instance
let growthChart = null;

// Initialize event listeners when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Auto-calculate monthly savings
    const incomeInput = document.getElementById('monthlyIncome');
    const expensesInput = document.getElementById('monthlyExpenses');
    const savingsInput = document.getElementById('monthlySavings');

    function updateMonthlySavings() {
        const income = parseFloat(incomeInput.value) || 0;
        const expenses = parseFloat(expensesInput.value) || 0;
        const savings = Math.max(0, income - expenses);
        savingsInput.value = savings.toFixed(0);
    }

    incomeInput.addEventListener('input', updateMonthlySavings);
    expensesInput.addEventListener('input', updateMonthlySavings);

    // Add real-time calculation option (optional)
    const allInputs = document.querySelectorAll('input[type="number"]');
    allInputs.forEach(input => {
        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                calculate();
            }
        });
    });
});

/**
 * Main calculation function
 */
function calculate() {
    // Get input values
    const currentAge = parseFloat(document.getElementById('currentAge').value);
    const currentSavings = parseFloat(document.getElementById('currentSavings').value);
    const monthlyIncome = parseFloat(document.getElementById('monthlyIncome').value);
    const monthlyExpenses = parseFloat(document.getElementById('monthlyExpenses').value);
    const monthlySavings = parseFloat(document.getElementById('monthlySavings').value);
    const returnRate = parseFloat(document.getElementById('returnRate').value) / 100;
    const inflationRate = parseFloat(document.getElementById('inflationRate').value) / 100;
    const withdrawalRate = parseFloat(document.getElementById('withdrawalRate').value) / 100;

    // Validate inputs
    if (isNaN(currentAge) || isNaN(currentSavings) || isNaN(monthlyExpenses) || isNaN(monthlySavings)) {
        alert('Please fill in all required fields with valid numbers.');
        return;
    }

    if (monthlySavings <= 0) {
        alert('Your monthly savings must be positive. You need to save money to achieve financial freedom!');
        return;
    }

    // Calculate FIRE number (annual expenses / withdrawal rate)
    const annualExpenses = monthlyExpenses * 12;
    const fireNumber = annualExpenses / withdrawalRate;

    // Calculate real return rate (accounting for inflation)
    const realReturnRate = ((1 + returnRate) / (1 + inflationRate)) - 1;

    // Project wealth over time until FIRE number is reached
    const projection = calculateProjection(
        currentSavings,
        monthlySavings,
        realReturnRate,
        fireNumber
    );

    // Calculate when financial freedom will be achieved
    const yearsToFreedom = projection.yearsToTarget;
    const freedomAge = currentAge + yearsToFreedom;
    const retirementDate = calculateRetirementDate(yearsToFreedom);
    const passiveIncome = fireNumber * withdrawalRate;

    // Display results
    displayResults({
        freedomAge: freedomAge,
        yearsToFreedom: yearsToFreedom,
        fireNumber: fireNumber,
        retirementDate: retirementDate,
        passiveIncome: passiveIncome,
        projection: projection
    });

    // Generate milestones
    generateMilestones(currentAge, currentSavings, fireNumber, projection);

    // Create chart
    createGrowthChart(projection);

    // Show results section with smooth scroll
    const resultsSection = document.getElementById('results');
    resultsSection.style.display = 'block';
    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/**
 * Calculate wealth projection over time
 */
function calculateProjection(initialAmount, monthlyContribution, annualRate, targetAmount) {
    const monthlyRate = annualRate / 12;
    let balance = initialAmount;
    let month = 0;
    const maxMonths = 600; // 50 years max

    const yearlyData = [];
    let yearsToTarget = null;

    // Calculate for each month until target is reached
    while (balance < targetAmount && month < maxMonths) {
        // Add monthly contribution
        balance += monthlyContribution;

        // Apply monthly return
        balance = balance * (1 + monthlyRate);

        month++;

        // Store yearly snapshots
        if (month % 12 === 0) {
            const year = month / 12;
            yearlyData.push({
                year: year,
                age: null, // Will be set later
                balance: balance,
                contributions: monthlyContribution * month,
                gains: balance - (initialAmount + monthlyContribution * month)
            });
        }

        // Check if target reached
        if (balance >= targetAmount && yearsToTarget === null) {
            yearsToTarget = month / 12;
        }
    }

    // If target not reached in timeframe, set to max
    if (yearsToTarget === null) {
        yearsToTarget = maxMonths / 12;
    }

    return {
        yearsToTarget: yearsToTarget,
        finalBalance: balance,
        yearlyData: yearlyData,
        totalContributions: monthlyContribution * month,
        totalGains: balance - (initialAmount + monthlyContribution * month)
    };
}

/**
 * Calculate retirement date
 */
function calculateRetirementDate(yearsFromNow) {
    const today = new Date();
    const retirementDate = new Date(today);
    retirementDate.setFullYear(today.getFullYear() + Math.floor(yearsFromNow));

    const months = Math.round((yearsFromNow - Math.floor(yearsFromNow)) * 12);
    retirementDate.setMonth(today.getMonth() + months);

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    return `${monthNames[retirementDate.getMonth()]} ${retirementDate.getFullYear()}`;
}

/**
 * Display calculation results
 */
function displayResults(results) {
    // Freedom Age
    document.getElementById('freedomAge').textContent = results.freedomAge.toFixed(1) + ' years';
    document.getElementById('freedomYears').textContent =
        results.yearsToFreedom.toFixed(1) + ' years from now';

    // FIRE Number
    document.getElementById('fireNumber').textContent = formatCurrency(results.fireNumber);

    // Retirement Date
    document.getElementById('retirementDate').textContent = results.retirementDate;

    // Passive Income
    document.getElementById('passiveIncome').textContent = formatCurrency(results.passiveIncome);
}

/**
 * Generate milestone achievements
 */
function generateMilestones(currentAge, currentSavings, fireNumber, projection) {
    const milestonesDiv = document.getElementById('milestones');
    milestonesDiv.innerHTML = '';

    const milestones = [
        { percent: 0.25, icon: '🌱', title: '25% to FIRE' },
        { percent: 0.50, icon: '🌿', title: '50% to FIRE - Halfway There!' },
        { percent: 0.75, icon: '🌳', title: '75% to FIRE - Almost There!' },
        { percent: 1.00, icon: '🎉', title: 'Financial Freedom Achieved!' }
    ];

    const currentPercent = currentSavings / fireNumber;

    milestones.forEach(milestone => {
        const targetAmount = fireNumber * milestone.percent;

        // Find when this milestone will be reached
        let yearsToMilestone = 0;
        for (let i = 0; i < projection.yearlyData.length; i++) {
            if (projection.yearlyData[i].balance >= targetAmount) {
                yearsToMilestone = projection.yearlyData[i].year;
                break;
            }
        }

        const milestoneAge = currentAge + yearsToMilestone;
        const achieved = currentPercent >= milestone.percent;

        const milestoneHTML = `
            <div class="milestone" style="${achieved ? 'border-left-color: #10b981;' : ''}">
                <div class="milestone-icon">${milestone.icon}</div>
                <div class="milestone-content">
                    <div class="milestone-title">${milestone.title}</div>
                    <div class="milestone-detail">
                        ${achieved ? 'Achieved! 🎯' :
                        `Target: ${formatCurrency(targetAmount)} | Age ${milestoneAge.toFixed(1)} (${yearsToMilestone.toFixed(1)} years)`}
                    </div>
                </div>
            </div>
        `;

        milestonesDiv.innerHTML += milestoneHTML;
    });
}

/**
 * Create growth projection chart
 */
function createGrowthChart(projection) {
    const currentAge = parseFloat(document.getElementById('currentAge').value);

    // Destroy existing chart if it exists
    if (growthChart) {
        growthChart.destroy();
    }

    const ctx = document.getElementById('growthChart').getContext('2d');

    // Prepare data with age labels
    const labels = projection.yearlyData.map(d => `Age ${(currentAge + d.year).toFixed(0)}`);
    const balanceData = projection.yearlyData.map(d => d.balance);
    const contributionsData = projection.yearlyData.map(d => d.contributions);
    const gainsData = projection.yearlyData.map(d => d.gains);

    growthChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Total Wealth',
                    data: balanceData,
                    borderColor: '#2563eb',
                    backgroundColor: 'rgba(37, 99, 235, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4
                },
                {
                    label: 'Total Contributions',
                    data: contributionsData,
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    borderWidth: 2,
                    borderDash: [5, 5],
                    fill: false,
                    tension: 0.4
                },
                {
                    label: 'Investment Gains',
                    data: gainsData,
                    borderColor: '#f59e0b',
                    backgroundColor: 'rgba(245, 158, 11, 0.1)',
                    borderWidth: 2,
                    borderDash: [5, 5],
                    fill: false,
                    tension: 0.4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            interaction: {
                intersect: false,
                mode: 'index'
            },
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        usePointStyle: true,
                        padding: 15,
                        font: {
                            size: 12,
                            weight: 600
                        }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    titleFont: {
                        size: 14,
                        weight: 'bold'
                    },
                    bodyFont: {
                        size: 13
                    },
                    callbacks: {
                        label: function(context) {
                            let label = context.dataset.label || '';
                            if (label) {
                                label += ': ';
                            }
                            label += formatCurrency(context.parsed.y);
                            return label;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '$' + (value / 1000).toFixed(0) + 'k';
                        },
                        font: {
                            size: 11
                        }
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                },
                x: {
                    ticks: {
                        maxRotation: 45,
                        minRotation: 45,
                        font: {
                            size: 10
                        }
                    },
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

/**
 * Format number as currency
 */
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
}

/**
 * Share calculator on social media
 */
function shareCalculator(platform) {
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent('Check out this Financial Freedom Calculator! Calculate when you can achieve FIRE (Financial Independence, Retire Early)');

    let shareUrl = '';

    switch(platform) {
        case 'twitter':
            shareUrl = `https://twitter.com/intent/tweet?url=${url}&text=${text}`;
            break;
        case 'facebook':
            shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${url}`;
            break;
        case 'linkedin':
            shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
            break;
        default:
            // Fallback to native share if available
            if (navigator.share) {
                navigator.share({
                    title: 'Financial Freedom Calculator',
                    text: text,
                    url: window.location.href
                }).catch(err => console.log('Error sharing:', err));
                return;
            }
    }

    if (shareUrl) {
        window.open(shareUrl, '_blank', 'width=600,height=400');
    }
}

/**
 * Track page views for analytics
 * Replace with your actual analytics code
 */
function trackPageView() {
    // Example: Google Analytics
    // gtag('event', 'page_view', {
    //     page_title: 'Financial Freedom Calculator',
    //     page_location: window.location.href
    // });
}

/**
 * Track calculator usage
 */
function trackCalculation() {
    // Example: Track when users calculate
    // gtag('event', 'calculate', {
    //     event_category: 'Calculator',
    //     event_label: 'FIRE Calculation'
    // });
}

// Call tracking on page load
window.addEventListener('load', trackPageView);
