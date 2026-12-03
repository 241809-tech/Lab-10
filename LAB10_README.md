# Orbit Supply - Lab 10 Database Submission

This Lab 10 repository is a separate copy of the project. The original Lab 9 NestJS, pipeline, and frontend source files remain intact. Lab 10 adds a normalized SQLite database and customer/order-item operations while preserving the existing REST contract and design.

## Requirements

- Windows or another system with Node.js 24+
- No separate database server is required
- SQLite is provided by Node.js through `node:sqlite`

## Setup

```powershell
cd LAB10-main
npm.cmd install
npm.cmd start
```

Open <http://127.0.0.1:3000>.

The database is stored at `data/store.sqlite`. To use an isolated database:

```powershell
$env:DB_PATH = "C:\temp\orbit-store.sqlite"
npm.cmd start
```

To preserve and run the original Lab 9 application inside this copy:

```powershell
npm.cmd run start:lab9
```

## Database Tables

- `users`: account credentials
- `sessions`: active login sessions
- `products`: catalog records
- `cart`: per-user cart rows
- `customer_profiles`: checkout/delivery data
- `orders`: order totals and ownership
- `order_items`: immutable receipt line items
- `settings`: database seed state

See `database/schema.sql`, `database/ER_DIAGRAM.md`, and `database/DATABASE_DOCUMENTATION.md`.

## Test

```powershell
npm.cmd test
```

Tests use temporary SQLite databases and do not delete or modify `data/store.sqlite`.

## Demonstration

1. Sign up and log in.
2. Add products to the cart and change quantities.
3. Complete fictional checkout information.
4. Open the confirmation receipt.
5. Restart the server and sign in again.
6. Verify that accounts, carts, and orders remain stored.
