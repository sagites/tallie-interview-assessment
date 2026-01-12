# Restaurant Reservation API

A robust **Node.js / Express** API for managing restaurant tables and reservations.  
The system handles real-world booking constraints such as **operating hours validation**, **overlapping reservation prevention**, and **best-fit seating optimization**.

This project was designed to reflect production-grade backend decision-making, not just CRUD endpoints.

---

## 🚀 Features

- **Restaurant Management**
  - Create restaurant profiles
  - Define operating hours
  - Configure floor plans (tables)

- **Smart Reservations**
  - Prevents double booking using overlapping-time logic
  - Enforces table capacity constraints

- **Seating Optimization (Best Fit Algorithm)**
  - Automatically assigns the smallest available table that fits the party size
  - Maximizes table utilization and potential revenue

- **Peak Hour Logic**
  - Reservations starting between **6 PM – 9 PM** are capped at **90 minutes**

- **Availability Checking**
  - Query available **30-minute time slots** for a given date and party size

- **Automatic API Documentation**
  - Swagger / OpenAPI documentation generated directly from **Zod schemas**

- **Tech Stack**
  - Node.js
  - Express
  - TypeScript
  - PostgreSQL
  - Drizzle ORM
  - Zod
  - Swagger (OpenAPI)
  - Jest

---

## 🛠️ Setup Instructions

### Prerequisites
- Node.js **v18+**
- PostgreSQL (local instance or Docker)

---

### 1️⃣ Installation

Clone the repository and install dependencies:

```bash
git clone <repository-url>
cd restaurant-api
npm install
```

### 2️⃣ Environment Configuration

Create a `.env` file in the project root:

```env
PORT=3000
DATABASE_URL="postgresql://user:password@localhost:5432/restaurant_db"
NODE_ENV=development
```

### 3️⃣ Database Migration

Push the Drizzle schema to PostgreSQL:

```bash
npx drizzle-kit push
```

### 4️⃣ Running the Application

```bash
# Development (hot reload)
npm run dev

# Production build
npm run build
npm start
```

### 5️⃣ Running Tests

Run the Jest test suite:

```bash
npm test
```

The tests cover:

- Overlapping reservation detection
- Table capacity enforcement
- Peak-hour duration constraints

---

## API Documentation

Complete Swagger documentation is auto-generated from Zod schemas and available at:

👉 **http://localhost:3000/api-docs**

This ensures request validation and API documentation always remain in sync.

### 🔑 Key Endpoints

#### Restaurants

**Create Restaurant**

```
POST /restaurants
```

```json
{
  "name": "Bistro",
  "opensAt": "10:00",
  "closesAt": "22:00",
  "totalTables": 10
}
```

**Add Table**

```
POST /restaurants/:id/tables
```

```json
{
  "tableNumber": 1,
  "capacity": 4
}
```

**Get Restaurant Details**

```
GET /restaurants/:id
```

Returns restaurant details along with all tables.

#### Reservations

**Create Reservation**

```
POST /reservations
```

```json
{
  "restaurantId": "uuid...",
  "customerName": "John Doe",
  "phone": "555-0123",
  "partySize": 2,
  "startTime": "2026-02-14T19:00:00Z",
  "duration": 120
}
```

**Check Availability**

```
GET /reservations/availability
```

Query parameters:

```
?restaurantId=uuid...&date=2026-02-14&partySize=2
```

Response:

```json
{
  "slots": ["18:00", "18:30", "19:00"]
}
```

---

## Design Decisions & Assumptions

### 1️⃣ Seating Optimization (Best Fit Algorithm)

**Decision:**  
Clients do not select tables manually. The system assigns tables automatically.

**Logic:**
- Filter tables where capacity >= partySize
- Sort by capacity ASC
- Select the smallest valid table

**Benefit:**  
Prevents small parties from blocking large tables, improving overall revenue efficiency.

### 2️⃣ Concurrency Control

**Decision:**  
The system relies on database constraints and optimistic logic.

**Assumption:**  
For this MVP, the time between availability checks and reservation inserts is small enough to keep race conditions rare.

### 3️⃣ Peak Hour Logic

**Assumption:**  
Peak hours are hardcoded as 18:00 – 21:00.

**Logic:**  
Any reservation starting during this window is capped at 90 minutes, regardless of requested duration.

### 4️⃣ Time Zones

**Assumption:**  
All timestamps are stored and processed in UTC.

**Responsibility:**  
Clients must convert local time to UTC before sending requests.

---

## ⚠️ Known Limitations

**Race Conditions**

Without strict locking (SELECT FOR UPDATE or Serializable transactions), simultaneous bookings could theoretically conflict under extreme load.

**Hard-Coded Business Rules**

Peak hours and operating rules are not yet configurable per restaurant.

**No Authentication**

The API is currently open and does not differentiate between admin and user roles.

---

## 🚀 Improvements & Scaling Strategy

### What I'd Improve With More Time

**Redis Caching**
- Cache availability results for 1–5 minutes
- Reduces repeated heavy computations and DB load

**Waitlist System**
- Allow users to join a waitlist instead of returning a 409
- Notify users via Email/SMS when a slot opens

**Dockerization**
- Add docker-compose to run Node.js and PostgreSQL with one command

### Scaling for Thousands of Restaurants (SaaS Model)

**Database Sharding**
- Shard data by restaurant_id
- Reservations for different restaurants never interact

**Read Replicas**
- Route GET /availability and GET /restaurants to read replicas
- Keep POST /reservations on the primary DB

**Geo-Distribution**
- Deploy Node.js instances in multiple regions
- Route traffic based on user location to reduce latency

---

## ✅ Summary

This project demonstrates:

- Real-world reservation modeling
- Thoughtful backend tradeoffs
- Strong data validation with Zod
- Automatically synchronized API documentation
- A clear path toward scalability and production readiness
