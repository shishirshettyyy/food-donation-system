# FoodShare - Food Donation Management System

FoodShare is a modern, comprehensive web application built to bridge the gap between food donors and communities in need. It features a complete two-module architecture with tailored experiences for Administrators and Users (Donors/Recipients).

## 🚀 Key Features

* **Multi-Role Authentication**: Secure login and signup with `bcryptjs` and `jsonwebtoken`.
* **User Dashboard**:
  * Personalized overview of donations and items delivered.
  * Easy-to-use form to list surplus food.
  * Browse available food donations nearby.
  * Real-time delivery tracking visualizer.
  * Submit reviews and ratings for donation centers.
* **Admin Dashboard** (System Manager module):
  * **Analytics**: Beautiful Chart.js visualizations for donation trends, categories, and delivery performance.
  * **User Management**: Full control over donor, recipient, and admin accounts.
  * **Food Logistics**: Monitor available, delivered, and expired food items.
  * **Delivery Fleet**: Manage live deliveries (Pending, In Transit, Delivered).
  * **Locations**: Manage regional Donation Center Heads and corresponding pickup/delivery addresses.

## 🛠️ Technology Stack

* **Frontend**: Vanilla HTML5, CSS3 (Glassmorphism UI), JavaScript
* **Backend**: Node.js, Express.js
* **Database**: MySQL (with `mysql2/promise`)
* **Security**: JWT for API authorization, bcrypt for password hashing
* **Icons & Charts**: Lucide Icons & Chart.js

## 💻 Installation & Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-username/food-donation-system.git
   cd food-donation-system
   ```

2. **Database Configuration**:
   * Create a MySQL database and import `backend/database.sql` to generate the schema, default users, and mock data.
   * Inside the `backend` folder, create a `.env` file with the following variables:
     ```env
     DB_HOST=localhost
     DB_USER=root
     DB_PASSWORD=your_mysql_password
     DB_NAME=food_donation_management
     PORT=3000
     JWT_SECRET=your_jwt_secret_key
     ```

3. **Install Dependencies**:
   ```bash
   cd backend
   npm install
   ```

4. **Run the Application**:
   ```bash
   node server.js
   ```

5. **Access the App**: Open `http://localhost:3000/login` in your web browser.

## 👥 Demo Accounts (If database initialized with SQL script)

* **Admin**: `admin@foodshare.com` / `admin123`
* **User (Donor)**: `rajesh@email.com` / `password123`
* **User (Recipient)**: `amit@email.com` / `password123`

*(Note: The system gracefully drops into an offline "Demo Mode" if MySQL connection fails!)*

## 🎨 Design System

The application features a dark typography-focused UI with an emerald, cyan, and deep navy color palette, emphasizing modern gradients and micro-interactions.
