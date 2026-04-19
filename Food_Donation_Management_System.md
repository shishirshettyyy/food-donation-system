# Food Donation Management System - Complete Guide

## Project Overview
A comprehensive food donation management system built with AntiGravity frontend, backend API, and MySQL database. This system facilitates food donations from donors to recipients through a structured management platform.

---

## Database Architecture Overview

### Entities Identified from ER Diagram
1. **Review** - Store food/delivery reviews
2. **Head** - Donation center/distribution point heads
3. **User** - Donors and recipients
4. **Food** - Food items available for donation
5. **Delivery** - Delivery tracking and management
6. **Addresses** - Storage for delivery addresses

### Relationships
- User (1) ──→ (n) Food (Donates)
- Head (1) ──→ (n) Addresses
- Delivery (n) ──→ (1) Food (Delivers)
- Head (1) ──→ (n) Delivery (Manages)
- Review (1) ──→ (n) Addresses (Reviews)
- Head (1) ──→ (n) Review (Has)

---

## Database Setup

### Step 1: Create Database

```sql
CREATE DATABASE food_donation_management;
USE food_donation_management;
```

### Step 2: Create Tables

#### User Table
```sql
CREATE TABLE User (
    uid INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    gender VARCHAR(20),
    user_type ENUM('donor', 'recipient') DEFAULT 'donor',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Head Table
```sql
CREATE TABLE Head (
    head_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    aid VARCHAR(50),
    location VARCHAR(200) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(15),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Addresses Table
```sql
CREATE TABLE Addresses (
    address_id INT PRIMARY KEY AUTO_INCREMENT,
    head_id INT NOT NULL,
    delivery_name VARCHAR(100),
    city VARCHAR(50) NOT NULL,
    street_address VARCHAR(200) NOT NULL,
    postal_code VARCHAR(10),
    phone VARCHAR(15),
    email VARCHAR(100),
    address_type ENUM('pickup', 'delivery', 'storage') DEFAULT 'delivery',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (head_id) REFERENCES Head(head_id) ON DELETE CASCADE
);
```

#### Food Table
```sql
CREATE TABLE Food (
    food_id INT PRIMARY KEY AUTO_INCREMENT,
    uid INT NOT NULL,
    food_name VARCHAR(150) NOT NULL,
    category VARCHAR(50),
    quantity INT NOT NULL,
    address VARCHAR(200),
    expiry_date DATE,
    donation_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('available', 'delivered', 'expired') DEFAULT 'available',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (uid) REFERENCES User(uid) ON DELETE CASCADE
);
```

#### Delivery Table
```sql
CREATE TABLE Delivery (
    delivery_id INT PRIMARY KEY AUTO_INCREMENT,
    head_id INT NOT NULL,
    food_id INT NOT NULL,
    delivery_name VARCHAR(100),
    city VARCHAR(50) NOT NULL,
    email VARCHAR(100),
    pickup VARCHAR(50) DEFAULT 'no',
    delivery_date TIMESTAMP,
    delivery_status ENUM('pending', 'in_transit', 'delivered', 'cancelled') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (head_id) REFERENCES Head(head_id) ON DELETE CASCADE,
    FOREIGN KEY (food_id) REFERENCES Food(food_id) ON DELETE CASCADE
);
```

#### Review Table
```sql
CREATE TABLE Review (
    review_id INT PRIMARY KEY AUTO_INCREMENT,
    head_id INT NOT NULL,
    address_id INT NOT NULL,
    reviewer_name VARCHAR(100),
    review_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    review_description TEXT,
    rating INT CHECK (rating >= 1 AND rating <= 5),
    review_type ENUM('delivery', 'food_quality', 'service') DEFAULT 'service',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (head_id) REFERENCES Head(head_id) ON DELETE CASCADE,
    FOREIGN KEY (address_id) REFERENCES Addresses(address_id) ON DELETE CASCADE
);
```

#### Review-Addresses Relationship Table (Junction Table)
```sql
CREATE TABLE Review_Addresses (
    review_address_id INT PRIMARY KEY AUTO_INCREMENT,
    review_id INT NOT NULL,
    address_id INT NOT NULL,
    FOREIGN KEY (review_id) REFERENCES Review(review_id) ON DELETE CASCADE,
    FOREIGN KEY (address_id) REFERENCES Addresses(address_id) ON DELETE CASCADE,
    UNIQUE KEY unique_review_address (review_id, address_id)
);
```

---

## Table Relationships Summary

```
User (uid) [PRIMARY KEY]
  └── Food (uid) [FOREIGN KEY]
      └── Delivery (food_id) [FOREIGN KEY]

Head (head_id) [PRIMARY KEY]
  ├── Addresses (head_id) [FOREIGN KEY]
  │   └── Review_Addresses (address_id) [FOREIGN KEY]
  │       └── Review (address_id) [FOREIGN KEY]
  │
  ├── Review (head_id) [FOREIGN KEY]
  │
  └── Delivery (head_id) [FOREIGN KEY]
```

---

## Database Indexes for Optimization

```sql
-- Performance optimization indexes
CREATE INDEX idx_user_email ON User(email);
CREATE INDEX idx_user_type ON User(user_type);
CREATE INDEX idx_head_email ON Head(email);
CREATE INDEX idx_food_uid ON Food(uid);
CREATE INDEX idx_food_status ON Food(status);
CREATE INDEX idx_food_donation_date ON Food(donation_date);
CREATE INDEX idx_delivery_head_id ON Delivery(head_id);
CREATE INDEX idx_delivery_food_id ON Delivery(food_id);
CREATE INDEX idx_delivery_status ON Delivery(delivery_status);
CREATE INDEX idx_addresses_head_id ON Addresses(head_id);
CREATE INDEX idx_review_head_id ON Review(head_id);
CREATE INDEX idx_review_address_id ON Review(address_id);
CREATE INDEX idx_review_time ON Review(review_time);
```

---

## Sample Data Insertion

### Insert Users
```sql
INSERT INTO User (name, email, gender, user_type) VALUES
('Rajesh Kumar', 'rajesh@email.com', 'male', 'donor'),
('Priya Sharma', 'priya@email.com', 'female', 'donor'),
('Amit Patel', 'amit@email.com', 'male', 'recipient'),
('Meera Singh', 'meera@email.com', 'female', 'recipient'),
('Deepak Verma', 'deepak@email.com', 'male', 'donor');
```

### Insert Heads
```sql
INSERT INTO Head (name, aid, location, email, phone) VALUES
('Donation Center North', 'AID001', 'North District', 'north@donation.com', '9876543210'),
('Donation Center South', 'AID002', 'South District', 'south@donation.com', '9876543211'),
('Donation Center Central', 'AID003', 'Central Area', 'central@donation.com', '9876543212');
```

### Insert Food Items
```sql
INSERT INTO Food (uid, food_name, category, quantity, address, expiry_date, status) VALUES
(1, 'Rice Bags', 'grains', 50, '123 Main St', '2026-05-19', 'available'),
(2, 'Cooked Meals', 'prepared', 20, '456 Park Ave', '2026-04-20', 'available'),
(3, 'Fresh Vegetables', 'produce', 30, '789 Green Rd', '2026-04-25', 'available'),
(4, 'Fruits', 'produce', 25, '321 Fruit Lane', '2026-04-28', 'available'),
(5, 'Milk Packets', 'dairy', 40, '654 Dairy St', '2026-04-21', 'available');
```

### Insert Addresses
```sql
INSERT INTO Addresses (head_id, delivery_name, city, street_address, postal_code, phone, email, address_type) VALUES
(1, 'North Distribution Center', 'Mumbai', '123 North Street', '400001', '9876543210', 'north@donation.com', 'delivery'),
(1, 'North Pickup Point', 'Mumbai', '124 North Avenue', '400002', '9876543220', 'pickup@north.com', 'pickup'),
(2, 'South Distribution Center', 'Bangalore', '456 South Street', '560001', '9876543211', 'south@donation.com', 'delivery'),
(3, 'Central Storage', 'Delhi', '789 Central Road', '110001', '9876543212', 'storage@central.com', 'storage');
```

### Insert Deliveries
```sql
INSERT INTO Delivery (head_id, food_id, delivery_name, city, email, pickup, delivery_status) VALUES
(1, 1, 'Quick Delivery Service', 'Mumbai', 'delivery@service.com', 'yes', 'pending'),
(2, 2, 'Express Delivery', 'Bangalore', 'express@service.com', 'no', 'in_transit'),
(1, 3, 'Same Day Delivery', 'Mumbai', 'sameday@service.com', 'yes', 'pending'),
(3, 4, 'Regional Delivery', 'Delhi', 'regional@service.com', 'no', 'delivered'),
(2, 5, 'Fast Delivery', 'Bangalore', 'fast@service.com', 'yes', 'pending');
```

### Insert Reviews
```sql
INSERT INTO Review (head_id, address_id, reviewer_name, review_description, rating, review_type) VALUES
(1, 1, 'Donor Feedback', 'Excellent service and timely delivery', 5, 'delivery'),
(1, 2, 'Recipient Feedback', 'Food quality was very good', 4, 'food_quality'),
(2, 3, 'Service Review', 'Good coordination and management', 4, 'service'),
(3, 4, 'Delivery Review', 'Could improve packaging', 3, 'delivery'),
(2, 3, 'Quality Check', 'Items were fresh and well-organized', 5, 'food_quality');
```

---

## API Endpoints Structure (Backend)

### User Endpoints
- `GET /api/users` - List all users
- `POST /api/users` - Create new user
- `GET /api/users/:uid` - Get user details
- `PUT /api/users/:uid` - Update user
- `DELETE /api/users/:uid` - Delete user

### Food Endpoints
- `GET /api/food` - List all food donations
- `POST /api/food` - Create food donation
- `GET /api/food/:food_id` - Get food details
- `PUT /api/food/:food_id` - Update food
- `DELETE /api/food/:food_id` - Delete food
- `GET /api/food/status/:status` - Filter by status

### Delivery Endpoints
- `GET /api/delivery` - List all deliveries
- `POST /api/delivery` - Create delivery
- `GET /api/delivery/:delivery_id` - Get delivery details
- `PUT /api/delivery/:delivery_id` - Update delivery
- `PATCH /api/delivery/:delivery_id/status` - Update delivery status

### Head Endpoints
- `GET /api/heads` - List all heads
- `POST /api/heads` - Create head
- `GET /api/heads/:head_id` - Get head details
- `PUT /api/heads/:head_id` - Update head

### Addresses Endpoints
- `GET /api/addresses` - List all addresses
- `POST /api/addresses` - Create address
- `GET /api/addresses/:address_id` - Get address details
- `PUT /api/addresses/:address_id` - Update address

### Review Endpoints
- `GET /api/reviews` - List all reviews
- `POST /api/reviews` - Create review
- `GET /api/reviews/:review_id` - Get review details
- `PUT /api/reviews/:review_id` - Update review

---

## AntiGravity Frontend Implementation Guide

### Page Structure

**1. Dashboard Page**
- Display total donations
- Active deliveries count
- Recent reviews
- Charts for donation trends

**2. User Management Page**
- User list with CRUD operations
- User profile view/edit
- Filter by donor/recipient

**3. Food Donation Page**
- List of available food items
- Donation form
- Filter by category, status, date
- Search functionality

**4. Delivery Tracking Page**
- Active deliveries list
- Delivery status updates
- Map integration (optional)
- Delivery history

**5. Head Management Page**
- Center heads list
- Add/edit head information
- Associated addresses management

**6. Address Management Page**
- Display addresses by head
- Add new addresses
- Edit/delete addresses
- Map view of locations

**7. Reviews & Ratings Page**
- Display reviews with ratings
- Filter by type and head
- Add new review form
- Average rating display

**8. Reports Page**
- Donation statistics
- Delivery completion rates
- User engagement metrics
- Export data functionality

---

## Important Queries for Daily Operations

### Get Available Food Items
```sql
SELECT f.food_id, f.food_name, f.category, f.quantity, 
       u.name as donor_name, f.donation_date
FROM Food f
JOIN User u ON f.uid = u.uid
WHERE f.status = 'available'
ORDER BY f.donation_date DESC;
```

### Get Pending Deliveries
```sql
SELECT d.delivery_id, d.delivery_name, d.city, 
       f.food_name, f.quantity, d.delivery_date
FROM Delivery d
JOIN Food f ON d.food_id = f.food_id
WHERE d.delivery_status = 'pending'
ORDER BY d.delivery_date ASC;
```

### Get Average Ratings by Head
```sql
SELECT h.name, h.head_id, AVG(r.rating) as average_rating, 
       COUNT(r.review_id) as total_reviews
FROM Head h
LEFT JOIN Review r ON h.head_id = r.head_id
GROUP BY h.head_id, h.name
ORDER BY average_rating DESC;
```

### Get Donor Activity
```sql
SELECT u.uid, u.name, u.email, COUNT(f.food_id) as total_donations,
       SUM(f.quantity) as total_quantity
FROM User u
LEFT JOIN Food f ON u.uid = f.uid
WHERE u.user_type = 'donor'
GROUP BY u.uid, u.name, u.email
ORDER BY total_donations DESC;
```

### Get Delivery Performance by Head
```sql
SELECT h.name, h.head_id,
       SUM(CASE WHEN d.delivery_status = 'delivered' THEN 1 ELSE 0 END) as completed,
       SUM(CASE WHEN d.delivery_status = 'pending' THEN 1 ELSE 0 END) as pending,
       SUM(CASE WHEN d.delivery_status = 'in_transit' THEN 1 ELSE 0 END) as in_transit
FROM Head h
LEFT JOIN Delivery d ON h.head_id = d.head_id
GROUP BY h.head_id, h.name;
```

---

## Database Maintenance & Best Practices

### Regular Backups
```sql
-- Backup command (run in terminal)
-- mysqldump -u root -p food_donation_management > backup_$(date +%Y%m%d_%H%M%S).sql
```

### Archive Old Data
```sql
-- Archive completed deliveries older than 6 months
INSERT INTO Delivery_Archive 
SELECT * FROM Delivery 
WHERE delivery_date < DATE_SUB(NOW(), INTERVAL 6 MONTH) 
AND delivery_status = 'delivered';

DELETE FROM Delivery 
WHERE delivery_date < DATE_SUB(NOW(), INTERVAL 6 MONTH) 
AND delivery_status = 'delivered';
```

### Data Cleanup - Expired Food
```sql
-- Mark expired food items
UPDATE Food 
SET status = 'expired' 
WHERE expiry_date < CURDATE() 
AND status = 'available';
```

---

## Security Considerations

1. **Password Hashing** - Hash all user passwords using bcrypt
2. **SQL Injection Prevention** - Use parameterized queries in backend
3. **Authentication** - Implement JWT tokens for API endpoints
4. **Authorization** - Role-based access control (Admin, Head, Donor, Recipient)
5. **Data Encryption** - Encrypt sensitive data like email and phone
6. **CORS Settings** - Configure CORS for AntiGravity frontend domain

---

## Frontend-Backend Integration Points

### Data Flow
1. **Frontend Form** → **Backend API** → **Database**
2. **Database Query** → **Backend Processing** → **Frontend Display**

### API Response Format
```json
{
  "status": "success",
  "data": {...},
  "message": "Operation completed successfully"
}
```

### Error Handling
```json
{
  "status": "error",
  "error": "Error message",
  "code": "ERROR_CODE"
}
```

---

## Performance Optimization Tips

1. Use pagination for large data sets (20-50 items per page)
2. Implement caching for frequently accessed data
3. Use database indexes as provided
4. Optimize queries with proper JOINs
5. Implement lazy loading in frontend
6. Use connection pooling for database

---

## Testing Checklist

- [ ] Database connection test
- [ ] All CRUD operations for each table
- [ ] Foreign key constraints validation
- [ ] Status update workflows
- [ ] Search and filter functionality
- [ ] Report generation
- [ ] API response times
- [ ] User authentication & authorization
- [ ] Data validation rules
- [ ] Backup and restore procedures

---

## Deployment Steps

1. Create database in MySQL Workbench
2. Execute all table creation scripts
3. Create indexes for optimization
4. Insert sample data for testing
5. Set up backend API with proper configuration
6. Configure frontend environment variables
7. Test all endpoints with sample data
8. Set up automated backups
9. Configure monitoring and logging
10. Deploy to production environment

---

## Additional Notes

- Ensure timestamp fields capture creation and update times
- Implement soft deletes for critical data if needed
- Consider adding audit logs for tracking changes
- Plan for data archival after certain periods
- Set up regular health checks for delivery status
- Implement notifications for pending deliveries
- Create dashboard for real-time monitoring

---

## Contact & Support Information

For issues or questions during implementation:
- Review the ER diagram relationships carefully
- Ensure all foreign keys are properly defined
- Test data integrity constraints
- Verify API endpoints match the database schema
- Monitor database logs for optimization opportunities

Good luck with your AntiGravity project!
