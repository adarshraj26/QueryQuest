import type { DatasetDefinition } from "./types";

export const bankingDataset: DatasetDefinition = {
  slug: "banking",
  name: "Banking & Transactions",
  category: "Analytics",
  description:
    "Retail banking accounts, branches, ledger transactions, and loans for running balances, anomaly detection, and monthly volume analytics.",
  tables: [
    {
      name: "branches",
      description: "Regional bank branches.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "name", type: "VARCHAR(100)" },
        { name: "city", type: "VARCHAR(80)" },
      ],
    },
    {
      name: "customers",
      description: "Banking clients and risk tiers.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "name", type: "VARCHAR(100)" },
        { name: "tier", type: "VARCHAR(30)" },
        { name: "branch_id", type: "INT", foreignKey: { table: "branches", column: "id" } },
      ],
    },
    {
      name: "accounts",
      description: "Checking and savings accounts.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "customer_id", type: "INT", foreignKey: { table: "customers", column: "id" } },
        { name: "account_type", type: "VARCHAR(30)" },
        { name: "balance", type: "NUMERIC(12,2)" },
        { name: "status", type: "VARCHAR(20)" },
        { name: "opened_at", type: "DATE" },
      ],
    },
    {
      name: "transactions",
      description: "Deposits, withdrawals, and wire transfers.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "account_id", type: "INT", foreignKey: { table: "accounts", column: "id" } },
        { name: "tx_type", type: "VARCHAR(20)" },
        { name: "amount", type: "NUMERIC(12,2)" },
        { name: "tx_date", type: "DATE" },
        { name: "channel", type: "VARCHAR(30)" },
        { name: "is_flagged", type: "BOOLEAN" },
      ],
    },
    {
      name: "loans",
      description: "Personal and commercial loans.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "customer_id", type: "INT", foreignKey: { table: "customers", column: "id" } },
        { name: "principal", type: "NUMERIC(12,2)" },
        { name: "interest_rate", type: "NUMERIC(5,2)" },
        { name: "status", type: "VARCHAR(20)" },
      ],
    },
  ],
  pgSchemaSql: `
CREATE TABLE branches (
  id INTEGER PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  city VARCHAR(80) NOT NULL
);
CREATE TABLE customers (
  id INTEGER PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  tier VARCHAR(30) NOT NULL,
  branch_id INTEGER NOT NULL REFERENCES branches(id)
);
CREATE TABLE accounts (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  account_type VARCHAR(30) NOT NULL,
  balance NUMERIC(12,2) NOT NULL,
  status VARCHAR(20) NOT NULL,
  opened_at DATE NOT NULL
);
CREATE TABLE transactions (
  id INTEGER PRIMARY KEY,
  account_id INTEGER NOT NULL REFERENCES accounts(id),
  tx_type VARCHAR(20) NOT NULL,
  amount NUMERIC(12,2) NOT NULL,
  tx_date DATE NOT NULL,
  channel VARCHAR(30) NOT NULL,
  is_flagged BOOLEAN NOT NULL DEFAULT false
);
CREATE TABLE loans (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  principal NUMERIC(12,2) NOT NULL,
  interest_rate NUMERIC(5,2) NOT NULL,
  status VARCHAR(20) NOT NULL
);
`,
  pgSeedSql: `
INSERT INTO branches (id, name, city) VALUES
  (1, 'Downtown Core', 'New York'),
  (2, 'Bay Financial', 'San Francisco'),
  (3, 'Midwest Hub', 'Chicago');

INSERT INTO customers (id, name, tier, branch_id) VALUES
  (1, 'Victor Sterling', 'Private', 1),
  (2, 'Sophia Morales', 'Premier', 2),
  (3, 'Liam Gallagher', 'Standard', 3),
  (4, 'Nora Lindqvist', 'Private', 1),
  (5, 'Tariq Mansoor', 'Standard', 2),
  (6, 'Kira Sato', 'Premier', 3);

INSERT INTO accounts (id, customer_id, account_type, balance, status, opened_at) VALUES
  (201, 1, 'checking', 142500.00, 'active', '2022-03-10'),
  (202, 1, 'savings', 410000.00, 'active', '2022-03-10'),
  (203, 2, 'checking', 58900.00, 'active', '2023-01-18'),
  (204, 3, 'checking', 4200.00, 'dormant', '2021-07-09'),
  (205, 4, 'checking', 289000.00, 'active', '2023-05-22'),
  (206, 5, 'savings', 12400.00, 'active', '2024-02-14'),
  (207, 6, 'checking', 91300.00, 'active', '2023-09-01');

INSERT INTO transactions (id, account_id, tx_type, amount, tx_date, channel, is_flagged) VALUES
  (1, 201, 'deposit', 25000.00, '2026-01-04', 'wire', false),
  (2, 201, 'withdrawal', 18000.00, '2026-01-11', 'wire', true),
  (3, 202, 'deposit', 50000.00, '2026-01-19', 'ach', false),
  (4, 203, 'deposit', 12000.00, '2026-02-02', 'ach', false),
  (5, 203, 'withdrawal', 3100.00, '2026-02-08', 'card', false),
  (6, 205, 'withdrawal', 74500.00, '2026-02-15', 'wire', true),
  (7, 205, 'withdrawal', 69000.00, '2026-02-16', 'wire', true),
  (8, 206, 'deposit', 2400.00, '2026-03-03', 'mobile', false),
  (9, 207, 'deposit', 15000.00, '2026-03-10', 'ach', false),
  (10, 207, 'withdrawal', 4200.00, '2026-03-22', 'card', false),
  (11, 201, 'deposit', 32000.00, '2026-03-29', 'wire', false);

INSERT INTO loans (id, customer_id, principal, interest_rate, status) VALUES
  (1, 1, 250000.00, 4.75, 'active'),
  (2, 3, 18000.00, 7.90, 'defaulted'),
  (3, 4, 500000.00, 4.25, 'active'),
  (4, 6, 45000.00, 5.50, 'paid');
`,
  mysqlSchemaSql: `
CREATE TABLE branches (
  id INT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  city VARCHAR(80) NOT NULL
);
CREATE TABLE customers (
  id INT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  tier VARCHAR(30) NOT NULL,
  branch_id INT NOT NULL,
  CONSTRAINT fk_bk_cust_branch FOREIGN KEY (branch_id) REFERENCES branches(id)
);
CREATE TABLE accounts (
  id INT PRIMARY KEY,
  customer_id INT NOT NULL,
  account_type VARCHAR(30) NOT NULL,
  balance DECIMAL(12,2) NOT NULL,
  status VARCHAR(20) NOT NULL,
  opened_at DATE NOT NULL,
  CONSTRAINT fk_bk_acc_cust FOREIGN KEY (customer_id) REFERENCES customers(id)
);
CREATE TABLE transactions (
  id INT PRIMARY KEY,
  account_id INT NOT NULL,
  tx_type VARCHAR(20) NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  tx_date DATE NOT NULL,
  channel VARCHAR(30) NOT NULL,
  is_flagged BOOLEAN NOT NULL DEFAULT false,
  CONSTRAINT fk_bk_tx_acc FOREIGN KEY (account_id) REFERENCES accounts(id)
);
CREATE TABLE loans (
  id INT PRIMARY KEY,
  customer_id INT NOT NULL,
  principal DECIMAL(12,2) NOT NULL,
  interest_rate DECIMAL(5,2) NOT NULL,
  status VARCHAR(20) NOT NULL,
  CONSTRAINT fk_bk_loan_cust FOREIGN KEY (customer_id) REFERENCES customers(id)
);
`,
  mysqlSeedSql: `
INSERT INTO branches (id, name, city) VALUES
  (1, 'Downtown Core', 'New York'),
  (2, 'Bay Financial', 'San Francisco'),
  (3, 'Midwest Hub', 'Chicago');

INSERT INTO customers (id, name, tier, branch_id) VALUES
  (1, 'Victor Sterling', 'Private', 1),
  (2, 'Sophia Morales', 'Premier', 2),
  (3, 'Liam Gallagher', 'Standard', 3),
  (4, 'Nora Lindqvist', 'Private', 1),
  (5, 'Tariq Mansoor', 'Standard', 2),
  (6, 'Kira Sato', 'Premier', 3);

INSERT INTO accounts (id, customer_id, account_type, balance, status, opened_at) VALUES
  (201, 1, 'checking', 142500.00, 'active', '2022-03-10'),
  (202, 1, 'savings', 410000.00, 'active', '2022-03-10'),
  (203, 2, 'checking', 58900.00, 'active', '2023-01-18'),
  (204, 3, 'checking', 4200.00, 'dormant', '2021-07-09'),
  (205, 4, 'checking', 289000.00, 'active', '2023-05-22'),
  (206, 5, 'savings', 12400.00, 'active', '2024-02-14'),
  (207, 6, 'checking', 91300.00, 'active', '2023-09-01');

INSERT INTO transactions (id, account_id, tx_type, amount, tx_date, channel, is_flagged) VALUES
  (1, 201, 'deposit', 25000.00, '2026-01-04', 'wire', false),
  (2, 201, 'withdrawal', 18000.00, '2026-01-11', 'wire', true),
  (3, 202, 'deposit', 50000.00, '2026-01-19', 'ach', false),
  (4, 203, 'deposit', 12000.00, '2026-02-02', 'ach', false),
  (5, 203, 'withdrawal', 3100.00, '2026-02-08', 'card', false),
  (6, 205, 'withdrawal', 74500.00, '2026-02-15', 'wire', true),
  (7, 205, 'withdrawal', 69000.00, '2026-02-16', 'wire', true),
  (8, 206, 'deposit', 2400.00, '2026-03-03', 'mobile', false),
  (9, 207, 'deposit', 15000.00, '2026-03-10', 'ach', false),
  (10, 207, 'withdrawal', 4200.00, '2026-03-22', 'card', false),
  (11, 201, 'deposit', 32000.00, '2026-03-29', 'wire', false);

INSERT INTO loans (id, customer_id, principal, interest_rate, status) VALUES
  (1, 1, 250000.00, 4.75, 'active'),
  (2, 3, 18000.00, 7.90, 'defaulted'),
  (3, 4, 500000.00, 4.25, 'active'),
  (4, 6, 45000.00, 5.50, 'paid');
`,
};

export const foodDeliveryDataset: DatasetDefinition = {
  slug: "food_delivery",
  name: "Food Delivery Operations",
  category: "Analytics",
  description:
    "Users, restaurants, dishes, orders, order items, delivery partners, and ratings for SLA, retention, and logistics analytics.",
  tables: [
    {
      name: "users",
      description: "Platform customers.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "name", type: "VARCHAR(100)" },
        { name: "city", type: "VARCHAR(60)" },
        { name: "joined_at", type: "DATE" },
      ],
    },
    {
      name: "restaurants",
      description: "Partner kitchens and cuisines.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "name", type: "VARCHAR(120)" },
        { name: "cuisine", type: "VARCHAR(50)" },
        { name: "city", type: "VARCHAR(60)" },
      ],
    },
    {
      name: "delivery_partners",
      description: "Couriers and vehicle types.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "name", type: "VARCHAR(100)" },
        { name: "vehicle_type", type: "VARCHAR(30)" },
      ],
    },
    {
      name: "orders",
      description: "Meal orders with delivery durations.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "user_id", type: "INT", foreignKey: { table: "users", column: "id" } },
        { name: "restaurant_id", type: "INT", foreignKey: { table: "restaurants", column: "id" } },
        { name: "partner_id", type: "INT", foreignKey: { table: "delivery_partners", column: "id" } },
        { name: "order_date", type: "DATE" },
        { name: "delivery_minutes", type: "INT" },
        { name: "total_amount", type: "NUMERIC(10,2)" },
        { name: "status", type: "VARCHAR(20)" },
      ],
    },
    {
      name: "order_items",
      description: "Ordered dishes and quantities.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "order_id", type: "INT", foreignKey: { table: "orders", column: "id" } },
        { name: "dish_name", type: "VARCHAR(100)" },
        { name: "quantity", type: "INT" },
        { name: "price", type: "NUMERIC(8,2)" },
      ],
    },
    {
      name: "ratings",
      description: "Customer restaurant ratings.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "order_id", type: "INT", foreignKey: { table: "orders", column: "id" } },
        { name: "score", type: "INT" },
      ],
    },
  ],
  pgSchemaSql: `
CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  city VARCHAR(60) NOT NULL,
  joined_at DATE NOT NULL
);
CREATE TABLE restaurants (
  id INTEGER PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  cuisine VARCHAR(50) NOT NULL,
  city VARCHAR(60) NOT NULL
);
CREATE TABLE delivery_partners (
  id INTEGER PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  vehicle_type VARCHAR(30) NOT NULL
);
CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  restaurant_id INTEGER NOT NULL REFERENCES restaurants(id),
  partner_id INTEGER REFERENCES delivery_partners(id),
  order_date DATE NOT NULL,
  delivery_minutes INTEGER NOT NULL,
  total_amount NUMERIC(10,2) NOT NULL,
  status VARCHAR(20) NOT NULL
);
CREATE TABLE order_items (
  id INTEGER PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id),
  dish_name VARCHAR(100) NOT NULL,
  quantity INTEGER NOT NULL,
  price NUMERIC(8,2) NOT NULL
);
CREATE TABLE ratings (
  id INTEGER PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id),
  score INTEGER NOT NULL
);
`,
  pgSeedSql: `
INSERT INTO users VALUES
  (1, 'Maya Patel', 'Austin', '2025-11-01'),
  (2, 'Samir Rao', 'Austin', '2025-11-15'),
  (3, 'Julia Ross', 'Seattle', '2025-12-02'),
  (4, 'Kevin Park', 'Seattle', '2026-01-05'),
  (5, 'Lina Gomez', 'Austin', '2026-01-20');

INSERT INTO restaurants VALUES
  (1, 'Saffron Kitchen', 'Indian', 'Austin'),
  (2, 'Koji Ramen Bar', 'Japanese', 'Seattle'),
  (3, 'Verde Tacos', 'Mexican', 'Austin'),
  (4, 'Napoli Woodfire', 'Italian', 'Seattle');

INSERT INTO delivery_partners VALUES
  (1, 'Carlos Vega', 'ebike'),
  (2, 'Nina Cho', 'scooter'),
  (3, 'Omar Hassan', 'car');

INSERT INTO orders VALUES
  (1, 1, 1, 1, '2026-01-10', 26, 42.50, 'delivered'),
  (2, 1, 3, 2, '2026-02-12', 31, 28.00, 'delivered'),
  (3, 2, 1, 1, '2026-01-18', 22, 36.00, 'delivered'),
  (4, 3, 2, 3, '2026-01-25', 38, 44.00, 'delivered'),
  (5, 3, 4, 3, '2026-02-19', 41, 52.00, 'delivered'),
  (6, 4, 2, 2, '2026-02-22', 29, 24.00, 'delivered'),
  (7, 5, 3, 1, '2026-03-04', 25, 31.50, 'delivered'),
  (8, 2, 3, 2, '2026-03-11', 49, 19.50, 'cancelled');

INSERT INTO order_items VALUES
  (1, 1, 'Butter Chicken Bowl', 2, 17.50),
  (2, 1, 'Garlic Naan', 2, 3.75),
  (3, 2, 'Birria Tacos', 2, 14.00),
  (4, 3, 'Paneer Tikka', 2, 18.00),
  (5, 4, 'Tonkotsu Ramen', 2, 22.00),
  (6, 5, 'Margherita Pizza', 2, 26.00),
  (7, 6, 'Tonkotsu Ramen', 1, 24.00),
  (8, 7, 'Birria Tacos', 2, 15.75),
  (9, 8, 'Guacamole & Chips', 1, 19.50);

INSERT INTO ratings VALUES
  (1, 1, 5), (2, 2, 4), (3, 3, 5), (4, 4, 4), (5, 5, 5), (6, 6, 4), (7, 7, 5);
`,
  mysqlSchemaSql: `
CREATE TABLE users (
  id INT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  city VARCHAR(60) NOT NULL,
  joined_at DATE NOT NULL
);
CREATE TABLE restaurants (
  id INT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  cuisine VARCHAR(50) NOT NULL,
  city VARCHAR(60) NOT NULL
);
CREATE TABLE delivery_partners (
  id INT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  vehicle_type VARCHAR(30) NOT NULL
);
CREATE TABLE orders (
  id INT PRIMARY KEY,
  user_id INT NOT NULL,
  restaurant_id INT NOT NULL,
  partner_id INT NULL,
  order_date DATE NOT NULL,
  delivery_minutes INT NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  status VARCHAR(20) NOT NULL,
  CONSTRAINT fk_fd_ord_usr FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_fd_ord_rest FOREIGN KEY (restaurant_id) REFERENCES restaurants(id),
  CONSTRAINT fk_fd_ord_part FOREIGN KEY (partner_id) REFERENCES delivery_partners(id)
);
CREATE TABLE order_items (
  id INT PRIMARY KEY,
  order_id INT NOT NULL,
  dish_name VARCHAR(100) NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(8,2) NOT NULL,
  CONSTRAINT fk_fd_oi_ord FOREIGN KEY (order_id) REFERENCES orders(id)
);
CREATE TABLE ratings (
  id INT PRIMARY KEY,
  order_id INT NOT NULL,
  score INT NOT NULL,
  CONSTRAINT fk_fd_rat_ord FOREIGN KEY (order_id) REFERENCES orders(id)
);
`,
  mysqlSeedSql: `
INSERT INTO users VALUES
  (1, 'Maya Patel', 'Austin', '2025-11-01'),
  (2, 'Samir Rao', 'Austin', '2025-11-15'),
  (3, 'Julia Ross', 'Seattle', '2025-12-02'),
  (4, 'Kevin Park', 'Seattle', '2026-01-05'),
  (5, 'Lina Gomez', 'Austin', '2026-01-20');

INSERT INTO restaurants VALUES
  (1, 'Saffron Kitchen', 'Indian', 'Austin'),
  (2, 'Koji Ramen Bar', 'Japanese', 'Seattle'),
  (3, 'Verde Tacos', 'Mexican', 'Austin'),
  (4, 'Napoli Woodfire', 'Italian', 'Seattle');

INSERT INTO delivery_partners VALUES
  (1, 'Carlos Vega', 'ebike'),
  (2, 'Nina Cho', 'scooter'),
  (3, 'Omar Hassan', 'car');

INSERT INTO orders VALUES
  (1, 1, 1, 1, '2026-01-10', 26, 42.50, 'delivered'),
  (2, 1, 3, 2, '2026-02-12', 31, 28.00, 'delivered'),
  (3, 2, 1, 1, '2026-01-18', 22, 36.00, 'delivered'),
  (4, 3, 2, 3, '2026-01-25', 38, 44.00, 'delivered'),
  (5, 3, 4, 3, '2026-02-19', 41, 52.00, 'delivered'),
  (6, 4, 2, 2, '2026-02-22', 29, 24.00, 'delivered'),
  (7, 5, 3, 1, '2026-03-04', 25, 31.50, 'delivered'),
  (8, 2, 3, 2, '2026-03-11', 49, 19.50, 'cancelled');

INSERT INTO order_items VALUES
  (1, 1, 'Butter Chicken Bowl', 2, 17.50),
  (2, 1, 'Garlic Naan', 2, 3.75),
  (3, 2, 'Birria Tacos', 2, 14.00),
  (4, 3, 'Paneer Tikka', 2, 18.00),
  (5, 4, 'Tonkotsu Ramen', 2, 22.00),
  (6, 5, 'Margherita Pizza', 2, 26.00),
  (7, 6, 'Tonkotsu Ramen', 1, 24.00),
  (8, 7, 'Birria Tacos', 2, 15.75),
  (9, 8, 'Guacamole & Chips', 1, 19.50);

INSERT INTO ratings VALUES
  (1, 1, 5), (2, 2, 4), (3, 3, 5), (4, 4, 4), (5, 5, 5), (6, 6, 4), (7, 7, 5);
`,
};

export const socialMediaDataset: DatasetDefinition = {
  slug: "social_media",
  name: "Social Network & Engagement",
  category: "Analytics",
  description:
    "Users, posts, comments, likes, and follower graphs for mutual-connection queries, viral engagement rates, and social metrics.",
  tables: [
    {
      name: "users",
      description: "Social platform user accounts.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "handle", type: "VARCHAR(50)" },
        { name: "country", type: "VARCHAR(50)" },
        { name: "verified", type: "BOOLEAN" },
      ],
    },
    {
      name: "posts",
      description: "Published user posts.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "user_id", type: "INT", foreignKey: { table: "users", column: "id" } },
        { name: "topic", type: "VARCHAR(50)" },
        { name: "views_count", type: "INT" },
        { name: "created_at", type: "DATE" },
      ],
    },
    {
      name: "comments",
      description: "User replies on posts.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "post_id", type: "INT", foreignKey: { table: "posts", column: "id" } },
        { name: "user_id", type: "INT", foreignKey: { table: "users", column: "id" } },
        { name: "body", type: "TEXT" },
      ],
    },
    {
      name: "likes",
      description: "Post likes.",
      columns: [
        { name: "user_id", type: "INT", isPrimaryKey: true, foreignKey: { table: "users", column: "id" } },
        { name: "post_id", type: "INT", isPrimaryKey: true, foreignKey: { table: "posts", column: "id" } },
      ],
    },
    {
      name: "followers",
      description: "Directed follow graph (follower -> followee).",
      columns: [
        { name: "follower_id", type: "INT", isPrimaryKey: true, foreignKey: { table: "users", column: "id" } },
        { name: "followee_id", type: "INT", isPrimaryKey: true, foreignKey: { table: "users", column: "id" } },
      ],
    },
  ],
  pgSchemaSql: `
CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  handle VARCHAR(50) UNIQUE NOT NULL,
  country VARCHAR(50) NOT NULL,
  verified BOOLEAN NOT NULL DEFAULT false
);
CREATE TABLE posts (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  topic VARCHAR(50) NOT NULL,
  views_count INTEGER NOT NULL,
  created_at DATE NOT NULL
);
CREATE TABLE comments (
  id INTEGER PRIMARY KEY,
  post_id INTEGER NOT NULL REFERENCES posts(id),
  user_id INTEGER NOT NULL REFERENCES users(id),
  body TEXT NOT NULL
);
CREATE TABLE likes (
  user_id INTEGER NOT NULL REFERENCES users(id),
  post_id INTEGER NOT NULL REFERENCES posts(id),
  PRIMARY KEY (user_id, post_id)
);
CREATE TABLE followers (
  follower_id INTEGER NOT NULL REFERENCES users(id),
  followee_id INTEGER NOT NULL REFERENCES users(id),
  PRIMARY KEY (follower_id, followee_id)
);
`,
  pgSeedSql: `
INSERT INTO users VALUES
  (1, 'ada_sql', 'UK', true),
  (2, 'linus_db', 'USA', true),
  (3, 'dev_maya', 'India', false),
  (4, 'query_bot', 'Germany', false),
  (5, 'data_leo', 'Canada', true);

INSERT INTO posts VALUES
  (10, 1, 'postgresql', 4200, '2026-01-12'),
  (11, 1, 'indexing', 3100, '2026-02-04'),
  (12, 2, 'mysql', 5800, '2026-02-14'),
  (13, 3, 'analytics', 1900, '2026-03-01'),
  (14, 5, 'windows', 2700, '2026-03-08');

INSERT INTO comments VALUES
  (1, 10, 2, 'Great breakdown of CTEs!'),
  (2, 10, 3, 'Bookmarking this.'),
  (3, 12, 1, 'Good point on InnoDB clustering.'),
  (4, 12, 5, 'Very clear example.'),
  (5, 14, 1, 'Window frames clicked for me.');

INSERT INTO likes VALUES
  (2, 10), (3, 10), (4, 10), (5, 10),
  (2, 11), (3, 11),
  (1, 12), (3, 12), (5, 12),
  (1, 13),
  (1, 14), (2, 14);

INSERT INTO followers VALUES
  (1, 2), (2, 1),
  (3, 1), (3, 2),
  (4, 1),
  (5, 1), (1, 5);
`,
  mysqlSchemaSql: `
CREATE TABLE users (
  id INT PRIMARY KEY,
  handle VARCHAR(50) UNIQUE NOT NULL,
  country VARCHAR(50) NOT NULL,
  verified BOOLEAN NOT NULL DEFAULT false
);
CREATE TABLE posts (
  id INT PRIMARY KEY,
  user_id INT NOT NULL,
  topic VARCHAR(50) NOT NULL,
  views_count INT NOT NULL,
  created_at DATE NOT NULL,
  CONSTRAINT fk_sm_post_usr FOREIGN KEY (user_id) REFERENCES users(id)
);
CREATE TABLE comments (
  id INT PRIMARY KEY,
  post_id INT NOT NULL,
  user_id INT NOT NULL,
  body TEXT NOT NULL,
  CONSTRAINT fk_sm_com_post FOREIGN KEY (post_id) REFERENCES posts(id),
  CONSTRAINT fk_sm_com_usr FOREIGN KEY (user_id) REFERENCES users(id)
);
CREATE TABLE likes (
  user_id INT NOT NULL,
  post_id INT NOT NULL,
  PRIMARY KEY (user_id, post_id),
  CONSTRAINT fk_sm_lik_usr FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_sm_lik_post FOREIGN KEY (post_id) REFERENCES posts(id)
);
CREATE TABLE followers (
  follower_id INT NOT NULL,
  followee_id INT NOT NULL,
  PRIMARY KEY (follower_id, followee_id),
  CONSTRAINT fk_sm_f1 FOREIGN KEY (follower_id) REFERENCES users(id),
  CONSTRAINT fk_sm_f2 FOREIGN KEY (followee_id) REFERENCES users(id)
);
`,
  mysqlSeedSql: `
INSERT INTO users VALUES
  (1, 'ada_sql', 'UK', true),
  (2, 'linus_db', 'USA', true),
  (3, 'dev_maya', 'India', false),
  (4, 'query_bot', 'Germany', false),
  (5, 'data_leo', 'Canada', true);

INSERT INTO posts VALUES
  (10, 1, 'postgresql', 4200, '2026-01-12'),
  (11, 1, 'indexing', 3100, '2026-02-04'),
  (12, 2, 'mysql', 5800, '2026-02-14'),
  (13, 3, 'analytics', 1900, '2026-03-01'),
  (14, 5, 'windows', 2700, '2026-03-08');

INSERT INTO comments VALUES
  (1, 10, 2, 'Great breakdown of CTEs!'),
  (2, 10, 3, 'Bookmarking this.'),
  (3, 12, 1, 'Good point on InnoDB clustering.'),
  (4, 12, 5, 'Very clear example.'),
  (5, 14, 1, 'Window frames clicked for me.');

INSERT INTO likes VALUES
  (2, 10), (3, 10), (4, 10), (5, 10),
  (2, 11), (3, 11),
  (1, 12), (3, 12), (5, 12),
  (1, 13),
  (1, 14), (2, 14);

INSERT INTO followers VALUES
  (1, 2), (2, 1),
  (3, 1), (3, 2),
  (4, 1),
  (5, 1), (1, 5);
`,
};

export const ottStreamingDataset: DatasetDefinition = {
  slug: "ott_streaming",
  name: "OTT Streaming & MRR",
  category: "Analytics",
  description:
    "Users, movies, genres, watch history, subscriptions, and payments for calculating MRR, churn, watch hours, and popular genres.",
  tables: [
    {
      name: "users",
      description: "Streaming subscribers.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "name", type: "VARCHAR(100)" },
        { name: "country", type: "VARCHAR(50)" },
      ],
    },
    {
      name: "genres",
      description: "Content genres.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "name", type: "VARCHAR(50)" },
      ],
    },
    {
      name: "movies",
      description: "Catalog titles and runtimes.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "title", type: "VARCHAR(120)" },
        { name: "genre_id", type: "INT", foreignKey: { table: "genres", column: "id" } },
        { name: "runtime_minutes", type: "INT" },
      ],
    },
    {
      name: "watch_history",
      description: "User viewing sessions.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "user_id", type: "INT", foreignKey: { table: "users", column: "id" } },
        { name: "movie_id", type: "INT", foreignKey: { table: "movies", column: "id" } },
        { name: "minutes_watched", type: "INT" },
        { name: "watched_date", type: "DATE" },
      ],
    },
    {
      name: "subscriptions",
      description: "Active and churned subscription plans.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "user_id", type: "INT", foreignKey: { table: "users", column: "id" } },
        { name: "plan_name", type: "VARCHAR(30)" },
        { name: "monthly_price", type: "NUMERIC(8,2)" },
        { name: "status", type: "VARCHAR(20)" },
      ],
    },
    {
      name: "payments",
      description: "Monthly billing transactions.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "subscription_id", type: "INT", foreignKey: { table: "subscriptions", column: "id" } },
        { name: "amount", type: "NUMERIC(8,2)" },
        { name: "billing_month", type: "VARCHAR(7)" },
      ],
    },
  ],
  pgSchemaSql: `
CREATE TABLE users (id INTEGER PRIMARY KEY, name VARCHAR(100) NOT NULL, country VARCHAR(50) NOT NULL);
CREATE TABLE genres (id INTEGER PRIMARY KEY, name VARCHAR(50) NOT NULL);
CREATE TABLE movies (id INTEGER PRIMARY KEY, title VARCHAR(120) NOT NULL, genre_id INTEGER NOT NULL REFERENCES genres(id), runtime_minutes INTEGER NOT NULL);
CREATE TABLE watch_history (id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), movie_id INTEGER NOT NULL REFERENCES movies(id), minutes_watched INTEGER NOT NULL, watched_date DATE NOT NULL);
CREATE TABLE subscriptions (id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), plan_name VARCHAR(30) NOT NULL, monthly_price NUMERIC(8,2) NOT NULL, status VARCHAR(20) NOT NULL);
CREATE TABLE payments (id INTEGER PRIMARY KEY, subscription_id INTEGER NOT NULL REFERENCES subscriptions(id), amount NUMERIC(8,2) NOT NULL, billing_month VARCHAR(7) NOT NULL);
`,
  pgSeedSql: `
INSERT INTO users VALUES (1,'Aria Vance','USA'),(2,'Ben Carter','UK'),(3,'Celine Wu','Canada'),(4,'David Kim','USA'),(5,'Elena Popov','Germany');
INSERT INTO genres VALUES (1,'Sci-Fi'),(2,'Thriller'),(3,'Documentary');
INSERT INTO movies VALUES (1,'Orbital Zero',1,128),(2,'Signal Lost',2,104),(3,'Deep Code',3,92),(4,'Neon Horizon',1,140);
INSERT INTO watch_history VALUES
  (1,1,1,128,'2026-01-10'),(2,1,4,140,'2026-01-18'),(3,2,2,104,'2026-01-22'),
  (4,3,1,120,'2026-02-04'),(5,3,3,92,'2026-02-11'),(6,4,4,85,'2026-02-19'),
  (7,5,1,128,'2026-03-02'),(8,2,1,128,'2026-03-09');
INSERT INTO subscriptions VALUES
  (1,1,'Ultra',19.99,'active'),(2,2,'Standard',14.99,'active'),(3,3,'Ultra',19.99,'churned'),(4,4,'Basic',9.99,'active'),(5,5,'Standard',14.99,'churned');
INSERT INTO payments VALUES
  (1,1,19.99,'2026-01'),(2,1,19.99,'2026-02'),(3,2,14.99,'2026-01'),(4,2,14.99,'2026-02'),(5,3,19.99,'2026-01'),(6,4,9.99,'2026-02'),(7,5,14.99,'2026-01');
`,
  mysqlSchemaSql: `
CREATE TABLE users (id INT PRIMARY KEY, name VARCHAR(100) NOT NULL, country VARCHAR(50) NOT NULL);
CREATE TABLE genres (id INT PRIMARY KEY, name VARCHAR(50) NOT NULL);
CREATE TABLE movies (id INT PRIMARY KEY, title VARCHAR(120) NOT NULL, genre_id INT NOT NULL, runtime_minutes INT NOT NULL, CONSTRAINT fk_ott_m_g FOREIGN KEY (genre_id) REFERENCES genres(id));
CREATE TABLE watch_history (id INT PRIMARY KEY, user_id INT NOT NULL, movie_id INT NOT NULL, minutes_watched INT NOT NULL, watched_date DATE NOT NULL, CONSTRAINT fk_ott_w_u FOREIGN KEY (user_id) REFERENCES users(id), CONSTRAINT fk_ott_w_m FOREIGN KEY (movie_id) REFERENCES movies(id));
CREATE TABLE subscriptions (id INT PRIMARY KEY, user_id INT NOT NULL, plan_name VARCHAR(30) NOT NULL, monthly_price DECIMAL(8,2) NOT NULL, status VARCHAR(20) NOT NULL, CONSTRAINT fk_ott_s_u FOREIGN KEY (user_id) REFERENCES users(id));
CREATE TABLE payments (id INT PRIMARY KEY, subscription_id INT NOT NULL, amount DECIMAL(8,2) NOT NULL, billing_month VARCHAR(7) NOT NULL, CONSTRAINT fk_ott_p_s FOREIGN KEY (subscription_id) REFERENCES subscriptions(id));
`,
  mysqlSeedSql: `
INSERT INTO users VALUES (1,'Aria Vance','USA'),(2,'Ben Carter','UK'),(3,'Celine Wu','Canada'),(4,'David Kim','USA'),(5,'Elena Popov','Germany');
INSERT INTO genres VALUES (1,'Sci-Fi'),(2,'Thriller'),(3,'Documentary');
INSERT INTO movies VALUES (1,'Orbital Zero',1,128),(2,'Signal Lost',2,104),(3,'Deep Code',3,92),(4,'Neon Horizon',1,140);
INSERT INTO watch_history VALUES
  (1,1,1,128,'2026-01-10'),(2,1,4,140,'2026-01-18'),(3,2,2,104,'2026-01-22'),
  (4,3,1,120,'2026-02-04'),(5,3,3,92,'2026-02-11'),(6,4,4,85,'2026-02-19'),
  (7,5,1,128,'2026-03-02'),(8,2,1,128,'2026-03-09');
INSERT INTO subscriptions VALUES
  (1,1,'Ultra',19.99,'active'),(2,2,'Standard',14.99,'active'),(3,3,'Ultra',19.99,'churned'),(4,4,'Basic',9.99,'active'),(5,5,'Standard',14.99,'churned');
INSERT INTO payments VALUES
  (1,1,19.99,'2026-01'),(2,1,19.99,'2026-02'),(3,2,14.99,'2026-01'),(4,2,14.99,'2026-02'),(5,3,19.99,'2026-01'),(6,4,9.99,'2026-02'),(7,5,14.99,'2026-01');
`,
};
