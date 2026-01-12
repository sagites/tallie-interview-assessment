# Project Constraints & Assumptions

## 1. Restaurant Operations
* **Operating Hours**: Restaurants have a fixed Open and Close time (stored as "HH:mm").
* **Time Zone**: All times are treated as UTC to avoid daylight saving issues. Frontend is responsible for conversion.
* **Granularity**: Reservations are made in 30-minute intervals (Business Decision).
* **Capacity**: A table has a hard limit. A party of 5 cannot fit at a table of 4.

## 2. Reservation Logic
* **Overlap Rule**: A table is blocked if `(NewStart < ExistingEnd) AND (NewEnd > ExistingStart)`.
* **Duration**: 
    * Minimum: 30 minutes.
    * Maximum: 3 hours (180 minutes).
* **Seating Optimization**: Algorithm prefers the *smallest available table* that fits the party size (e.g., Party of 2 gets a 2-top, not a 6-top).

## 3. Data Integrity
* **Concurrency**: Uses Database Transactions (`Interactive Transactions` in Prisma) to prevent double-booking.
* **Deletions**: Tables cannot be deleted if they have active future reservations (Cascade delete is currently ON for simplicity, but logic should prevent this).

## 4. API Standards
* **Responses**: JSend format `{ status: 'success', data: ... }`.
* **Errors**: JSend format `{ status: 'error', message: ... }`.