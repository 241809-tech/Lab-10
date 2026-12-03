# Database Documentation

## Purpose

The Orbit Supply database stores account, catalog, cart, customer, order, and session data. SQLite keeps data in `data/store.sqlite` between server restarts.

## Relationships

- One user has many sessions.
- One user has at most one saved customer profile.
- One user has many cart rows through the cart table.
- One product has many cart rows.
- One user has many orders.
- One customer profile can be reused by many orders.
- One order has many order items.
- A product may be referenced by order items as a history reference, but each order item retains snapshot name, image, and price values.

## Constraints

- Primary keys uniquely identify records.
- Foreign keys enforce relationships.
- `UNIQUE` prevents duplicate emails and duplicate products in each user's cart.
- `CHECK` constraints validate quantities, prices, totals, and required text lengths.
- `ON DELETE CASCADE` removes dependent sessions, cart rows, and order items.
- `ON DELETE SET NULL` preserves order history when a product is later deleted.
- Passwords are salted and hashed with scrypt; raw passwords are never stored.

## Transactions

Cart quantities and totals are calculated by the server. Checkout is performed inside an immediate SQLite transaction. The customer profile, order, order items, and cart clearing commit together, preventing incomplete orders.

## Persistence

Set `DB_PATH` to select another SQLite file. Node.js creates the database and seed data automatically. Seed products are inserted once using a settings key.

## Security Scope

This project is suitable for a university classroom demonstration. Public deployment would require stronger administrator authorization, HTTPS, secure cookie configuration, and rate limiting.
