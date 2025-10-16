document.addEventListener('DOMContentLoaded', function () {
    // Add button click events
    document.getElementById('generateBtn').addEventListener('click', calculatePlan);

    // Enter key functionality
    document.getElementById('totalDebt').addEventListener('keypress', function (e) {
        if (e.key === 'Enter') calculatePlan();
    });
    document.getElementById('weeklyPayment').addEventListener('keypress', function (e) {
        if (e.key === 'Enter') calculatePlan();
    });
});

function getNextTuesday() {
    const today = new Date();
    const dayOfWeek = today.getDay();
    let daysUntilTuesday = (2 - dayOfWeek + 7) % 7;
    if (daysUntilTuesday === 0 && dayOfWeek !== 2) {
        daysUntilTuesday = 7;
    }
    const nextTuesday = new Date(today);
    nextTuesday.setDate(today.getDate() + daysUntilTuesday);
    return nextTuesday;
}

function formatDate(date) {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

function formatCurrency(amount) {
    return 'R' + amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function calculatePlan() {
    // Get values
    const totalDebt = parseFloat(document.getElementById('totalDebt').value);
    const weeklyPayment = parseFloat(document.getElementById('weeklyPayment').value);

    // Reset errors
    document.getElementById('debtError').classList.remove('show');
    document.getElementById('paymentError').classList.remove('show');

    // Validate
    let hasError = false;
    if (!totalDebt || totalDebt <= 0) {
        document.getElementById('debtError').classList.add('show');
        hasError = true;
    }
    if (!weeklyPayment || weeklyPayment <= 0) {
        document.getElementById('paymentError').classList.add('show');
        hasError = true;
    }
    if (hasError) return;

    // Calculate schedule
    const schedule = [];
    let remaining = totalDebt;
    let currentDate = getNextTuesday();
    let week = 1;

    while (remaining > 0) {
        const payment = Math.min(weeklyPayment, remaining);
        remaining -= payment;

        schedule.push({
            week: week,
            date: new Date(currentDate),
            payment: payment,
            remaining: Math.max(0, remaining)
        });

        currentDate.setDate(currentDate.getDate() + 7);
        week++;
    }

    // Update summary
    document.getElementById('summaryDebt').textContent = formatCurrency(totalDebt);
    document.getElementById('summaryPayment').textContent = formatCurrency(weeklyPayment);
    document.getElementById('summaryDate').textContent = formatDate(schedule[schedule.length - 1].date);
    document.getElementById('summaryDuration').textContent = `${schedule.length} weeks (${(schedule.length / 4.33).toFixed(1)} months)`;

    // Build schedule
    const container = document.getElementById('scheduleContainer');
    container.innerHTML = '';

    schedule.forEach(row => {
        const div = document.createElement('div');
        div.className = 'schedule-row' + (row.remaining === 0 ? ' paid' : '');

        div.innerHTML = `
            <div class="week-badge">${row.week}</div>
            <div class="date">${formatDate(row.date)}</div>
            <div class="payment-amount">${formatCurrency(row.payment)}</div>
            <div class="${row.remaining === 0 ? 'paid-badge' : 'remaining'}">
                ${row.remaining === 0 ? 'PAID ✓' : formatCurrency(row.remaining)}
            </div>
        `;

        container.appendChild(div);
    });

    // Show results
    document.getElementById('inputCard').style.display = 'none';
    document.getElementById('results').classList.add('show');

    // Scroll to top
    window.scrollTo(0, 0);
}

function resetForm() {
    document.getElementById('inputCard').style.display = 'block';
    document.getElementById('results').classList.remove('show');
    window.scrollTo(0, 0);
}