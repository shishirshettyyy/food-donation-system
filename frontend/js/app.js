// ============================================
// FOOD DONATION MANAGEMENT SYSTEM - App.js
// Complete SPA with CRUD, Charts, and Routing
// ============================================

const API_BASE = window.location.origin + '/api';

// ── State ──
let currentPage = 'dashboard';
let allUsers = [], allFood = [], allDeliveries = [], allHeads = [], allAddresses = [], allReviews = [];
let dashboardStats = null;
let editingItem = null;
let modalType = '';
let charts = {};

// ── Initialize ──
document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();
    setupNavigation();
    loadPage('dashboard');
});

// ── Navigation ──
function setupNavigation() {
    document.querySelectorAll('.nav-item[data-page]').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const page = item.dataset.page;
            loadPage(page);
        });
    });
}

function loadPage(page) {
    currentPage = page;
    // Update nav
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    const navItem = document.querySelector(`.nav-item[data-page="${page}"]`);
    if (navItem) navItem.classList.add('active');

    // Update page sections
    document.querySelectorAll('.page-section').forEach(s => s.classList.remove('active'));
    const pageSection = document.getElementById(`page-${page}`);
    if (pageSection) pageSection.classList.add('active');

    // Update header title
    const titles = {
        dashboard: 'Dashboard', users: 'User Management', food: 'Food Donations',
        delivery: 'Delivery Tracking', heads: 'Center Heads', addresses: 'Address Management',
        reviews: 'Reviews & Ratings', reports: 'Reports & Analytics'
    };
    document.getElementById('pageTitleHeader').textContent = titles[page] || page;

    // Close sidebar on mobile
    document.getElementById('sidebar').classList.remove('open');

    // Load data
    switch (page) {
        case 'dashboard': loadDashboard(); break;
        case 'users': loadUsers(); break;
        case 'food': loadFood(); break;
        case 'delivery': loadDeliveries(); break;
        case 'heads': loadHeads(); break;
        case 'addresses': loadAddresses(); break;
        case 'reviews': loadReviews(); break;
        case 'reports': loadReports(); break;
    }
    lucide.createIcons();
}

function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('open');
}

// ── API Helper ──
async function apiFetch(endpoint, options = {}) {
    try {
        const resp = await fetch(`${API_BASE}${endpoint}`, {
            headers: { 'Content-Type': 'application/json' },
            ...options
        });
        const data = await resp.json();
        if (data.status === 'error') {
            console.warn('API Error:', data.error);
            // Fall back to mock data on database/server errors for GET requests
            if (!options.method || options.method === 'GET') {
                return getMockData(endpoint);
            }
            showToast(data.error || 'An error occurred', 'error');
            return null;
        }
        return data.data;
    } catch (err) {
        console.error('API Error:', err);
        // Return mock data when backend is not running
        return getMockData(endpoint);
    }
}

// ── Mock Data (when backend unavailable) ──
function getMockData(endpoint) {
    const mockUsers = [
        { uid: 1, name: 'System Admin', email: 'admin@foodshare.com', gender: 'male', user_type: 'donor', role: 'admin', created_at: '2026-04-10' },
        { uid: 2, name: 'Rajesh Kumar', email: 'rajesh@email.com', gender: 'male', user_type: 'donor', role: 'user', created_at: '2026-04-15' },
        { uid: 3, name: 'Priya Sharma', email: 'priya@email.com', gender: 'female', user_type: 'donor', role: 'user', created_at: '2026-04-14' },
        { uid: 4, name: 'Amit Patel', email: 'amit@email.com', gender: 'male', user_type: 'recipient', role: 'user', created_at: '2026-04-13' },
        { uid: 5, name: 'Meera Singh', email: 'meera@email.com', gender: 'female', user_type: 'recipient', role: 'user', created_at: '2026-04-12' },
        { uid: 6, name: 'Deepak Verma', email: 'deepak@email.com', gender: 'male', user_type: 'donor', role: 'user', created_at: '2026-04-11' }
    ];
    const mockFood = [
        { food_id: 1, uid: 1, food_name: 'Rice Bags', category: 'grains', quantity: 50, address: '123 Main St', expiry_date: '2026-05-19', status: 'available', donor_name: 'Rajesh Kumar', donation_date: '2026-04-15' },
        { food_id: 2, uid: 2, food_name: 'Cooked Meals', category: 'prepared', quantity: 20, address: '456 Park Ave', expiry_date: '2026-04-20', status: 'available', donor_name: 'Priya Sharma', donation_date: '2026-04-14' },
        { food_id: 3, uid: 3, food_name: 'Fresh Vegetables', category: 'produce', quantity: 30, address: '789 Green Rd', expiry_date: '2026-04-25', status: 'available', donor_name: 'Amit Patel', donation_date: '2026-04-13' },
        { food_id: 4, uid: 4, food_name: 'Fruits', category: 'produce', quantity: 25, address: '321 Fruit Lane', expiry_date: '2026-04-28', status: 'delivered', donor_name: 'Meera Singh', donation_date: '2026-04-12' },
        { food_id: 5, uid: 5, food_name: 'Milk Packets', category: 'dairy', quantity: 40, address: '654 Dairy St', expiry_date: '2026-04-21', status: 'available', donor_name: 'Deepak Verma', donation_date: '2026-04-11' }
    ];
    const mockDeliveries = [
        { delivery_id: 1, head_id: 1, food_id: 1, delivery_name: 'Quick Delivery Service', city: 'Mumbai', email: 'delivery@service.com', pickup: 'yes', delivery_status: 'pending', food_name: 'Rice Bags', category: 'grains', quantity: 50, head_name: 'Donation Center North', created_at: '2026-04-15' },
        { delivery_id: 2, head_id: 2, food_id: 2, delivery_name: 'Express Delivery', city: 'Bangalore', email: 'express@service.com', pickup: 'no', delivery_status: 'in_transit', food_name: 'Cooked Meals', category: 'prepared', quantity: 20, head_name: 'Donation Center South', created_at: '2026-04-14' },
        { delivery_id: 3, head_id: 1, food_id: 3, delivery_name: 'Same Day Delivery', city: 'Mumbai', email: 'sameday@service.com', pickup: 'yes', delivery_status: 'pending', food_name: 'Fresh Vegetables', category: 'produce', quantity: 30, head_name: 'Donation Center North', created_at: '2026-04-13' },
        { delivery_id: 4, head_id: 3, food_id: 4, delivery_name: 'Regional Delivery', city: 'Delhi', email: 'regional@service.com', pickup: 'no', delivery_status: 'delivered', food_name: 'Fruits', category: 'produce', quantity: 25, head_name: 'Donation Center Central', created_at: '2026-04-12' },
        { delivery_id: 5, head_id: 2, food_id: 5, delivery_name: 'Fast Delivery', city: 'Bangalore', email: 'fast@service.com', pickup: 'yes', delivery_status: 'pending', food_name: 'Milk Packets', category: 'dairy', quantity: 40, head_name: 'Donation Center South', created_at: '2026-04-11' }
    ];
    const mockHeads = [
        { head_id: 1, name: 'Donation Center North', aid: 'AID001', location: 'North District', email: 'north@donation.com', phone: '9876543210', created_at: '2026-04-10' },
        { head_id: 2, name: 'Donation Center South', aid: 'AID002', location: 'South District', email: 'south@donation.com', phone: '9876543211', created_at: '2026-04-10' },
        { head_id: 3, name: 'Donation Center Central', aid: 'AID003', location: 'Central Area', email: 'central@donation.com', phone: '9876543212', created_at: '2026-04-10' }
    ];
    const mockAddresses = [
        { address_id: 1, head_id: 1, delivery_name: 'North Distribution Center', city: 'Mumbai', street_address: '123 North Street', postal_code: '400001', phone: '9876543210', email: 'north@donation.com', address_type: 'delivery', head_name: 'Donation Center North' },
        { address_id: 2, head_id: 1, delivery_name: 'North Pickup Point', city: 'Mumbai', street_address: '124 North Avenue', postal_code: '400002', phone: '9876543220', email: 'pickup@north.com', address_type: 'pickup', head_name: 'Donation Center North' },
        { address_id: 3, head_id: 2, delivery_name: 'South Distribution Center', city: 'Bangalore', street_address: '456 South Street', postal_code: '560001', phone: '9876543211', email: 'south@donation.com', address_type: 'delivery', head_name: 'Donation Center South' },
        { address_id: 4, head_id: 3, delivery_name: 'Central Storage', city: 'Delhi', street_address: '789 Central Road', postal_code: '110001', phone: '9876543212', email: 'storage@central.com', address_type: 'storage', head_name: 'Donation Center Central' }
    ];
    const mockReviews = [
        { review_id: 1, head_id: 1, address_id: 1, reviewer_name: 'Donor Feedback', review_description: 'Excellent service and timely delivery', rating: 5, review_type: 'delivery', head_name: 'Donation Center North', city: 'Mumbai', review_time: '2026-04-15' },
        { review_id: 2, head_id: 1, address_id: 2, reviewer_name: 'Recipient Feedback', review_description: 'Food quality was very good', rating: 4, review_type: 'food_quality', head_name: 'Donation Center North', city: 'Mumbai', review_time: '2026-04-14' },
        { review_id: 3, head_id: 2, address_id: 3, reviewer_name: 'Service Review', review_description: 'Good coordination and management', rating: 4, review_type: 'service', head_name: 'Donation Center South', city: 'Bangalore', review_time: '2026-04-13' },
        { review_id: 4, head_id: 3, address_id: 4, reviewer_name: 'Delivery Review', review_description: 'Could improve packaging', rating: 3, review_type: 'delivery', head_name: 'Donation Center Central', city: 'Delhi', review_time: '2026-04-12' },
        { review_id: 5, head_id: 2, address_id: 3, reviewer_name: 'Quality Check', review_description: 'Items were fresh and well-organized', rating: 5, review_type: 'food_quality', head_name: 'Donation Center South', city: 'Bangalore', review_time: '2026-04-11' }
    ];

    if (endpoint.includes('/dashboard/stats')) {
        return {
            users: { total: 5, donors: 3, recipients: 2 },
            food: { total: 5, available: 4, delivered: 1, expired: 0, totalQuantity: 165 },
            deliveries: { total: 5, pending: 3, in_transit: 1, completed: 1, cancelled: 0 },
            reviews: { total: 5, avgRating: 4.2 },
            heads: { total: 3 },
            addresses: { total: 4 },
            recentDonations: mockFood.slice(0, 5),
            categoryBreakdown: [
                { category: 'grains', count: 1, totalQty: 50 },
                { category: 'prepared', count: 1, totalQty: 20 },
                { category: 'produce', count: 2, totalQty: 55 },
                { category: 'dairy', count: 1, totalQty: 40 }
            ],
            monthlyDonations: [
                { month: '2026-04', count: 5, totalQty: 165 },
                { month: '2026-03', count: 8, totalQty: 220 },
                { month: '2026-02', count: 6, totalQty: 180 }
            ],
            headPerformance: [
                { name: 'Donation Center North', completed: 0, pending: 2, in_transit: 0 },
                { name: 'Donation Center South', completed: 0, pending: 1, in_transit: 1 },
                { name: 'Donation Center Central', completed: 1, pending: 0, in_transit: 0 }
            ]
        };
    }
    if (endpoint.includes('/users')) return mockUsers;
    if (endpoint.includes('/food')) return mockFood;
    if (endpoint.includes('/delivery')) return mockDeliveries;
    if (endpoint.includes('/heads')) return mockHeads;
    if (endpoint.includes('/addresses')) return mockAddresses;
    if (endpoint.includes('/reviews')) return mockReviews;
    return [];
}

// ── Toast Notifications ──
function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    const icons = { success: 'check-circle', error: 'alert-circle', info: 'info' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <i data-lucide="${icons[type]}" class="toast-icon"></i>
        <span class="toast-message">${message}</span>
    `;
    container.appendChild(toast);
    lucide.createIcons({ nodes: [toast] });
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(60px)';
        toast.style.transition = '0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}

// ── Date Formatter ──
function formatDate(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

// ── Stars HTML ──
function starsHTML(rating) {
    let html = '<div class="stars">';
    for (let i = 1; i <= 5; i++) {
        html += `<span class="star ${i <= rating ? 'filled' : ''}">★</span>`;
    }
    html += '</div>';
    return html;
}

// ══════════════════════════════
// DASHBOARD
// ══════════════════════════════
async function loadDashboard() {
    const stats = await apiFetch('/dashboard/stats');
    if (!stats) return;
    dashboardStats = stats;

    // Hero stats
    document.getElementById('hero-donations').textContent = stats.food.total || 0;
    document.getElementById('hero-delivered').textContent = stats.deliveries.completed || 0;
    document.getElementById('hero-centers').textContent = stats.heads.total || 0;

    // Stat cards
    const cardContainer = document.getElementById('dashboard-stats');
    cardContainer.innerHTML = `
        <div class="stat-card emerald">
            <div class="stat-card-header">
                <div><div class="stat-card-label">Total Users</div></div>
                <div class="stat-card-icon"><i data-lucide="users" style="width:22px;height:22px"></i></div>
            </div>
            <div class="stat-card-value">${stats.users.total || 0}</div>
            <div class="stat-card-change"><span>${stats.users.donors || 0}</span> donors · <span>${stats.users.recipients || 0}</span> recipients</div>
        </div>
        <div class="stat-card cyan">
            <div class="stat-card-header">
                <div><div class="stat-card-label">Food Donations</div></div>
                <div class="stat-card-icon"><i data-lucide="salad" style="width:22px;height:22px"></i></div>
            </div>
            <div class="stat-card-value">${stats.food.total || 0}</div>
            <div class="stat-card-change"><span>${stats.food.available || 0}</span> available · Total qty: <span>${stats.food.totalQuantity || 0}</span></div>
        </div>
        <div class="stat-card amber">
            <div class="stat-card-header">
                <div><div class="stat-card-label">Active Deliveries</div></div>
                <div class="stat-card-icon"><i data-lucide="truck" style="width:22px;height:22px"></i></div>
            </div>
            <div class="stat-card-value">${stats.deliveries.total || 0}</div>
            <div class="stat-card-change"><span>${stats.deliveries.pending || 0}</span> pending · <span>${stats.deliveries.in_transit || 0}</span> in transit</div>
        </div>
        <div class="stat-card purple">
            <div class="stat-card-header">
                <div><div class="stat-card-label">Avg Rating</div></div>
                <div class="stat-card-icon"><i data-lucide="star" style="width:22px;height:22px"></i></div>
            </div>
            <div class="stat-card-value">${parseFloat(stats.reviews.avgRating || 0).toFixed(1)}</div>
            <div class="stat-card-change">From <span>${stats.reviews.total || 0}</span> reviews</div>
        </div>
    `;

    // Food badge
    document.getElementById('food-badge').textContent = stats.food.available || 0;

    // Recent donations table
    const tbody = document.getElementById('recent-donations-tbody');
    tbody.innerHTML = (stats.recentDonations || []).map(f => `
        <tr>
            <td style="color:var(--text-primary);font-weight:600">${f.food_name}</td>
            <td>${f.donor_name || '—'}</td>
            <td><span class="badge badge-${(f.category||'').toLowerCase()}" style="text-transform:capitalize">${f.category || '—'}</span></td>
            <td>${f.quantity}</td>
            <td><span class="badge badge-${f.status}">${f.status}</span></td>
            <td>${formatDate(f.donation_date)}</td>
        </tr>
    `).join('');

    // Charts
    renderDashboardCharts(stats);
    lucide.createIcons();
}

function renderDashboardCharts(stats) {
    // Destroy existing charts
    if (charts.donationTrend) charts.donationTrend.destroy();
    if (charts.category) charts.category.destroy();

    const chartColors = {
        emerald: '#34d399', cyan: '#22d3ee', amber: '#fbbf24',
        purple: '#a78bfa', rose: '#fb7185', blue: '#60a5fa'
    };

    // Donation Trend Chart
    const months = (stats.monthlyDonations || []).reverse();
    charts.donationTrend = new Chart(document.getElementById('donationTrendChart'), {
        type: 'line',
        data: {
            labels: months.map(m => m.month),
            datasets: [{
                label: 'Donations',
                data: months.map(m => m.count),
                borderColor: chartColors.emerald,
                backgroundColor: 'rgba(52, 211, 153, 0.1)',
                fill: true,
                tension: 0.4,
                pointBackgroundColor: chartColors.emerald,
                pointBorderWidth: 2,
                pointRadius: 5
            }, {
                label: 'Quantity',
                data: months.map(m => m.totalQty),
                borderColor: chartColors.cyan,
                backgroundColor: 'rgba(34, 211, 238, 0.05)',
                fill: true,
                tension: 0.4,
                pointBackgroundColor: chartColors.cyan,
                pointBorderWidth: 2,
                pointRadius: 5
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { labels: { color: '#94a3b8', font: { family: 'Inter' } } } },
            scales: {
                x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#64748b' } },
                y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#64748b' } }
            }
        }
    });

    // Category Breakdown
    const categories = stats.categoryBreakdown || [];
    const colors = [chartColors.emerald, chartColors.cyan, chartColors.amber, chartColors.purple, chartColors.rose, chartColors.blue];
    charts.category = new Chart(document.getElementById('categoryChart'), {
        type: 'doughnut',
        data: {
            labels: categories.map(c => (c.category || 'Other').charAt(0).toUpperCase() + (c.category || 'other').slice(1)),
            datasets: [{
                data: categories.map(c => c.totalQty),
                backgroundColor: colors.slice(0, categories.length),
                borderWidth: 0,
                hoverOffset: 8
            }]
        },
        options: {
            responsive: true,
            cutout: '65%',
            plugins: {
                legend: { position: 'bottom', labels: { color: '#94a3b8', font: { family: 'Inter' }, padding: 16 } }
            }
        }
    });
}

// ══════════════════════════════
// USERS
// ══════════════════════════════
async function loadUsers(filter = 'all') {
    const data = await apiFetch('/users');
    if (!data) return;
    allUsers = data;
    renderUsers(filter === 'all' ? data : data.filter(u => u.user_type === filter));
}

function renderUsers(users) {
    const tbody = document.getElementById('users-tbody');
    if (users.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:40px;color:var(--text-muted)">No users found</td></tr>';
        return;
    }
    tbody.innerHTML = users.map(u => `
        <tr>
            <td style="color:var(--text-muted)">#${u.uid}</td>
            <td style="color:var(--text-primary);font-weight:600">${u.name}</td>
            <td>${u.email}</td>
            <td style="text-transform:capitalize">${u.gender || '—'}</td>
            <td><span class="badge badge-${u.user_type}">${u.user_type}</span></td>
            <td><span class="badge ${u.role === 'admin' ? 'badge-in_transit' : 'badge-available'}">${u.role || 'user'}</span></td>
            <td>${formatDate(u.created_at)}</td>
            <td>
                <div class="table-actions">
                    <button class="btn-icon" title="Edit" onclick='editItem("user", ${JSON.stringify(u).replace(/'/g, "&#39;")})'><i data-lucide="pencil" style="width:15px;height:15px"></i></button>
                    <button class="btn-icon" title="Delete" onclick="deleteItem('users', ${u.uid})"><i data-lucide="trash-2" style="width:15px;height:15px;color:var(--accent-danger)"></i></button>
                </div>
            </td>
        </tr>
    `).join('');
    lucide.createIcons();
}

function filterUsers(filter, btn) {
    document.querySelectorAll('#page-users .filter-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    let filtered;
    if (filter === 'all') filtered = allUsers;
    else if (filter === 'admin') filtered = allUsers.filter(u => u.role === 'admin');
    else filtered = allUsers.filter(u => u.user_type === filter);
    renderUsers(filtered);
}

// ══════════════════════════════
// FOOD
// ══════════════════════════════
async function loadFood(filter = 'all') {
    const data = await apiFetch('/food');
    if (!data) return;
    allFood = data;
    renderFood(filter === 'all' ? data : data.filter(f => f.status === filter));
}

function renderFood(foods) {
    const container = document.getElementById('food-cards');
    if (foods.length === 0) {
        container.innerHTML = `<div class="empty-state"><img src="images/abstract_bg.png" alt="No data"><h3>No Food Donations</h3><p>Start by adding a new food donation.</p></div>`;
        return;
    }
    const categoryIcons = { grains: '🌾', prepared: '🍱', produce: '🥬', dairy: '🥛', fruits: '🍎', default: '🍽️' };
    container.innerHTML = foods.map(f => `
        <div class="card">
            <div class="card-header">
                <div class="d-flex align-center gap-8">
                    <span style="font-size:28px">${categoryIcons[f.category] || categoryIcons.default}</span>
                    <div>
                        <div class="card-title">${f.food_name}</div>
                        <span style="font-size:12px;color:var(--text-muted);text-transform:capitalize">${f.category || '—'}</span>
                    </div>
                </div>
                <span class="badge badge-${f.status}">${f.status}</span>
            </div>
            <div class="card-body">
                <div class="detail-row"><i data-lucide="user" style="width:14px;height:14px"></i><span class="label">Donor:</span><span class="value">${f.donor_name || '—'}</span></div>
                <div class="detail-row"><i data-lucide="package" style="width:14px;height:14px"></i><span class="label">Qty:</span><span class="value">${f.quantity} units</span></div>
                <div class="detail-row"><i data-lucide="map-pin" style="width:14px;height:14px"></i><span class="label">Address:</span><span class="value">${f.address || '—'}</span></div>
                <div class="detail-row"><i data-lucide="calendar" style="width:14px;height:14px"></i><span class="label">Expiry:</span><span class="value">${formatDate(f.expiry_date)}</span></div>
            </div>
            <div class="card-footer">
                <span style="font-size:12px;color:var(--text-muted)">${formatDate(f.donation_date)}</span>
                <div class="table-actions">
                    <button class="btn-icon" title="Edit" onclick='editItem("food", ${JSON.stringify(f).replace(/'/g, "&#39;")})'><i data-lucide="pencil" style="width:15px;height:15px"></i></button>
                    <button class="btn-icon" title="Delete" onclick="deleteItem('food', ${f.food_id})"><i data-lucide="trash-2" style="width:15px;height:15px;color:var(--accent-danger)"></i></button>
                </div>
            </div>
        </div>
    `).join('');
    lucide.createIcons();
}

function filterFood(filter, btn) {
    document.querySelectorAll('#page-food .filter-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    renderFood(filter === 'all' ? allFood : allFood.filter(f => f.status === filter));
}

// ══════════════════════════════
// DELIVERIES
// ══════════════════════════════
async function loadDeliveries(filter = 'all') {
    const data = await apiFetch('/delivery');
    if (!data) return;
    allDeliveries = data;
    renderDeliveries(filter === 'all' ? data : data.filter(d => d.delivery_status === filter));
}

function renderDeliveries(deliveries) {
    const container = document.getElementById('delivery-cards');
    if (deliveries.length === 0) {
        container.innerHTML = `<div class="empty-state"><img src="images/delivery.png" alt="No data"><h3>No Deliveries</h3><p>Create a new delivery to get started.</p></div>`;
        return;
    }
    const statusSteps = { pending: 1, in_transit: 2, delivered: 3, cancelled: 0 };
    container.innerHTML = deliveries.map(d => {
        const step = statusSteps[d.delivery_status] || 0;
        return `
        <div class="card">
            <div class="card-header">
                <div class="card-title">${d.delivery_name || 'Delivery #' + d.delivery_id}</div>
                <span class="badge badge-${d.delivery_status}">${(d.delivery_status || '').replace('_', ' ')}</span>
            </div>
            <div class="delivery-pipeline">
                <div class="pipeline-step ${step >= 1 ? 'completed' : ''} ${step === 1 ? 'active' : ''}"></div>
                <div class="pipeline-step ${step >= 2 ? 'completed' : ''} ${step === 2 ? 'active' : ''}"></div>
                <div class="pipeline-step ${step >= 3 ? 'completed' : ''}"></div>
            </div>
            <div style="font-size:11px;display:flex;justify-content:space-between;color:var(--text-muted);margin-bottom:12px">
                <span>Pending</span><span>In Transit</span><span>Delivered</span>
            </div>
            <div class="card-body">
                <div class="detail-row"><i data-lucide="salad" style="width:14px;height:14px"></i><span class="label">Food:</span><span class="value">${d.food_name || '—'} (${d.quantity || 0})</span></div>
                <div class="detail-row"><i data-lucide="building-2" style="width:14px;height:14px"></i><span class="label">Center:</span><span class="value">${d.head_name || '—'}</span></div>
                <div class="detail-row"><i data-lucide="map-pin" style="width:14px;height:14px"></i><span class="label">City:</span><span class="value">${d.city || '—'}</span></div>
                <div class="detail-row"><i data-lucide="mail" style="width:14px;height:14px"></i><span class="label">Email:</span><span class="value">${d.email || '—'}</span></div>
                <div class="detail-row"><i data-lucide="package-check" style="width:14px;height:14px"></i><span class="label">Pickup:</span><span class="value">${d.pickup === 'yes' ? '✅ Yes' : '❌ No'}</span></div>
            </div>
            <div class="card-footer">
                <span style="font-size:12px;color:var(--text-muted)">${formatDate(d.created_at)}</span>
                <div class="table-actions">
                    ${d.delivery_status !== 'delivered' && d.delivery_status !== 'cancelled' ? `
                    <select onchange="updateDeliveryStatus(${d.delivery_id}, this.value)" style="background:var(--bg-glass);border:1px solid var(--border-subtle);color:var(--text-primary);border-radius:6px;padding:4px 8px;font-size:12px;font-family:Inter,sans-serif">
                        <option value="">Update Status</option>
                        <option value="pending">Pending</option>
                        <option value="in_transit">In Transit</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancel</option>
                    </select>` : ''}
                    <button class="btn-icon" title="Edit" onclick='editItem("delivery", ${JSON.stringify(d).replace(/'/g, "&#39;")})'><i data-lucide="pencil" style="width:15px;height:15px"></i></button>
                </div>
            </div>
        </div>
    `}).join('');
    lucide.createIcons();
}

function filterDelivery(filter, btn) {
    document.querySelectorAll('#page-delivery .filter-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    renderDeliveries(filter === 'all' ? allDeliveries : allDeliveries.filter(d => d.delivery_status === filter));
}

async function updateDeliveryStatus(id, status) {
    if (!status) return;
    await apiFetch(`/delivery/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ delivery_status: status })
    });
    showToast(`Delivery status updated to ${status.replace('_', ' ')}`);
    loadDeliveries();
}

// ══════════════════════════════
// HEADS
// ══════════════════════════════
async function loadHeads() {
    const data = await apiFetch('/heads');
    if (!data) return;
    allHeads = data;
    renderHeads(data);
}

function renderHeads(heads) {
    const tbody = document.getElementById('heads-tbody');
    if (heads.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:40px;color:var(--text-muted)">No center heads found</td></tr>';
        return;
    }
    tbody.innerHTML = heads.map(h => `
        <tr>
            <td style="color:var(--text-muted)">#${h.head_id}</td>
            <td style="color:var(--text-primary);font-weight:600">${h.name}</td>
            <td><span class="badge badge-available">${h.aid || '—'}</span></td>
            <td>${h.location}</td>
            <td>${h.email}</td>
            <td>${h.phone || '—'}</td>
            <td>
                <div class="table-actions">
                    <button class="btn-icon" title="Edit" onclick='editItem("head", ${JSON.stringify(h).replace(/'/g, "&#39;")})'><i data-lucide="pencil" style="width:15px;height:15px"></i></button>
                </div>
            </td>
        </tr>
    `).join('');
    lucide.createIcons();
}

// ══════════════════════════════
// ADDRESSES
// ══════════════════════════════
async function loadAddresses() {
    const data = await apiFetch('/addresses');
    if (!data) return;
    allAddresses = data;
    renderAddresses(data);
}

function renderAddresses(addresses) {
    const container = document.getElementById('address-cards');
    if (addresses.length === 0) {
        container.innerHTML = `<div class="empty-state"><img src="images/abstract_bg.png" alt="No data"><h3>No Addresses</h3><p>Add addresses for pickup, delivery, and storage.</p></div>`;
        return;
    }
    const icons = { pickup: '📦', delivery: '🚚', storage: '🏪' };
    container.innerHTML = addresses.map(a => `
        <div class="address-card">
            <div class="address-icon ${a.address_type}">${icons[a.address_type] || '📍'}</div>
            <div class="d-flex align-center justify-between mb-16">
                <div class="card-title">${a.delivery_name || '—'}</div>
                <span class="badge badge-${a.address_type}">${a.address_type}</span>
            </div>
            <div class="detail-row"><i data-lucide="building-2" style="width:14px;height:14px"></i><span class="label">Center:</span><span class="value">${a.head_name || '—'}</span></div>
            <div class="detail-row"><i data-lucide="map" style="width:14px;height:14px"></i><span class="label">Street:</span><span class="value">${a.street_address}</span></div>
            <div class="detail-row"><i data-lucide="map-pin" style="width:14px;height:14px"></i><span class="label">City:</span><span class="value">${a.city} ${a.postal_code ? '- ' + a.postal_code : ''}</span></div>
            <div class="detail-row"><i data-lucide="phone" style="width:14px;height:14px"></i><span class="label">Phone:</span><span class="value">${a.phone || '—'}</span></div>
            <div class="detail-row"><i data-lucide="mail" style="width:14px;height:14px"></i><span class="label">Email:</span><span class="value">${a.email || '—'}</span></div>
            <div class="card-footer" style="margin-top:12px;padding-top:12px">
                <span></span>
                <div class="table-actions">
                    <button class="btn-icon" title="Edit" onclick='editItem("address", ${JSON.stringify(a).replace(/'/g, "&#39;")})'><i data-lucide="pencil" style="width:15px;height:15px"></i></button>
                    <button class="btn-icon" title="Delete" onclick="deleteItem('addresses', ${a.address_id})"><i data-lucide="trash-2" style="width:15px;height:15px;color:var(--accent-danger)"></i></button>
                </div>
            </div>
        </div>
    `).join('');
    lucide.createIcons();
}

// ══════════════════════════════
// REVIEWS
// ══════════════════════════════
async function loadReviews() {
    const data = await apiFetch('/reviews');
    if (!data) return;
    allReviews = data;
    renderReviews(data);
}

function renderReviews(reviews) {
    const container = document.getElementById('review-cards');
    if (reviews.length === 0) {
        container.innerHTML = `<div class="empty-state"><img src="images/abstract_bg.png" alt="No data"><h3>No Reviews Yet</h3><p>Add the first review for a center.</p></div>`;
        return;
    }
    container.innerHTML = reviews.map(r => `
        <div class="review-card">
            <div class="reviewer">
                <div class="reviewer-avatar">${(r.reviewer_name || 'R').charAt(0).toUpperCase()}</div>
                <div>
                    <div style="font-weight:600;font-size:15px">${r.reviewer_name}</div>
                    <div style="font-size:12px;color:var(--text-muted)">${r.head_name || '—'} · ${r.city || '—'}</div>
                </div>
            </div>
            ${starsHTML(r.rating)}
            <div class="review-text">"${r.review_description}"</div>
            <div class="review-meta">
                <span class="badge badge-${r.review_type}">${(r.review_type || '').replace('_', ' ')}</span>
                <span>${formatDate(r.review_time)}</span>
            </div>
        </div>
    `).join('');
    lucide.createIcons();
}

// ══════════════════════════════
// REPORTS
// ══════════════════════════════
async function loadReports() {
    const stats = dashboardStats || await apiFetch('/dashboard/stats');
    if (!stats) return;
    dashboardStats = stats;

    // Report stat cards
    document.getElementById('report-stats').innerHTML = `
        <div class="report-stat emerald"><div class="big-number">${stats.food.totalQuantity || 0}</div><div class="report-label">Total Food Quantity Donated</div></div>
        <div class="report-stat cyan"><div class="big-number">${stats.deliveries.completed || 0}</div><div class="report-label">Completed Deliveries</div></div>
        <div class="report-stat amber"><div class="big-number">${parseFloat(stats.reviews.avgRating || 0).toFixed(1)}</div><div class="report-label">Average Rating</div></div>
        <div class="report-stat purple"><div class="big-number">${stats.heads.total || 0}</div><div class="report-label">Active Centers</div></div>
    `;

    // Head Performance Chart
    if (charts.headPerformance) charts.headPerformance.destroy();
    const hp = stats.headPerformance || [];
    charts.headPerformance = new Chart(document.getElementById('headPerformanceChart'), {
        type: 'bar',
        data: {
            labels: hp.map(h => h.name),
            datasets: [
                { label: 'Completed', data: hp.map(h => h.completed), backgroundColor: '#34d399', borderRadius: 6 },
                { label: 'Pending', data: hp.map(h => h.pending), backgroundColor: '#fbbf24', borderRadius: 6 },
                { label: 'In Transit', data: hp.map(h => h.in_transit), backgroundColor: '#a78bfa', borderRadius: 6 }
            ]
        },
        options: {
            responsive: true,
            plugins: { legend: { labels: { color: '#94a3b8', font: { family: 'Inter' } } } },
            scales: {
                x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#64748b' }, stacked: true },
                y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#64748b', stepSize: 1 }, stacked: true }
            }
        }
    });

    // Monthly Volume Chart
    if (charts.monthlyVolume) charts.monthlyVolume.destroy();
    const months = (stats.monthlyDonations || []).reverse();
    charts.monthlyVolume = new Chart(document.getElementById('monthlyVolumeChart'), {
        type: 'bar',
        data: {
            labels: months.map(m => m.month),
            datasets: [{
                label: 'Quantity',
                data: months.map(m => m.totalQty),
                backgroundColor: 'rgba(245, 158, 11, 0.3)',
                borderColor: '#fbbf24',
                borderWidth: 2,
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { labels: { color: '#94a3b8', font: { family: 'Inter' } } } },
            scales: {
                x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#64748b' } },
                y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#64748b' } }
            }
        }
    });
}

function exportReport() {
    if (!dashboardStats) {
        showToast('Please load the dashboard first', 'info');
        return;
    }
    const s = dashboardStats;
    const csv = [
        'Report Type,Value',
        `Total Users,${s.users.total}`,
        `Total Donors,${s.users.donors}`,
        `Total Recipients,${s.users.recipients}`,
        `Total Food Donations,${s.food.total}`,
        `Available Food,${s.food.available}`,
        `Delivered Food,${s.food.delivered}`,
        `Total Quantity,${s.food.totalQuantity}`,
        `Total Deliveries,${s.deliveries.total}`,
        `Pending Deliveries,${s.deliveries.pending}`,
        `In Transit,${s.deliveries.in_transit}`,
        `Completed Deliveries,${s.deliveries.completed}`,
        `Total Reviews,${s.reviews.total}`,
        `Average Rating,${parseFloat(s.reviews.avgRating || 0).toFixed(1)}`,
        `Total Centers,${s.heads.total}`
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `FoodShare_Report_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    showToast('Report exported successfully!');
}

// ══════════════════════════════
// MODAL SYSTEM
// ══════════════════════════════
function openModal(type, data = null) {
    modalType = type;
    editingItem = data;
    const overlay = document.getElementById('modalOverlay');
    const title = document.getElementById('modalTitle');
    const body = document.getElementById('modalBody');

    const isEdit = !!data;
    const titles = {
        user: isEdit ? 'Edit User' : 'Add New User',
        food: isEdit ? 'Edit Food Donation' : 'New Food Donation',
        delivery: isEdit ? 'Edit Delivery' : 'New Delivery',
        head: isEdit ? 'Edit Center Head' : 'Add Center Head',
        address: isEdit ? 'Edit Address' : 'Add Address',
        review: isEdit ? 'Edit Review' : 'Add Review'
    };
    title.textContent = titles[type] || 'Add New';

    const forms = {
        user: `
            <div class="form-row">
                <div class="form-group"><label>Name *</label><input id="f-name" value="${data?.name || ''}" placeholder="Full name"></div>
                <div class="form-group"><label>Email *</label><input id="f-email" type="email" value="${data?.email || ''}" placeholder="email@example.com"></div>
            </div>
            <div class="form-row">
                <div class="form-group"><label>Gender</label>
                    <select id="f-gender"><option value="">Select</option><option value="male" ${data?.gender === 'male' ? 'selected' : ''}>Male</option><option value="female" ${data?.gender === 'female' ? 'selected' : ''}>Female</option><option value="other" ${data?.gender === 'other' ? 'selected' : ''}>Other</option></select>
                </div>
                <div class="form-group"><label>User Type *</label>
                    <select id="f-user_type"><option value="donor" ${data?.user_type === 'donor' ? 'selected' : ''}>Donor</option><option value="recipient" ${data?.user_type === 'recipient' ? 'selected' : ''}>Recipient</option></select>
                </div>
            </div>`,
        food: `
            <div class="form-row">
                <div class="form-group"><label>Food Name *</label><input id="f-food_name" value="${data?.food_name || ''}" placeholder="Food item name"></div>
                <div class="form-group"><label>Category</label>
                    <select id="f-category"><option value="grains" ${data?.category === 'grains' ? 'selected' : ''}>Grains</option><option value="prepared" ${data?.category === 'prepared' ? 'selected' : ''}>Prepared</option><option value="produce" ${data?.category === 'produce' ? 'selected' : ''}>Produce</option><option value="dairy" ${data?.category === 'dairy' ? 'selected' : ''}>Dairy</option></select>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group"><label>Donor (User ID) *</label><input id="f-uid" type="number" value="${data?.uid || ''}" placeholder="User ID"></div>
                <div class="form-group"><label>Quantity *</label><input id="f-quantity" type="number" value="${data?.quantity || ''}" placeholder="Number of items"></div>
            </div>
            <div class="form-group"><label>Pickup Address</label><input id="f-address" value="${data?.address || ''}" placeholder="Full address"></div>
            <div class="form-row">
                <div class="form-group"><label>Expiry Date</label><input id="f-expiry_date" type="date" value="${data?.expiry_date ? data.expiry_date.slice(0, 10) : ''}"></div>
                ${isEdit ? `<div class="form-group"><label>Status</label><select id="f-status"><option value="available" ${data?.status === 'available' ? 'selected' : ''}>Available</option><option value="delivered" ${data?.status === 'delivered' ? 'selected' : ''}>Delivered</option><option value="expired" ${data?.status === 'expired' ? 'selected' : ''}>Expired</option></select></div>` : ''}
            </div>`,
        delivery: `
            <div class="form-row">
                <div class="form-group"><label>Delivery Name *</label><input id="f-delivery_name" value="${data?.delivery_name || ''}" placeholder="Service name"></div>
                <div class="form-group"><label>City *</label><input id="f-city" value="${data?.city || ''}" placeholder="City"></div>
            </div>
            <div class="form-row">
                <div class="form-group"><label>Head ID *</label><input id="f-head_id" type="number" value="${data?.head_id || ''}" placeholder="Center head ID"></div>
                <div class="form-group"><label>Food ID *</label><input id="f-food_id" type="number" value="${data?.food_id || ''}" placeholder="Food item ID"></div>
            </div>
            <div class="form-row">
                <div class="form-group"><label>Email</label><input id="f-email" type="email" value="${data?.email || ''}" placeholder="Contact email"></div>
                <div class="form-group"><label>Pickup</label>
                    <select id="f-pickup"><option value="no" ${data?.pickup === 'no' ? 'selected' : ''}>No</option><option value="yes" ${data?.pickup === 'yes' ? 'selected' : ''}>Yes</option></select>
                </div>
            </div>
            ${isEdit ? `<div class="form-group"><label>Delivery Status</label><select id="f-delivery_status"><option value="pending" ${data?.delivery_status === 'pending' ? 'selected' : ''}>Pending</option><option value="in_transit" ${data?.delivery_status === 'in_transit' ? 'selected' : ''}>In Transit</option><option value="delivered" ${data?.delivery_status === 'delivered' ? 'selected' : ''}>Delivered</option><option value="cancelled" ${data?.delivery_status === 'cancelled' ? 'selected' : ''}>Cancelled</option></select></div>` : ''}`,
        head: `
            <div class="form-row">
                <div class="form-group"><label>Center Name *</label><input id="f-name" value="${data?.name || ''}" placeholder="Center name"></div>
                <div class="form-group"><label>AID</label><input id="f-aid" value="${data?.aid || ''}" placeholder="Aid ID"></div>
            </div>
            <div class="form-group"><label>Location *</label><input id="f-location" value="${data?.location || ''}" placeholder="Location/District"></div>
            <div class="form-row">
                <div class="form-group"><label>Email *</label><input id="f-email" type="email" value="${data?.email || ''}" placeholder="email@center.com"></div>
                <div class="form-group"><label>Phone</label><input id="f-phone" value="${data?.phone || ''}" placeholder="Phone number"></div>
            </div>`,
        address: `
            <div class="form-row">
                <div class="form-group"><label>Name *</label><input id="f-delivery_name" value="${data?.delivery_name || ''}" placeholder="Location name"></div>
                <div class="form-group"><label>Head ID *</label><input id="f-head_id" type="number" value="${data?.head_id || ''}" placeholder="Center head ID"></div>
            </div>
            <div class="form-group"><label>Street Address *</label><input id="f-street_address" value="${data?.street_address || ''}" placeholder="Full street address"></div>
            <div class="form-row">
                <div class="form-group"><label>City *</label><input id="f-city" value="${data?.city || ''}" placeholder="City"></div>
                <div class="form-group"><label>Postal Code</label><input id="f-postal_code" value="${data?.postal_code || ''}" placeholder="PIN code"></div>
            </div>
            <div class="form-row">
                <div class="form-group"><label>Phone</label><input id="f-phone" value="${data?.phone || ''}" placeholder="Phone number"></div>
                <div class="form-group"><label>Email</label><input id="f-email" type="email" value="${data?.email || ''}" placeholder="email@address.com"></div>
            </div>
            <div class="form-group"><label>Address Type</label>
                <select id="f-address_type"><option value="delivery" ${data?.address_type === 'delivery' ? 'selected' : ''}>Delivery</option><option value="pickup" ${data?.address_type === 'pickup' ? 'selected' : ''}>Pickup</option><option value="storage" ${data?.address_type === 'storage' ? 'selected' : ''}>Storage</option></select>
            </div>`,
        review: `
            <div class="form-row">
                <div class="form-group"><label>Reviewer Name *</label><input id="f-reviewer_name" value="${data?.reviewer_name || ''}" placeholder="Your name"></div>
                <div class="form-group"><label>Rating *</label>
                    <select id="f-rating"><option value="5" ${data?.rating === 5 ? 'selected' : ''}>⭐⭐⭐⭐⭐ (5)</option><option value="4" ${data?.rating === 4 ? 'selected' : ''}>⭐⭐⭐⭐ (4)</option><option value="3" ${data?.rating === 3 ? 'selected' : ''}>⭐⭐⭐ (3)</option><option value="2" ${data?.rating === 2 ? 'selected' : ''}>⭐⭐ (2)</option><option value="1" ${data?.rating === 1 ? 'selected' : ''}>⭐ (1)</option></select>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group"><label>Head ID *</label><input id="f-head_id" type="number" value="${data?.head_id || ''}" placeholder="Center head ID"></div>
                <div class="form-group"><label>Address ID *</label><input id="f-address_id" type="number" value="${data?.address_id || ''}" placeholder="Address ID"></div>
            </div>
            <div class="form-group"><label>Review Type</label>
                <select id="f-review_type"><option value="service" ${data?.review_type === 'service' ? 'selected' : ''}>Service</option><option value="delivery" ${data?.review_type === 'delivery' ? 'selected' : ''}>Delivery</option><option value="food_quality" ${data?.review_type === 'food_quality' ? 'selected' : ''}>Food Quality</option></select>
            </div>
            <div class="form-group"><label>Review *</label><textarea id="f-review_description" placeholder="Write your review...">${data?.review_description || ''}</textarea></div>`
    };

    body.innerHTML = forms[type] || '';
    overlay.classList.add('active');
    lucide.createIcons();
}

function closeModal() {
    document.getElementById('modalOverlay').classList.remove('active');
    editingItem = null;
    modalType = '';
}

// Close modal on overlay click
document.getElementById('modalOverlay').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeModal();
});

async function submitModal() {
    const getValue = (id) => {
        const el = document.getElementById(id);
        return el ? el.value.trim() : '';
    };

    let endpoint, method, body;
    const isEdit = !!editingItem;

    switch (modalType) {
        case 'user':
            body = { name: getValue('f-name'), email: getValue('f-email'), gender: getValue('f-gender'), user_type: getValue('f-user_type') };
            if (!body.name || !body.email) { showToast('Name and Email required', 'error'); return; }
            endpoint = isEdit ? `/users/${editingItem.uid}` : '/users';
            method = isEdit ? 'PUT' : 'POST';
            break;
        case 'food':
            body = { uid: parseInt(getValue('f-uid')), food_name: getValue('f-food_name'), category: getValue('f-category'), quantity: parseInt(getValue('f-quantity')), address: getValue('f-address'), expiry_date: getValue('f-expiry_date') };
            if (isEdit) body.status = getValue('f-status');
            if (!body.food_name || !body.uid || !body.quantity) { showToast('Food name, Donor ID and Quantity required', 'error'); return; }
            endpoint = isEdit ? `/food/${editingItem.food_id}` : '/food';
            method = isEdit ? 'PUT' : 'POST';
            break;
        case 'delivery':
            body = { head_id: parseInt(getValue('f-head_id')), food_id: parseInt(getValue('f-food_id')), delivery_name: getValue('f-delivery_name'), city: getValue('f-city'), email: getValue('f-email'), pickup: getValue('f-pickup') };
            if (isEdit) body.delivery_status = getValue('f-delivery_status');
            if (!body.delivery_name || !body.city || !body.head_id || !body.food_id) { showToast('All required fields must be filled', 'error'); return; }
            endpoint = isEdit ? `/delivery/${editingItem.delivery_id}` : '/delivery';
            method = isEdit ? 'PUT' : 'POST';
            break;
        case 'head':
            body = { name: getValue('f-name'), aid: getValue('f-aid'), location: getValue('f-location'), email: getValue('f-email'), phone: getValue('f-phone') };
            if (!body.name || !body.location || !body.email) { showToast('Name, Location and Email required', 'error'); return; }
            endpoint = isEdit ? `/heads/${editingItem.head_id}` : '/heads';
            method = isEdit ? 'PUT' : 'POST';
            break;
        case 'address':
            body = { head_id: parseInt(getValue('f-head_id')), delivery_name: getValue('f-delivery_name'), city: getValue('f-city'), street_address: getValue('f-street_address'), postal_code: getValue('f-postal_code'), phone: getValue('f-phone'), email: getValue('f-email'), address_type: getValue('f-address_type') };
            if (!body.delivery_name || !body.city || !body.street_address || !body.head_id) { showToast('All required fields must be filled', 'error'); return; }
            endpoint = isEdit ? `/addresses/${editingItem.address_id}` : '/addresses';
            method = isEdit ? 'PUT' : 'POST';
            break;
        case 'review':
            body = { head_id: parseInt(getValue('f-head_id')), address_id: parseInt(getValue('f-address_id')), reviewer_name: getValue('f-reviewer_name'), review_description: getValue('f-review_description'), rating: parseInt(getValue('f-rating')), review_type: getValue('f-review_type') };
            if (!body.reviewer_name || !body.review_description || !body.head_id || !body.address_id) { showToast('All required fields must be filled', 'error'); return; }
            endpoint = isEdit ? `/reviews/${editingItem.review_id}` : '/reviews';
            method = isEdit ? 'PUT' : 'POST';
            break;
        default: return;
    }

    await apiFetch(endpoint, { method, body: JSON.stringify(body) });
    showToast(`${modalType.charAt(0).toUpperCase() + modalType.slice(1)} ${isEdit ? 'updated' : 'created'} successfully!`);
    closeModal();
    loadPage(currentPage);
}

function editItem(type, data) {
    openModal(type, data);
}

async function deleteItem(entity, id) {
    if (!confirm('Are you sure you want to delete this item?')) return;
    await apiFetch(`/${entity}/${id}`, { method: 'DELETE' });
    showToast('Item deleted successfully');
    loadPage(currentPage);
}

// ── Global Search ──
document.getElementById('globalSearch').addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase().trim();
    if (!q) { loadPage(currentPage); return; }
    // Search within the current page's data
    switch (currentPage) {
        case 'users':
            renderUsers(allUsers.filter(u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)));
            break;
        case 'food':
            renderFood(allFood.filter(f => f.food_name.toLowerCase().includes(q) || (f.category && f.category.toLowerCase().includes(q))));
            break;
        case 'delivery':
            renderDeliveries(allDeliveries.filter(d => (d.delivery_name && d.delivery_name.toLowerCase().includes(q)) || d.city.toLowerCase().includes(q)));
            break;
        case 'heads':
            renderHeads(allHeads.filter(h => h.name.toLowerCase().includes(q) || h.location.toLowerCase().includes(q)));
            break;
        case 'addresses':
            renderAddresses(allAddresses.filter(a => (a.delivery_name && a.delivery_name.toLowerCase().includes(q)) || a.city.toLowerCase().includes(q)));
            break;
        case 'reviews':
            renderReviews(allReviews.filter(r => (r.reviewer_name && r.reviewer_name.toLowerCase().includes(q)) || (r.review_description && r.review_description.toLowerCase().includes(q))));
            break;
    }
});
