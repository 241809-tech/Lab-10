# Entity-Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ SESSIONS : "has"
    USERS ||--o| CUSTOMER_PROFILES : "owns"
    USERS ||--o{ CART : "adds"
    PRODUCTS ||--o{ CART : "appears in"
    USERS ||--o{ ORDERS : "places"
    CUSTOMER_PROFILES ||--o{ ORDERS : "used for"
    ORDERS ||--|{ ORDER_ITEMS : "contains"
    PRODUCTS o|--o{ ORDER_ITEMS : "snapshot reference"

    USERS {
        TEXT id PK
        TEXT name
        TEXT email UK
        TEXT password_hash
        TEXT created_at
    }
    SESSIONS {
        TEXT token PK
        TEXT user_id FK
        INTEGER expires
    }
    CUSTOMER_PROFILES {
        TEXT id PK
        TEXT user_id FK UK
        TEXT first_name
        TEXT last_name
        TEXT email
        TEXT address
        TEXT city
        TEXT postal_code
        TEXT updated_at
    }
    PRODUCTS {
        TEXT id PK
        TEXT name
        TEXT description
        TEXT category
        INTEGER price
        TEXT image
        TEXT created_at
    }
    CART {
        TEXT user_id PK_FK
        TEXT product_id PK_FK
        INTEGER quantity
    }
    ORDERS {
        TEXT id PK
        TEXT user_id FK
        TEXT customer_id FK
        TEXT created_at
        INTEGER subtotal
        INTEGER shipping
        INTEGER total
        TEXT status
    }
    ORDER_ITEMS {
        TEXT id PK
        TEXT order_id FK
        TEXT product_id FK "nullable"
        TEXT product_name
        TEXT product_image
        INTEGER unit_price
        INTEGER quantity
        INTEGER line_total
    }
```

The composite primary key on `cart(user_id, product_id)` prevents duplicate cart rows. `order_items` stores product-name and price snapshots so receipts remain correct after later product edits or deletion.
