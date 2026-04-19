// ============================================
// FOODSHARE - User Dashboard App
// ============================================

const API_BASE = window.location.origin + '/api';
const currentUser = JSON.parse(localStorage.getItem('foodshare_user') || 'null');
const token = localStorage.getItem('foodshare_token') || '';

let currentPage = 'home';
let myFood = [], allAvailable = [], allDeliveries = [], myReviews = [], allHeads = [], allAddresses = [];

// ── Init ──
document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();
    if (currentUser) {
        document.getElementById('userName').textContent = currentUser.name;
        document.getElementById('userAvatar').textContent = currentUser.name.charAt(0).toUpperCase();
        document.getElementById('profileAvatar').textContent = currentUser.name.charAt(0).toUpperCase();
        document.getElementById('profileName').textContent = currentUser.name;
        document.getElementById('profileEmail').textContent = currentUser.email;
        document.getElementById('profileBadge').textContent = currentUser.user_type || 'donor';
        document.getElementById('profileBadge').className = `badge badge-${currentUser.user_type || 'donor'}`;

        // Fill profile form
        document.getElementById('p-name').value = currentUser.name || '';
        document.getElementById('p-gender').value = currentUser.gender || '';
        document.getElementById('p-user_type').value = currentUser.user_type || 'donor';
        document.getElementById('p-phone').value = currentUser.phone || '';
        document.getElementById('p-address').value = currentUser.address || '';

        if (currentUser.user_type === 'recipient') {
            document.getElementById('userGreeting').textContent = 'Find available food donations near you. Browse listings, track deliveries, and share your feedback.';
        }
    }
    setupNav();
    navigateTo('home');
});

function logout() {
    localStorage.removeItem('foodshare_token');
    localStorage.removeItem('foodshare_user');
    window.location.href = '/login';
}

// ── Navigation ──
function setupNav() {
    document.querySelectorAll('.nav-item[data-page]').forEach(item => {
        item.addEventListener('click', () => navigateTo(item.dataset.page));
    });
}

function navigateTo(page) {
    currentPage = page;
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    const nav = document.querySelector(`.nav-item[data-page="${page}"]`);
    if (nav) nav.classList.add('active');
    document.querySelectorAll('.page-section').forEach(s => s.classList.remove('active'));
    const sec = document.getElementById(`page-${page}`);
    if (sec) sec.classList.add('active');
    const titles = { home: 'Home', 'my-donations': 'My Donations', 'browse-food': 'Available Food', deliveries: 'Deliveries', 'my-reviews': 'My Reviews', centers: 'Donation Centers', profile: 'My Profile' };
    document.getElementById('pageTitleHeader').textContent = titles[page] || page;
    document.getElementById('sidebar').classList.remove('open');

    switch (page) {
        case 'home': loadHome(); break;
        case 'my-donations': loadMyDonations(); break;
        case 'browse-food': loadBrowseFood(); break;
        case 'deliveries': loadDeliveries(); break;
        case 'my-reviews': loadMyReviews(); break;
        case 'centers': loadCenters(); break;
        case 'profile': break;
    }
    lucide.createIcons();
}

// ── API ──
async function apiFetch(endpoint, options = {}) {
    try {
        const resp = await fetch(`${API_BASE}${endpoint}`, {
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            ...options
        });
        const data = await resp.json();
        if (data.status === 'error') {
            console.warn('API Error:', data.error);
            return getMockData(endpoint);
        }
        return data.data;
    } catch (err) {
        return getMockData(endpoint);
    }
}

function getMockData(endpoint) {
    const uid = currentUser?.uid || 1;
    const mockFood = [
        { food_id: 1, uid: uid, food_name: 'Rice Bags', category: 'grains', quantity: 50, address: '123 Main St', expiry_date: '2026-05-19', status: 'available', donor_name: currentUser?.name || 'You', donation_date: '2026-04-15' },
        { food_id: 2, uid: uid, food_name: 'Fresh Vegetables', category: 'produce', quantity: 30, address: '789 Green Rd', expiry_date: '2026-04-25', status: 'available', donor_name: currentUser?.name || 'You', donation_date: '2026-04-13' },
        { food_id: 3, uid: uid, food_name: 'Cooked Meals', category: 'prepared', quantity: 20, address: '456 Park Ave', expiry_date: '2026-04-20', status: 'delivered', donor_name: currentUser?.name || 'You', donation_date: '2026-04-12' }
    ];
    const mockAllFood = [
        ...mockFood,
        { food_id: 4, uid: 99, food_name: 'Fruits Basket', category: 'produce', quantity: 25, address: '321 Fruit Lane', expiry_date: '2026-04-28', status: 'available', donor_name: 'Priya Sharma', donation_date: '2026-04-14' },
        { food_id: 5, uid: 99, food_name: 'Milk Packets', category: 'dairy', quantity: 40, address: '654 Dairy St', expiry_date: '2026-04-21', status: 'available', donor_name: 'Deepak Verma', donation_date: '2026-04-11' }
    ];
    const mockDeliveries = [
        { delivery_id: 1, delivery_name: 'Quick Delivery', city: 'Mumbai', delivery_status: 'pending', food_name: 'Rice Bags', quantity: 50, head_name: 'Center North', email: 'delivery@service.com', pickup: 'yes', created_at: '2026-04-15' },
        { delivery_id: 2, delivery_name: 'Express Delivery', city: 'Bangalore', delivery_status: 'in_transit', food_name: 'Cooked Meals', quantity: 20, head_name: 'Center South', email: 'express@service.com', pickup: 'no', created_at: '2026-04-14' },
        { delivery_id: 3, delivery_name: 'Regional Delivery', city: 'Delhi', delivery_status: 'delivered', food_name: 'Fruits', quantity: 25, head_name: 'Center Central', email: 'regional@service.com', pickup: 'no', created_at: '2026-04-12' }
    ];
    const mockReviews = [
        { review_id: 1, reviewer_name: currentUser?.name || 'You', review_description: 'Excellent service and timely delivery', rating: 5, review_type: 'delivery', head_name: 'Center North', city: 'Mumbai', review_time: '2026-04-15' },
        { review_id: 2, reviewer_name: currentUser?.name || 'You', review_description: 'Food quality was very good', rating: 4, review_type: 'food_quality', head_name: 'Center South', city: 'Bangalore', review_time: '2026-04-14' }
    ];
    const mockHeads = [
        { head_id: 1, name: 'Donation Center North', aid: 'AID001', location: 'North District', email: 'north@donation.com', phone: '9876543210' },
        { head_id: 2, name: 'Donation Center South', aid: 'AID002', location: 'South District', email: 'south@donation.com', phone: '9876543211' },
        { head_id: 3, name: 'Donation Center Central', aid: 'AID003', location: 'Central Area', email: 'central@donation.com', phone: '9876543212' }
    ];
    const mockAddresses = [
        { address_id: 1, head_id: 1, city: 'Mumbai', street_address: '123 North Street' },
        { address_id: 2, head_id: 1, city: 'Mumbai', street_address: '124 North Avenue' },
        { address_id: 3, head_id: 2, city: 'Bangalore', street_address: '456 South Street' },
        { address_id: 4, head_id: 3, city: 'Delhi', street_address: '789 Central Road' }
    ];

    if (endpoint.includes('/user-stats/')) return { myDonations: { total: 3, totalQty: 100 }, myAvailable: { total: 2 }, myDelivered: { total: 1 }, myReviews: { total: 2, avgRating: 4.5 }, recentFood: mockFood, allAvailableFood: mockAllFood.filter(f => f.status === 'available') };
    if (endpoint.includes('/food/user/')) return mockFood;
    if (endpoint.includes('/food/status/')) return mockAllFood.filter(f => f.status === 'available');
    if (endpoint.includes('/reviews/user/')) return mockReviews;
    if (endpoint.includes('/food')) return mockAllFood.filter(f => f.status === 'available');
    if (endpoint.includes('/delivery')) return mockDeliveries;
    if (endpoint.includes('/heads')) return mockHeads;
    if (endpoint.includes('/addresses')) return mockAddresses;
    return [];
}

// ── Toast ──
function showToast(msg, type = 'success') {
    const c = document.getElementById('toastContainer');
    const t = document.createElement('div');
    t.className = `toast ${type}`;
    t.innerHTML = `<i data-lucide="${type === 'success' ? 'check-circle' : 'alert-circle'}" class="toast-icon"></i><span class="toast-message">${msg}</span>`;
    c.appendChild(t);
    lucide.createIcons({ nodes: [t] });
    setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateX(60px)'; t.style.transition = '0.3s ease'; setTimeout(() => t.remove(), 300); }, 3500);
}

function formatDate(d) { if (!d) return '—'; return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }); }
function starsHTML(r) { let h = '<div class="stars">'; for (let i = 1; i <= 5; i++) h += `<span class="star ${i <= r ? 'filled' : ''}">★</span>`; return h + '</div>'; }

// ═══════ HOME ═══════
async function loadHome() {
    const uid = currentUser?.uid || 1;
    const stats = await apiFetch(`/dashboard/user-stats/${uid}`);
    if (!stats) return;

    document.getElementById('stat-myDonations').textContent = stats.myDonations?.total || 0;
    document.getElementById('stat-myQty').textContent = stats.myDonations?.totalQty || 0;
    document.getElementById('stat-myDelivered').textContent = stats.myDelivered?.total || 0;

    document.getElementById('user-stats-grid').innerHTML = `
        <div class="stat-card emerald"><div class="stat-card-header"><div><div class="stat-card-label">My Donations</div></div><div class="stat-card-icon"><i data-lucide="heart" style="width:22px;height:22px"></i></div></div><div class="stat-card-value">${stats.myDonations?.total || 0}</div><div class="stat-card-change">Total quantity: <span>${stats.myDonations?.totalQty || 0}</span></div></div>
        <div class="stat-card cyan"><div class="stat-card-header"><div><div class="stat-card-label">Available</div></div><div class="stat-card-icon"><i data-lucide="package" style="width:22px;height:22px"></i></div></div><div class="stat-card-value">${stats.myAvailable?.total || 0}</div><div class="stat-card-change">Currently listed</div></div>
        <div class="stat-card amber"><div class="stat-card-header"><div><div class="stat-card-label">Delivered</div></div><div class="stat-card-icon"><i data-lucide="check-circle" style="width:22px;height:22px"></i></div></div><div class="stat-card-value">${stats.myDelivered?.total || 0}</div><div class="stat-card-change">Successfully delivered</div></div>
        <div class="stat-card purple"><div class="stat-card-header"><div><div class="stat-card-label">My Reviews</div></div><div class="stat-card-icon"><i data-lucide="star" style="width:22px;height:22px"></i></div></div><div class="stat-card-value">${stats.myReviews?.total || 0}</div><div class="stat-card-change">Avg: <span>${parseFloat(stats.myReviews?.avgRating || 0).toFixed(1)}</span></div></div>
    `;

    const tbody = document.getElementById('my-recent-tbody');
    const recent = stats.recentFood || [];
    tbody.innerHTML = recent.length === 0 ? '<tr><td colspan="5" style="text-align:center;padding:40px;color:var(--text-muted)">No donations yet. Start by donating food!</td></tr>' :
        recent.map(f => `<tr><td style="color:var(--text-primary);font-weight:600">${f.food_name}</td><td style="text-transform:capitalize">${f.category || '—'}</td><td>${f.quantity}</td><td><span class="badge badge-${f.status}">${f.status}</span></td><td>${formatDate(f.donation_date)}</td></tr>`).join('');
    lucide.createIcons();
}

// ═══════ MY DONATIONS ═══════
async function loadMyDonations() {
    const uid = currentUser?.uid || 1;
    const data = await apiFetch(`/food/user/${uid}`);
    myFood = data || [];
    const container = document.getElementById('my-donations-cards');
    const icons = { grains: '🌾', prepared: '🍱', produce: '🥬', dairy: '🥛', default: '🍽️' };
    if (myFood.length === 0) {
        container.innerHTML = `<div class="empty-state"><img src="images/abstract_bg.png" alt="No data"><h3>No Donations Yet</h3><p>Start making a difference by donating food!</p><button class="btn btn-primary" onclick="openDonateModal()" style="margin-top:12px"><i data-lucide="plus-circle" style="width:16px;height:16px"></i> Donate Now</button></div>`;
        lucide.createIcons(); return;
    }
    container.innerHTML = myFood.map(f => `
        <div class="card">
            <div class="card-header"><div class="d-flex align-center gap-8"><span style="font-size:28px">${icons[f.category] || icons.default}</span><div><div class="card-title">${f.food_name}</div><span style="font-size:12px;color:var(--text-muted);text-transform:capitalize">${f.category || '—'}</span></div></div><span class="badge badge-${f.status}">${f.status}</span></div>
            <div class="card-body">
                <div class="detail-row"><i data-lucide="package" style="width:14px;height:14px"></i><span class="label">Qty:</span><span class="value">${f.quantity} units</span></div>
                <div class="detail-row"><i data-lucide="map-pin" style="width:14px;height:14px"></i><span class="label">Address:</span><span class="value">${f.address || '—'}</span></div>
                <div class="detail-row"><i data-lucide="calendar" style="width:14px;height:14px"></i><span class="label">Expiry:</span><span class="value">${formatDate(f.expiry_date)}</span></div>
            </div>
            <div class="card-footer"><span style="font-size:12px;color:var(--text-muted)">${formatDate(f.donation_date)}</span><div class="table-actions"><button class="btn-icon" title="Delete" onclick="deleteMyFood(${f.food_id})"><i data-lucide="trash-2" style="width:15px;height:15px;color:var(--accent-danger)"></i></button></div></div>
        </div>
    `).join('');
    lucide.createIcons();
}

// ═══════ BROWSE FOOD ═══════
async function loadBrowseFood() {
    const data = await apiFetch('/food/status/available');
    allAvailable = data || [];
    const container = document.getElementById('browse-food-cards');
    const icons = { grains: '🌾', prepared: '🍱', produce: '🥬', dairy: '🥛', default: '🍽️' };
    if (allAvailable.length === 0) {
        container.innerHTML = `<div class="empty-state"><img src="images/food_donation.png" alt="No food"><h3>No Food Available</h3><p>Check back later for new listings.</p></div>`;
        return;
    }
    container.innerHTML = allAvailable.map(f => `
        <div class="card">
            <div class="card-header"><div class="d-flex align-center gap-8"><span style="font-size:28px">${icons[f.category] || icons.default}</span><div><div class="card-title">${f.food_name}</div><span style="font-size:12px;color:var(--text-muted);text-transform:capitalize">${f.category || '—'}</span></div></div><span class="badge badge-available">available</span></div>
            <div class="card-body">
                <div class="detail-row"><i data-lucide="user" style="width:14px;height:14px"></i><span class="label">Donor:</span><span class="value">${f.donor_name || '—'}</span></div>
                <div class="detail-row"><i data-lucide="package" style="width:14px;height:14px"></i><span class="label">Qty:</span><span class="value">${f.quantity} units</span></div>
                <div class="detail-row"><i data-lucide="map-pin" style="width:14px;height:14px"></i><span class="label">Location:</span><span class="value">${f.address || '—'}</span></div>
                <div class="detail-row"><i data-lucide="calendar" style="width:14px;height:14px"></i><span class="label">Expiry:</span><span class="value">${formatDate(f.expiry_date)}</span></div>
            </div>
            <div class="card-footer"><span style="font-size:12px;color:var(--text-muted)">${formatDate(f.donation_date)}</span></div>
        </div>
    `).join('');
    lucide.createIcons();
}

// ═══════ DELIVERIES ═══════
async function loadDeliveries() {
    const data = await apiFetch('/delivery');
    allDeliveries = data || [];
    const container = document.getElementById('user-delivery-cards');
    const statusSteps = { pending: 1, in_transit: 2, delivered: 3, cancelled: 0 };
    if (allDeliveries.length === 0) {
        container.innerHTML = `<div class="empty-state"><img src="images/delivery.png" alt="No deliveries"><h3>No Deliveries</h3><p>Deliveries will appear here once food is dispatched.</p></div>`;
        return;
    }
    container.innerHTML = allDeliveries.map(d => {
        const step = statusSteps[d.delivery_status] || 0;
        return `<div class="card">
            <div class="card-header"><div class="card-title">${d.delivery_name || 'Delivery #' + d.delivery_id}</div><span class="badge badge-${d.delivery_status}">${(d.delivery_status || '').replace('_', ' ')}</span></div>
            <div class="delivery-pipeline"><div class="pipeline-step ${step >= 1 ? 'completed' : ''} ${step === 1 ? 'active' : ''}"></div><div class="pipeline-step ${step >= 2 ? 'completed' : ''} ${step === 2 ? 'active' : ''}"></div><div class="pipeline-step ${step >= 3 ? 'completed' : ''}"></div></div>
            <div style="font-size:11px;display:flex;justify-content:space-between;color:var(--text-muted);margin-bottom:12px"><span>Pending</span><span>In Transit</span><span>Delivered</span></div>
            <div class="card-body">
                <div class="detail-row"><i data-lucide="salad" style="width:14px;height:14px"></i><span class="label">Food:</span><span class="value">${d.food_name || '—'} (${d.quantity || 0})</span></div>
                <div class="detail-row"><i data-lucide="building-2" style="width:14px;height:14px"></i><span class="label">Center:</span><span class="value">${d.head_name || '—'}</span></div>
                <div class="detail-row"><i data-lucide="map-pin" style="width:14px;height:14px"></i><span class="label">City:</span><span class="value">${d.city || '—'}</span></div>
            </div>
            <div class="card-footer"><span style="font-size:12px;color:var(--text-muted)">${formatDate(d.created_at)}</span></div>
        </div>`;
    }).join('');
    lucide.createIcons();
}

// ═══════ MY REVIEWS ═══════
async function loadMyReviews() {
    const uid = currentUser?.uid || 1;
    const data = await apiFetch(`/reviews/user/${uid}`);
    myReviews = data || [];
    const container = document.getElementById('my-reviews-cards');
    if (myReviews.length === 0) {
        container.innerHTML = `<div class="empty-state"><img src="images/abstract_bg.png" alt="No reviews"><h3>No Reviews Yet</h3><p>Share your experience with donation centers!</p><button class="btn btn-primary" onclick="openReviewModal()" style="margin-top:12px"><i data-lucide="message-square-plus" style="width:16px;height:16px"></i> Write Review</button></div>`;
        lucide.createIcons(); return;
    }
    container.innerHTML = myReviews.map(r => `
        <div class="review-card">
            <div class="reviewer"><div class="reviewer-avatar">${(r.reviewer_name || 'R').charAt(0).toUpperCase()}</div><div><div style="font-weight:600;font-size:15px">${r.reviewer_name}</div><div style="font-size:12px;color:var(--text-muted)">${r.head_name || '—'} · ${r.city || '—'}</div></div></div>
            ${starsHTML(r.rating)}
            <div class="review-text">"${r.review_description}"</div>
            <div class="review-meta"><span class="badge badge-${r.review_type}">${(r.review_type || '').replace('_', ' ')}</span><span>${formatDate(r.review_time)}</span></div>
        </div>
    `).join('');
    lucide.createIcons();
}

// ═══════ CENTERS ═══════
async function loadCenters() {
    const data = await apiFetch('/heads');
    allHeads = data || [];
    const addrData = await apiFetch('/addresses');
    allAddresses = addrData || [];
    const container = document.getElementById('centers-cards');
    if (allHeads.length === 0) {
        container.innerHTML = `<div class="empty-state"><h3>No Centers Found</h3><p>Donation centers will be listed here.</p></div>`;
        return;
    }
    container.innerHTML = allHeads.map(h => {
        const addrs = allAddresses.filter(a => a.head_id === h.head_id);
        return `<div class="card">
            <div class="card-header"><div class="d-flex align-center gap-8"><span style="font-size:28px">🏢</span><div><div class="card-title">${h.name}</div><span style="font-size:12px;color:var(--text-muted)">${h.location}</span></div></div><span class="badge badge-available">${h.aid || '—'}</span></div>
            <div class="card-body">
                <div class="detail-row"><i data-lucide="mail" style="width:14px;height:14px"></i><span class="label">Email:</span><span class="value">${h.email}</span></div>
                <div class="detail-row"><i data-lucide="phone" style="width:14px;height:14px"></i><span class="label">Phone:</span><span class="value">${h.phone || '—'}</span></div>
                <div class="detail-row"><i data-lucide="map-pin" style="width:14px;height:14px"></i><span class="label">Locations:</span><span class="value">${addrs.length} address(es)</span></div>
            </div>
        </div>`;
    }).join('');
    lucide.createIcons();
}

// ═══════ MODALS ═══════
function closeUserModal() { document.getElementById('modalOverlay').classList.remove('active'); }
document.getElementById('modalOverlay').addEventListener('click', (e) => { if (e.target === e.currentTarget) closeUserModal(); });

function openDonateModal() {
    const uid = currentUser?.uid || 1;
    document.getElementById('modalTitle').textContent = 'Donate Food';
    document.getElementById('modalBody').innerHTML = `
        <div class="form-group"><label>Food Name *</label><input id="f-food_name" placeholder="e.g. Rice Bags, Fresh Vegetables"></div>
        <div class="form-row">
            <div class="form-group"><label>Category</label><select id="f-category"><option value="grains">Grains</option><option value="prepared">Prepared</option><option value="produce">Produce</option><option value="dairy">Dairy</option></select></div>
            <div class="form-group"><label>Quantity *</label><input id="f-quantity" type="number" placeholder="Number of items"></div>
        </div>
        <div class="form-group"><label>Pickup Address</label><input id="f-address" placeholder="Where to pick up the food"></div>
        <div class="form-group"><label>Expiry Date</label><input id="f-expiry_date" type="date"></div>
    `;
    document.getElementById('modalSubmitBtn').onclick = async () => {
        const body = { uid: uid, food_name: document.getElementById('f-food_name').value.trim(), category: document.getElementById('f-category').value, quantity: parseInt(document.getElementById('f-quantity').value), address: document.getElementById('f-address').value.trim(), expiry_date: document.getElementById('f-expiry_date').value };
        if (!body.food_name || !body.quantity) { showToast('Food name and quantity required', 'error'); return; }
        await apiFetch('/food', { method: 'POST', body: JSON.stringify(body) });
        showToast('Food donation created!');
        closeUserModal();
        loadMyDonations();
    };
    document.getElementById('modalOverlay').classList.add('active');
    lucide.createIcons();
}

function openReviewModal() {
    document.getElementById('modalTitle').textContent = 'Write a Review';
    document.getElementById('modalBody').innerHTML = `
        <div class="form-row">
            <div class="form-group"><label>Center Head ID *</label><input id="f-head_id" type="number" placeholder="Center ID"></div>
            <div class="form-group"><label>Address ID *</label><input id="f-address_id" type="number" placeholder="Address ID"></div>
        </div>
        <div class="form-group"><label>Rating *</label><select id="f-rating"><option value="5">⭐⭐⭐⭐⭐ Excellent</option><option value="4">⭐⭐⭐⭐ Good</option><option value="3">⭐⭐⭐ Average</option><option value="2">⭐⭐ Poor</option><option value="1">⭐ Bad</option></select></div>
        <div class="form-group"><label>Review Type</label><select id="f-review_type"><option value="service">Service</option><option value="delivery">Delivery</option><option value="food_quality">Food Quality</option></select></div>
        <div class="form-group"><label>Your Review *</label><textarea id="f-review_description" placeholder="Share your experience..." style="width:100%;min-height:80px;padding:10px 14px;background:var(--bg-glass);border:1px solid var(--border-subtle);border-radius:8px;color:var(--text-primary);font-family:Inter,sans-serif;font-size:14px;resize:vertical"></textarea></div>
    `;
    document.getElementById('modalSubmitBtn').onclick = async () => {
        const body = { head_id: parseInt(document.getElementById('f-head_id').value), address_id: parseInt(document.getElementById('f-address_id').value), uid: currentUser?.uid, reviewer_name: currentUser?.name || 'Anonymous', review_description: document.getElementById('f-review_description').value.trim(), rating: parseInt(document.getElementById('f-rating').value), review_type: document.getElementById('f-review_type').value };
        if (!body.review_description || !body.head_id || !body.address_id) { showToast('All required fields must be filled', 'error'); return; }
        await apiFetch('/reviews', { method: 'POST', body: JSON.stringify(body) });
        showToast('Review submitted!');
        closeUserModal();
        loadMyReviews();
    };
    document.getElementById('modalOverlay').classList.add('active');
    lucide.createIcons();
}

async function deleteMyFood(id) {
    if (!confirm('Delete this donation?')) return;
    await apiFetch(`/food/${id}`, { method: 'DELETE' });
    showToast('Donation deleted');
    loadMyDonations();
}

// ═══════ PROFILE UPDATE ═══════
async function handleProfileUpdate(e) {
    e.preventDefault();
    const body = { name: document.getElementById('p-name').value.trim(), gender: document.getElementById('p-gender').value, user_type: document.getElementById('p-user_type').value, phone: document.getElementById('p-phone').value.trim(), address: document.getElementById('p-address').value.trim() };
    try {
        await fetch(`${API_BASE}/auth/profile`, { method: 'PUT', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }, body: JSON.stringify(body) });
    } catch (err) { /* demo mode */ }
    // Update local storage
    const updated = { ...currentUser, ...body };
    localStorage.setItem('foodshare_user', JSON.stringify(updated));
    document.getElementById('userName').textContent = updated.name;
    document.getElementById('userAvatar').textContent = updated.name.charAt(0).toUpperCase();
    document.getElementById('profileAvatar').textContent = updated.name.charAt(0).toUpperCase();
    document.getElementById('profileName').textContent = updated.name;
    document.getElementById('profileBadge').textContent = updated.user_type;
    document.getElementById('profileBadge').className = `badge badge-${updated.user_type}`;
    showToast('Profile updated successfully!');
}
