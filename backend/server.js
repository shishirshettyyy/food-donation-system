require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'foodshare_secret_key_2026';

// Serve frontend static files
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// MySQL Connection Pool
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'food_donation_management',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Helper: Standard response
const respond = (res, data, message = 'Success', status = 200) => {
    res.status(status).json({ status: 'success', data, message });
};
const respondError = (res, error, code = 500) => {
    console.error(error);
    res.status(code).json({ status: 'error', error: error.message || error, code: code });
};

// Middleware: Auth check
function authMiddleware(req, res, next) {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return respondError(res, 'No token provided', 401);
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        return respondError(res, 'Invalid token', 401);
    }
}

// Middleware: Admin check
function adminOnly(req, res, next) {
    if (req.user.role !== 'admin') return respondError(res, 'Admin access required', 403);
    next();
}

// ========================
// AUTH ROUTES
// ========================
app.post('/api/auth/signup', async (req, res) => {
    try {
        const { name, email, password, gender, user_type, phone, address } = req.body;
        if (!name || !email || !password) {
            return respondError(res, 'Name, email, and password are required', 400);
        }
        // Check if email exists
        const [existing] = await pool.query('SELECT uid FROM User WHERE email = ?', [email]);
        if (existing.length > 0) {
            return respondError(res, 'Email already registered', 409);
        }
        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        const [result] = await pool.query(
            'INSERT INTO User (name, email, password, gender, user_type, role, phone, address) VALUES (?,?,?,?,?,?,?,?)',
            [name, email, hashedPassword, gender || null, user_type || 'donor', 'user', phone || null, address || null]
        );
        const token = jwt.sign({ uid: result.insertId, name, email, role: 'user', user_type: user_type || 'donor' }, JWT_SECRET, { expiresIn: '24h' });
        respond(res, { token, user: { uid: result.insertId, name, email, role: 'user', user_type: user_type || 'donor' } }, 'Account created successfully', 201);
    } catch (err) { respondError(res, err); }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return respondError(res, 'Email and password are required', 400);
        }
        const [users] = await pool.query('SELECT * FROM User WHERE email = ?', [email]);
        if (users.length === 0) {
            return respondError(res, 'Invalid email or password', 401);
        }
        const user = users[0];
        const valid = await bcrypt.compare(password, user.password);
        if (!valid) {
            return respondError(res, 'Invalid email or password', 401);
        }
        const token = jwt.sign({ uid: user.uid, name: user.name, email: user.email, role: user.role, user_type: user.user_type }, JWT_SECRET, { expiresIn: '24h' });
        respond(res, { token, user: { uid: user.uid, name: user.name, email: user.email, role: user.role, user_type: user.user_type, gender: user.gender, phone: user.phone, address: user.address } }, 'Login successful');
    } catch (err) { respondError(res, err); }
});

app.get('/api/auth/me', authMiddleware, async (req, res) => {
    try {
        const [users] = await pool.query('SELECT uid, name, email, gender, user_type, role, phone, address, created_at FROM User WHERE uid = ?', [req.user.uid]);
        if (users.length === 0) return respondError(res, 'User not found', 404);
        respond(res, users[0]);
    } catch (err) { respondError(res, err); }
});

app.put('/api/auth/profile', authMiddleware, async (req, res) => {
    try {
        const { name, gender, phone, address, user_type } = req.body;
        await pool.query('UPDATE User SET name=?, gender=?, phone=?, address=?, user_type=? WHERE uid=?',
            [name, gender, phone, address, user_type, req.user.uid]);
        respond(res, null, 'Profile updated');
    } catch (err) { respondError(res, err); }
});

// Admin signup route
app.post('/api/auth/admin-signup', async (req, res) => {
    try {
        const { name, email, password, gender, phone } = req.body;
        if (!name || !email || !password) {
            return respondError(res, 'Name, email, and password are required', 400);
        }
        const [existing] = await pool.query('SELECT uid FROM User WHERE email = ?', [email]);
        if (existing.length > 0) {
            return respondError(res, 'Email already registered', 409);
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const [result] = await pool.query(
            'INSERT INTO User (name, email, password, gender, user_type, role, phone) VALUES (?,?,?,?,?,?,?)',
            [name, email, hashedPassword, gender || null, 'donor', 'admin', phone || null]
        );
        const token = jwt.sign({ uid: result.insertId, name, email, role: 'admin', user_type: 'donor' }, JWT_SECRET, { expiresIn: '24h' });
        respond(res, { token, user: { uid: result.insertId, name, email, role: 'admin', user_type: 'donor' } }, 'Admin account created', 201);
    } catch (err) { respondError(res, err); }
});

// ========================
// DASHBOARD STATS
// ========================
app.get('/api/dashboard/stats', async (req, res) => {
    try {
        const [users] = await pool.query('SELECT COUNT(*) as total, SUM(user_type="donor") as donors, SUM(user_type="recipient") as recipients FROM User');
        const [food] = await pool.query('SELECT COUNT(*) as total, SUM(status="available") as available, SUM(status="delivered") as delivered, SUM(status="expired") as expired, SUM(quantity) as totalQuantity FROM Food');
        const [deliveries] = await pool.query('SELECT COUNT(*) as total, SUM(delivery_status="pending") as pending, SUM(delivery_status="in_transit") as in_transit, SUM(delivery_status="delivered") as completed, SUM(delivery_status="cancelled") as cancelled FROM Delivery');
        const [reviews] = await pool.query('SELECT COUNT(*) as total, AVG(rating) as avgRating FROM Review');
        const [heads] = await pool.query('SELECT COUNT(*) as total FROM Head');
        const [addresses] = await pool.query('SELECT COUNT(*) as total FROM Addresses');
        const [recentDonations] = await pool.query('SELECT f.*, u.name as donor_name FROM Food f JOIN User u ON f.uid = u.uid ORDER BY f.created_at DESC LIMIT 5');
        const [categoryBreakdown] = await pool.query('SELECT category, COUNT(*) as count, SUM(quantity) as totalQty FROM Food GROUP BY category');
        const [monthlyDonations] = await pool.query("SELECT DATE_FORMAT(donation_date, '%Y-%m') as month, COUNT(*) as count, SUM(quantity) as totalQty FROM Food GROUP BY month ORDER BY month DESC LIMIT 6");
        const [headPerformance] = await pool.query(`SELECT h.name, h.head_id,
            SUM(CASE WHEN d.delivery_status = 'delivered' THEN 1 ELSE 0 END) as completed,
            SUM(CASE WHEN d.delivery_status = 'pending' THEN 1 ELSE 0 END) as pending,
            SUM(CASE WHEN d.delivery_status = 'in_transit' THEN 1 ELSE 0 END) as in_transit
            FROM Head h LEFT JOIN Delivery d ON h.head_id = d.head_id GROUP BY h.head_id, h.name`);

        respond(res, { users: users[0], food: food[0], deliveries: deliveries[0], reviews: reviews[0], heads: heads[0], addresses: addresses[0], recentDonations, categoryBreakdown, monthlyDonations, headPerformance });
    } catch (err) { respondError(res, err); }
});

// User-specific stats
app.get('/api/dashboard/user-stats/:uid', async (req, res) => {
    try {
        const uid = req.params.uid;
        const [myDonations] = await pool.query('SELECT COUNT(*) as total, SUM(quantity) as totalQty FROM Food WHERE uid = ?', [uid]);
        const [myAvailable] = await pool.query('SELECT COUNT(*) as total FROM Food WHERE uid = ? AND status = "available"', [uid]);
        const [myDelivered] = await pool.query('SELECT COUNT(*) as total FROM Food WHERE uid = ? AND status = "delivered"', [uid]);
        const [myReviews] = await pool.query('SELECT COUNT(*) as total, AVG(rating) as avgRating FROM Review WHERE uid = ?', [uid]);
        const [recentFood] = await pool.query('SELECT * FROM Food WHERE uid = ? ORDER BY created_at DESC LIMIT 5', [uid]);
        const [allAvailableFood] = await pool.query('SELECT f.*, u.name as donor_name FROM Food f JOIN User u ON f.uid = u.uid WHERE f.status = "available" ORDER BY f.created_at DESC LIMIT 10');
        respond(res, { myDonations: myDonations[0], myAvailable: myAvailable[0], myDelivered: myDelivered[0], myReviews: myReviews[0], recentFood, allAvailableFood });
    } catch (err) { respondError(res, err); }
});

// ========================
// USERS CRUD (Admin)
// ========================
app.get('/api/users', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT uid, name, email, gender, user_type, role, phone, address, created_at FROM User ORDER BY created_at DESC');
        respond(res, rows);
    } catch (err) { respondError(res, err); }
});

app.get('/api/users/:uid', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT uid, name, email, gender, user_type, role, phone, address, created_at FROM User WHERE uid = ?', [req.params.uid]);
        if (rows.length === 0) return respondError(res, 'User not found', 404);
        respond(res, rows[0]);
    } catch (err) { respondError(res, err); }
});

app.post('/api/users', async (req, res) => {
    try {
        const { name, email, password, gender, user_type, role } = req.body;
        const hashedPassword = await bcrypt.hash(password || 'password123', 10);
        const [result] = await pool.query('INSERT INTO User (name, email, password, gender, user_type, role) VALUES (?,?,?,?,?,?)', [name, email, hashedPassword, gender, user_type || 'donor', role || 'user']);
        respond(res, { uid: result.insertId }, 'User created', 201);
    } catch (err) { respondError(res, err); }
});

app.put('/api/users/:uid', async (req, res) => {
    try {
        const { name, email, gender, user_type, role } = req.body;
        await pool.query('UPDATE User SET name=?, email=?, gender=?, user_type=?, role=? WHERE uid=?', [name, email, gender, user_type, role || 'user', req.params.uid]);
        respond(res, null, 'User updated');
    } catch (err) { respondError(res, err); }
});

app.delete('/api/users/:uid', async (req, res) => {
    try {
        await pool.query('DELETE FROM User WHERE uid=?', [req.params.uid]);
        respond(res, null, 'User deleted');
    } catch (err) { respondError(res, err); }
});

// ========================
// FOOD CRUD
// ========================
app.get('/api/food', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT f.*, u.name as donor_name FROM Food f LEFT JOIN User u ON f.uid = u.uid ORDER BY f.created_at DESC');
        respond(res, rows);
    } catch (err) { respondError(res, err); }
});

app.get('/api/food/user/:uid', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT f.*, u.name as donor_name FROM Food f LEFT JOIN User u ON f.uid = u.uid WHERE f.uid = ? ORDER BY f.created_at DESC', [req.params.uid]);
        respond(res, rows);
    } catch (err) { respondError(res, err); }
});

app.get('/api/food/status/:status', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT f.*, u.name as donor_name FROM Food f LEFT JOIN User u ON f.uid = u.uid WHERE f.status = ? ORDER BY f.created_at DESC', [req.params.status]);
        respond(res, rows);
    } catch (err) { respondError(res, err); }
});

app.get('/api/food/:food_id', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT f.*, u.name as donor_name FROM Food f LEFT JOIN User u ON f.uid = u.uid WHERE f.food_id = ?', [req.params.food_id]);
        if (rows.length === 0) return respondError(res, 'Food not found', 404);
        respond(res, rows[0]);
    } catch (err) { respondError(res, err); }
});

app.post('/api/food', async (req, res) => {
    try {
        const { uid, food_name, category, quantity, address, expiry_date } = req.body;
        const [result] = await pool.query('INSERT INTO Food (uid, food_name, category, quantity, address, expiry_date) VALUES (?,?,?,?,?,?)', [uid, food_name, category, quantity, address, expiry_date]);
        respond(res, { food_id: result.insertId }, 'Food donation created', 201);
    } catch (err) { respondError(res, err); }
});

app.put('/api/food/:food_id', async (req, res) => {
    try {
        const { uid, food_name, category, quantity, address, expiry_date, status } = req.body;
        await pool.query('UPDATE Food SET uid=?, food_name=?, category=?, quantity=?, address=?, expiry_date=?, status=? WHERE food_id=?', [uid, food_name, category, quantity, address, expiry_date, status, req.params.food_id]);
        respond(res, null, 'Food updated');
    } catch (err) { respondError(res, err); }
});

app.delete('/api/food/:food_id', async (req, res) => {
    try {
        await pool.query('DELETE FROM Food WHERE food_id=?', [req.params.food_id]);
        respond(res, null, 'Food deleted');
    } catch (err) { respondError(res, err); }
});

// ========================
// DELIVERY CRUD
// ========================
app.get('/api/delivery', async (req, res) => {
    try {
        const [rows] = await pool.query(`SELECT d.*, f.food_name, f.category, f.quantity, h.name as head_name 
            FROM Delivery d LEFT JOIN Food f ON d.food_id = f.food_id LEFT JOIN Head h ON d.head_id = h.head_id 
            ORDER BY d.created_at DESC`);
        respond(res, rows);
    } catch (err) { respondError(res, err); }
});

app.get('/api/delivery/:delivery_id', async (req, res) => {
    try {
        const [rows] = await pool.query(`SELECT d.*, f.food_name, f.category, f.quantity, h.name as head_name 
            FROM Delivery d LEFT JOIN Food f ON d.food_id = f.food_id LEFT JOIN Head h ON d.head_id = h.head_id 
            WHERE d.delivery_id = ?`, [req.params.delivery_id]);
        if (rows.length === 0) return respondError(res, 'Delivery not found', 404);
        respond(res, rows[0]);
    } catch (err) { respondError(res, err); }
});

app.post('/api/delivery', async (req, res) => {
    try {
        const { head_id, food_id, delivery_name, city, email, pickup } = req.body;
        const [result] = await pool.query('INSERT INTO Delivery (head_id, food_id, delivery_name, city, email, pickup) VALUES (?,?,?,?,?,?)', [head_id, food_id, delivery_name, city, email, pickup || 'no']);
        respond(res, { delivery_id: result.insertId }, 'Delivery created', 201);
    } catch (err) { respondError(res, err); }
});

app.put('/api/delivery/:delivery_id', async (req, res) => {
    try {
        const { head_id, food_id, delivery_name, city, email, pickup, delivery_status } = req.body;
        await pool.query('UPDATE Delivery SET head_id=?, food_id=?, delivery_name=?, city=?, email=?, pickup=?, delivery_status=? WHERE delivery_id=?', [head_id, food_id, delivery_name, city, email, pickup, delivery_status, req.params.delivery_id]);
        respond(res, null, 'Delivery updated');
    } catch (err) { respondError(res, err); }
});

app.patch('/api/delivery/:delivery_id/status', async (req, res) => {
    try {
        const { delivery_status } = req.body;
        await pool.query('UPDATE Delivery SET delivery_status=? WHERE delivery_id=?', [delivery_status, req.params.delivery_id]);
        if (delivery_status === 'delivered') {
            const [del] = await pool.query('SELECT food_id FROM Delivery WHERE delivery_id=?', [req.params.delivery_id]);
            if (del.length > 0) {
                await pool.query('UPDATE Food SET status="delivered" WHERE food_id=?', [del[0].food_id]);
            }
        }
        respond(res, null, 'Delivery status updated');
    } catch (err) { respondError(res, err); }
});

// ========================
// HEADS CRUD
// ========================
app.get('/api/heads', async (req, res) => {
    try { const [rows] = await pool.query('SELECT * FROM Head ORDER BY created_at DESC'); respond(res, rows); }
    catch (err) { respondError(res, err); }
});

app.post('/api/heads', async (req, res) => {
    try {
        const { name, aid, location, email, phone } = req.body;
        const [result] = await pool.query('INSERT INTO Head (name, aid, location, email, phone) VALUES (?,?,?,?,?)', [name, aid, location, email, phone]);
        respond(res, { head_id: result.insertId }, 'Head created', 201);
    } catch (err) { respondError(res, err); }
});

app.put('/api/heads/:head_id', async (req, res) => {
    try {
        const { name, aid, location, email, phone } = req.body;
        await pool.query('UPDATE Head SET name=?, aid=?, location=?, email=?, phone=? WHERE head_id=?', [name, aid, location, email, phone, req.params.head_id]);
        respond(res, null, 'Head updated');
    } catch (err) { respondError(res, err); }
});

// ========================
// ADDRESSES CRUD
// ========================
app.get('/api/addresses', async (req, res) => {
    try { const [rows] = await pool.query('SELECT a.*, h.name as head_name FROM Addresses a LEFT JOIN Head h ON a.head_id = h.head_id ORDER BY a.created_at DESC'); respond(res, rows); }
    catch (err) { respondError(res, err); }
});

app.post('/api/addresses', async (req, res) => {
    try {
        const { head_id, delivery_name, city, street_address, postal_code, phone, email, address_type } = req.body;
        const [result] = await pool.query('INSERT INTO Addresses (head_id, delivery_name, city, street_address, postal_code, phone, email, address_type) VALUES (?,?,?,?,?,?,?,?)', [head_id, delivery_name, city, street_address, postal_code, phone, email, address_type || 'delivery']);
        respond(res, { address_id: result.insertId }, 'Address created', 201);
    } catch (err) { respondError(res, err); }
});

app.put('/api/addresses/:address_id', async (req, res) => {
    try {
        const { head_id, delivery_name, city, street_address, postal_code, phone, email, address_type } = req.body;
        await pool.query('UPDATE Addresses SET head_id=?, delivery_name=?, city=?, street_address=?, postal_code=?, phone=?, email=?, address_type=? WHERE address_id=?', [head_id, delivery_name, city, street_address, postal_code, phone, email, address_type, req.params.address_id]);
        respond(res, null, 'Address updated');
    } catch (err) { respondError(res, err); }
});

app.delete('/api/addresses/:address_id', async (req, res) => {
    try { await pool.query('DELETE FROM Addresses WHERE address_id=?', [req.params.address_id]); respond(res, null, 'Address deleted'); }
    catch (err) { respondError(res, err); }
});

// ========================
// REVIEWS CRUD
// ========================
app.get('/api/reviews', async (req, res) => {
    try { const [rows] = await pool.query('SELECT r.*, h.name as head_name, a.city, a.street_address FROM Review r LEFT JOIN Head h ON r.head_id = h.head_id LEFT JOIN Addresses a ON r.address_id = a.address_id ORDER BY r.created_at DESC'); respond(res, rows); }
    catch (err) { respondError(res, err); }
});

app.get('/api/reviews/user/:uid', async (req, res) => {
    try { const [rows] = await pool.query('SELECT r.*, h.name as head_name, a.city FROM Review r LEFT JOIN Head h ON r.head_id = h.head_id LEFT JOIN Addresses a ON r.address_id = a.address_id WHERE r.uid = ? ORDER BY r.created_at DESC', [req.params.uid]); respond(res, rows); }
    catch (err) { respondError(res, err); }
});

app.post('/api/reviews', async (req, res) => {
    try {
        const { head_id, address_id, uid, reviewer_name, review_description, rating, review_type } = req.body;
        const [result] = await pool.query('INSERT INTO Review (head_id, address_id, uid, reviewer_name, review_description, rating, review_type) VALUES (?,?,?,?,?,?,?)', [head_id, address_id, uid || null, reviewer_name, review_description, rating, review_type || 'service']);
        respond(res, { review_id: result.insertId }, 'Review created', 201);
    } catch (err) { respondError(res, err); }
});

app.put('/api/reviews/:review_id', async (req, res) => {
    try {
        const { head_id, address_id, reviewer_name, review_description, rating, review_type } = req.body;
        await pool.query('UPDATE Review SET head_id=?, address_id=?, reviewer_name=?, review_description=?, rating=?, review_type=? WHERE review_id=?', [head_id, address_id, reviewer_name, review_description, rating, review_type, req.params.review_id]);
        respond(res, null, 'Review updated');
    } catch (err) { respondError(res, err); }
});

// ========================
// PAGE ROUTES
// ========================
app.get('/login', (req, res) => res.sendFile(path.join(__dirname, '..', 'frontend', 'login.html')));
app.get('/signup', (req, res) => res.sendFile(path.join(__dirname, '..', 'frontend', 'signup.html')));
app.get('/admin', (req, res) => res.sendFile(path.join(__dirname, '..', 'frontend', 'admin.html')));
app.get('/dashboard', (req, res) => res.sendFile(path.join(__dirname, '..', 'frontend', 'dashboard.html')));

// Fallback: redirect to login
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'frontend', 'login.html'));
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`\n🚀 Food Donation Management System`);
    console.log(`   Server running on http://localhost:${PORT}`);
    console.log(`   Login:  http://localhost:${PORT}/login`);
    console.log(`   Signup: http://localhost:${PORT}/signup\n`);
});
