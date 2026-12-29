import type { DatasetDefinition } from "./types";

export const companyHrDataset: DatasetDefinition = {
  slug: "company_hr",
  name: "Company HR & Payroll",
  category: "Learning",
  description:
    "Employees, departments, compensation history, attendance logs, and performance reviews for practicing fundamentals, joins, grouping, and window rankings.",
  tables: [
    {
      name: "departments",
      description: "Company business units and annual budgets.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "name", type: "VARCHAR(100)" },
        { name: "location", type: "VARCHAR(100)" },
        { name: "budget", type: "NUMERIC(12,2)" },
      ],
    },
    {
      name: "employees",
      description: "Employee directory with manager hierarchy and current salary.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "name", type: "VARCHAR(100)" },
        { name: "email", type: "VARCHAR(150)" },
        { name: "department_id", type: "INT", foreignKey: { table: "departments", column: "id" } },
        { name: "manager_id", type: "INT", foreignKey: { table: "employees", column: "id" } },
        { name: "role_title", type: "VARCHAR(100)" },
        { name: "salary", type: "INT" },
        { name: "hire_date", type: "DATE" },
        { name: "status", type: "VARCHAR(20)" },
      ],
    },
    {
      name: "salaries",
      description: "Historical compensation snapshots by effective year.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "employee_id", type: "INT", foreignKey: { table: "employees", column: "id" } },
        { name: "amount", type: "INT" },
        { name: "bonus", type: "INT" },
        { name: "effective_date", type: "DATE" },
      ],
    },
    {
      name: "attendance",
      description: "Daily check-in logs for tracking consecutive streaks and remote/onsite hours.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "employee_id", type: "INT", foreignKey: { table: "employees", column: "id" } },
        { name: "work_date", type: "DATE" },
        { name: "hours_worked", type: "NUMERIC(4,1)" },
        { name: "work_mode", type: "VARCHAR(20)" },
      ],
    },
    {
      name: "performance_reviews",
      description: "Quarterly performance scores (1 to 5).",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "employee_id", type: "INT", foreignKey: { table: "employees", column: "id" } },
        { name: "review_quarter", type: "VARCHAR(10)" },
        { name: "score", type: "NUMERIC(3,1)" },
        { name: "reviewer_id", type: "INT", foreignKey: { table: "employees", column: "id" } },
      ],
    },
  ],
  pgSchemaSql: `
CREATE TABLE departments (
  id INTEGER PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  location VARCHAR(100) NOT NULL,
  budget NUMERIC(12,2) NOT NULL
);

CREATE TABLE employees (
  id INTEGER PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  department_id INTEGER REFERENCES departments(id),
  manager_id INTEGER REFERENCES employees(id),
  role_title VARCHAR(100) NOT NULL,
  salary INTEGER NOT NULL,
  hire_date DATE NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'active'
);

CREATE TABLE salaries (
  id INTEGER PRIMARY KEY,
  employee_id INTEGER NOT NULL REFERENCES employees(id),
  amount INTEGER NOT NULL,
  bonus INTEGER NOT NULL DEFAULT 0,
  effective_date DATE NOT NULL
);

CREATE TABLE attendance (
  id INTEGER PRIMARY KEY,
  employee_id INTEGER NOT NULL REFERENCES employees(id),
  work_date DATE NOT NULL,
  hours_worked NUMERIC(4,1) NOT NULL,
  work_mode VARCHAR(20) NOT NULL
);

CREATE TABLE performance_reviews (
  id INTEGER PRIMARY KEY,
  employee_id INTEGER NOT NULL REFERENCES employees(id),
  review_quarter VARCHAR(10) NOT NULL,
  score NUMERIC(3,1) NOT NULL,
  reviewer_id INTEGER REFERENCES employees(id)
);
`,
  pgSeedSql: `
INSERT INTO departments (id, name, location, budget) VALUES
  (1, 'Engineering', 'San Francisco', 1850000.00),
  (2, 'Product', 'New York', 780000.00),
  (3, 'Data Science', 'San Francisco', 920000.00),
  (4, 'Sales', 'Chicago', 640000.00),
  (5, 'Support', 'Austin', 410000.00),
  (6, 'Research', 'Boston', 300000.00);

INSERT INTO employees (id, name, email, department_id, manager_id, role_title, salary, hire_date, status) VALUES
  (1, 'Elena Vance', 'elena.vance@acme.io', 1, NULL, 'VP Engineering', 185000, '2020-02-10', 'active'),
  (2, 'Marcus Chen', 'marcus.chen@acme.io', 1, 1, 'Staff Engineer', 155000, '2021-04-15', 'active'),
  (3, 'Priya Nair', 'priya.nair@acme.io', 1, 1, 'Senior Engineer', 135000, '2022-01-20', 'active'),
  (4, 'Liam OConnor', 'liam.oconnor@acme.io', 1, 2, 'Backend Engineer', 112000, '2023-06-01', 'active'),
  (5, 'Sofia Rodriguez', 'sofia.rodriguez@acme.io', 2, NULL, 'Head of Product', 162000, '2020-08-12', 'active'),
  (6, 'Noah Kim', 'noah.kim@acme.io', 2, 5, 'Senior PM', 128000, '2022-03-14', 'active'),
  (7, 'Hannah Brooks', 'hannah.brooks@acme.io', 2, 5, 'Product Designer', 105000, '2023-09-18', 'active'),
  (8, 'Aarav Patel', 'aarav.patel@acme.io', 3, NULL, 'Lead Data Scientist', 168000, '2021-01-11', 'active'),
  (9, 'Chloe Dubois', 'chloe.dubois@acme.io', 3, 8, 'Analytics Engineer', 124000, '2022-11-02', 'active'),
  (10, 'Daniel Wright', 'daniel.wright@acme.io', 3, 8, 'Data Analyst', 96000, '2024-02-05', 'active'),
  (11, 'Maya Lin', 'maya.lin@acme.io', 4, NULL, 'Sales Director', 145000, '2020-10-01', 'active'),
  (12, 'Ethan Cooper', 'ethan.cooper@acme.io', 4, 11, 'Account Executive', 152000, '2022-05-19', 'active'),
  (13, 'Zara Ahmed', 'zara.ahmed@acme.io', 4, 11, 'SDR', 68000, '2024-04-01', 'departed'),
  (14, 'Lucas Meyer', 'lucas.meyer@acme.io', 5, NULL, 'Support Lead', 82000, '2021-07-22', 'active'),
  (15, 'Olivia Foster', 'olivia.foster@acme.io', 5, 14, 'Support Specialist', 54000, '2023-11-10', 'active'),
  (16, 'Owen Grant', 'owen.grant@acme.io', 5, 14, 'Support Specialist', 48000, '2024-06-15', 'departed'),
  (17, 'Nadia Volkov', 'nadia.volkov@acme.io', NULL, 1, 'Security Advisor', 140000, '2024-01-08', 'active');

INSERT INTO salaries (id, employee_id, amount, bonus, effective_date) VALUES
  (1, 1, 165000, 18000, '2023-01-01'),
  (2, 1, 185000, 22000, '2025-01-01'),
  (3, 2, 140000, 12000, '2023-01-01'),
  (4, 2, 155000, 15000, '2025-01-01'),
  (5, 3, 120000, 10000, '2023-01-01'),
  (6, 3, 135000, 12000, '2025-01-01'),
  (7, 4, 112000, 8000, '2024-01-01'),
  (8, 5, 150000, 15000, '2023-01-01'),
  (9, 5, 162000, 18000, '2025-01-01'),
  (10, 8, 152000, 14000, '2023-01-01'),
  (11, 8, 168000, 19000, '2025-01-01'),
  (12, 12, 130000, 28000, '2024-01-01'),
  (13, 12, 152000, 32000, '2025-01-01'),
  (14, 15, 54000, 2000, '2024-01-01');

INSERT INTO attendance (id, employee_id, work_date, hours_worked, work_mode) VALUES
  (1, 2, '2026-01-05', 8.5, 'onsite'),
  (2, 2, '2026-01-06', 8.0, 'onsite'),
  (3, 2, '2026-01-07', 9.0, 'remote'),
  (4, 2, '2026-01-08', 8.0, 'onsite'),
  (5, 3, '2026-01-05', 7.5, 'remote'),
  (6, 3, '2026-01-06', 8.0, 'remote'),
  (7, 3, '2026-01-08', 8.5, 'onsite'),
  (8, 8, '2026-01-05', 9.0, 'onsite'),
  (9, 8, '2026-01-06', 8.5, 'onsite'),
  (10, 8, '2026-01-07', 8.0, 'onsite'),
  (11, 15, '2026-01-05', 8.0, 'remote'),
  (12, 15, '2026-01-07', 7.5, 'remote');

INSERT INTO performance_reviews (id, employee_id, review_quarter, score, reviewer_id) VALUES
  (1, 2, '2025-Q4', 4.8, 1),
  (2, 3, '2025-Q4', 4.5, 1),
  (3, 4, '2025-Q4', 4.1, 2),
  (4, 6, '2025-Q4', 4.6, 5),
  (5, 7, '2025-Q4', 4.2, 5),
  (6, 9, '2025-Q4', 4.7, 8),
  (7, 10, '2025-Q4', 3.9, 8),
  (8, 12, '2025-Q4', 4.9, 11),
  (9, 15, '2025-Q4', 4.0, 14),
  (10, 16, '2025-Q4', 2.8, 14);
`,
  mysqlSchemaSql: `
CREATE TABLE departments (
  id INT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  location VARCHAR(100) NOT NULL,
  budget DECIMAL(12,2) NOT NULL
);

CREATE TABLE employees (
  id INT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  department_id INT NULL,
  manager_id INT NULL,
  role_title VARCHAR(100) NOT NULL,
  salary INT NOT NULL,
  hire_date DATE NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  CONSTRAINT fk_emp_dept FOREIGN KEY (department_id) REFERENCES departments(id),
  CONSTRAINT fk_emp_mgr FOREIGN KEY (manager_id) REFERENCES employees(id)
);

CREATE TABLE salaries (
  id INT PRIMARY KEY,
  employee_id INT NOT NULL,
  amount INT NOT NULL,
  bonus INT NOT NULL DEFAULT 0,
  effective_date DATE NOT NULL,
  CONSTRAINT fk_sal_emp FOREIGN KEY (employee_id) REFERENCES employees(id)
);

CREATE TABLE attendance (
  id INT PRIMARY KEY,
  employee_id INT NOT NULL,
  work_date DATE NOT NULL,
  hours_worked DECIMAL(4,1) NOT NULL,
  work_mode VARCHAR(20) NOT NULL,
  CONSTRAINT fk_att_emp FOREIGN KEY (employee_id) REFERENCES employees(id)
);

CREATE TABLE performance_reviews (
  id INT PRIMARY KEY,
  employee_id INT NOT NULL,
  review_quarter VARCHAR(10) NOT NULL,
  score DECIMAL(3,1) NOT NULL,
  reviewer_id INT NULL,
  CONSTRAINT fk_rev_emp FOREIGN KEY (employee_id) REFERENCES employees(id),
  CONSTRAINT fk_rev_rev FOREIGN KEY (reviewer_id) REFERENCES employees(id)
);
`,
  mysqlSeedSql: `
INSERT INTO departments (id, name, location, budget) VALUES
  (1, 'Engineering', 'San Francisco', 1850000.00),
  (2, 'Product', 'New York', 780000.00),
  (3, 'Data Science', 'San Francisco', 920000.00),
  (4, 'Sales', 'Chicago', 640000.00),
  (5, 'Support', 'Austin', 410000.00),
  (6, 'Research', 'Boston', 300000.00);

INSERT INTO employees (id, name, email, department_id, manager_id, role_title, salary, hire_date, status) VALUES
  (1, 'Elena Vance', 'elena.vance@acme.io', 1, NULL, 'VP Engineering', 185000, '2020-02-10', 'active'),
  (2, 'Marcus Chen', 'marcus.chen@acme.io', 1, 1, 'Staff Engineer', 155000, '2021-04-15', 'active'),
  (3, 'Priya Nair', 'priya.nair@acme.io', 1, 1, 'Senior Engineer', 135000, '2022-01-20', 'active'),
  (4, 'Liam OConnor', 'liam.oconnor@acme.io', 1, 2, 'Backend Engineer', 112000, '2023-06-01', 'active'),
  (5, 'Sofia Rodriguez', 'sofia.rodriguez@acme.io', 2, NULL, 'Head of Product', 162000, '2020-08-12', 'active'),
  (6, 'Noah Kim', 'noah.kim@acme.io', 2, 5, 'Senior PM', 128000, '2022-03-14', 'active'),
  (7, 'Hannah Brooks', 'hannah.brooks@acme.io', 2, 5, 'Product Designer', 105000, '2023-09-18', 'active'),
  (8, 'Aarav Patel', 'aarav.patel@acme.io', 3, NULL, 'Lead Data Scientist', 168000, '2021-01-11', 'active'),
  (9, 'Chloe Dubois', 'chloe.dubois@acme.io', 3, 8, 'Analytics Engineer', 124000, '2022-11-02', 'active'),
  (10, 'Daniel Wright', 'daniel.wright@acme.io', 3, 8, 'Data Analyst', 96000, '2024-02-05', 'active'),
  (11, 'Maya Lin', 'maya.lin@acme.io', 4, NULL, 'Sales Director', 145000, '2020-10-01', 'active'),
  (12, 'Ethan Cooper', 'ethan.cooper@acme.io', 4, 11, 'Account Executive', 152000, '2022-05-19', 'active'),
  (13, 'Zara Ahmed', 'zara.ahmed@acme.io', 4, 11, 'SDR', 68000, '2024-04-01', 'departed'),
  (14, 'Lucas Meyer', 'lucas.meyer@acme.io', 5, NULL, 'Support Lead', 82000, '2021-07-22', 'active'),
  (15, 'Olivia Foster', 'olivia.foster@acme.io', 5, 14, 'Support Specialist', 54000, '2023-11-10', 'active'),
  (16, 'Owen Grant', 'owen.grant@acme.io', 5, 14, 'Support Specialist', 48000, '2024-06-15', 'departed'),
  (17, 'Nadia Volkov', 'nadia.volkov@acme.io', NULL, 1, 'Security Advisor', 140000, '2024-01-08', 'active');

INSERT INTO salaries (id, employee_id, amount, bonus, effective_date) VALUES
  (1, 1, 165000, 18000, '2023-01-01'),
  (2, 1, 185000, 22000, '2025-01-01'),
  (3, 2, 140000, 12000, '2023-01-01'),
  (4, 2, 155000, 15000, '2025-01-01'),
  (5, 3, 120000, 10000, '2023-01-01'),
  (6, 3, 135000, 12000, '2025-01-01'),
  (7, 4, 112000, 8000, '2024-01-01'),
  (8, 5, 150000, 15000, '2023-01-01'),
  (9, 5, 162000, 18000, '2025-01-01'),
  (10, 8, 152000, 14000, '2023-01-01'),
  (11, 8, 168000, 19000, '2025-01-01'),
  (12, 12, 130000, 28000, '2024-01-01'),
  (13, 12, 152000, 32000, '2025-01-01'),
  (14, 15, 54000, 2000, '2024-01-01');

INSERT INTO attendance (id, employee_id, work_date, hours_worked, work_mode) VALUES
  (1, 2, '2026-01-05', 8.5, 'onsite'),
  (2, 2, '2026-01-06', 8.0, 'onsite'),
  (3, 2, '2026-01-07', 9.0, 'remote'),
  (4, 2, '2026-01-08', 8.0, 'onsite'),
  (5, 3, '2026-01-05', 7.5, 'remote'),
  (6, 3, '2026-01-06', 8.0, 'remote'),
  (7, 3, '2026-01-08', 8.5, 'onsite'),
  (8, 8, '2026-01-05', 9.0, 'onsite'),
  (9, 8, '2026-01-06', 8.5, 'onsite'),
  (10, 8, '2026-01-07', 8.0, 'onsite'),
  (11, 15, '2026-01-05', 8.0, 'remote'),
  (12, 15, '2026-01-07', 7.5, 'remote');

INSERT INTO performance_reviews (id, employee_id, review_quarter, score, reviewer_id) VALUES
  (1, 2, '2025-Q4', 4.8, 1),
  (2, 3, '2025-Q4', 4.5, 1),
  (3, 4, '2025-Q4', 4.1, 2),
  (4, 6, '2025-Q4', 4.6, 5),
  (5, 7, '2025-Q4', 4.2, 5),
  (6, 9, '2025-Q4', 4.7, 8),
  (7, 10, '2025-Q4', 3.9, 8),
  (8, 12, '2025-Q4', 4.9, 11),
  (9, 15, '2025-Q4', 4.0, 14),
  (10, 16, '2025-Q4', 2.8, 14);
`,
};

export const ecommerceDataset: DatasetDefinition = {
  slug: "ecommerce",
  name: "E-Commerce Analytics",
  category: "Analytics",
  description:
    "Full online retail store schema with customers, categories, products, orders, order items, payments, and product reviews.",
  tables: [
    {
      name: "customers",
      description: "Registered customer accounts and acquisition segments.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "name", type: "VARCHAR(100)" },
        { name: "email", type: "VARCHAR(150)" },
        { name: "city", type: "VARCHAR(80)" },
        { name: "country", type: "VARCHAR(80)" },
        { name: "segment", type: "VARCHAR(40)" },
        { name: "signup_date", type: "DATE" },
      ],
    },
    {
      name: "categories",
      description: "Product catalog categories.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "name", type: "VARCHAR(80)" },
      ],
    },
    {
      name: "products",
      description: "Sellable SKUs with pricing and inventory.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "name", type: "VARCHAR(120)" },
        { name: "category_id", type: "INT", foreignKey: { table: "categories", column: "id" } },
        { name: "price", type: "NUMERIC(10,2)" },
        { name: "stock_qty", type: "INT" },
      ],
    },
    {
      name: "orders",
      description: "Customer purchase headers and order status.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "customer_id", type: "INT", foreignKey: { table: "customers", column: "id" } },
        { name: "order_date", type: "DATE" },
        { name: "status", type: "VARCHAR(30)" },
        { name: "total_amount", type: "NUMERIC(10,2)" },
      ],
    },
    {
      name: "order_items",
      description: "Line items for each order.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "order_id", type: "INT", foreignKey: { table: "orders", column: "id" } },
        { name: "product_id", type: "INT", foreignKey: { table: "products", column: "id" } },
        { name: "quantity", type: "INT" },
        { name: "unit_price", type: "NUMERIC(10,2)" },
      ],
    },
    {
      name: "payments",
      description: "Payment settlement records.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "order_id", type: "INT", foreignKey: { table: "orders", column: "id" } },
        { name: "method", type: "VARCHAR(40)" },
        { name: "amount", type: "NUMERIC(10,2)" },
        { name: "paid_at", type: "DATE" },
      ],
    },
    {
      name: "reviews",
      description: "Customer product ratings (1-5).",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "product_id", type: "INT", foreignKey: { table: "products", column: "id" } },
        { name: "customer_id", type: "INT", foreignKey: { table: "customers", column: "id" } },
        { name: "rating", type: "INT" },
        { name: "comment", type: "TEXT" },
      ],
    },
  ],
  pgSchemaSql: `
CREATE TABLE customers (
  id INTEGER PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  city VARCHAR(80) NOT NULL,
  country VARCHAR(80) NOT NULL,
  segment VARCHAR(40) NOT NULL,
  signup_date DATE NOT NULL
);

CREATE TABLE categories (
  id INTEGER PRIMARY KEY,
  name VARCHAR(80) NOT NULL
);

CREATE TABLE products (
  id INTEGER PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  category_id INTEGER NOT NULL REFERENCES categories(id),
  price NUMERIC(10,2) NOT NULL,
  stock_qty INTEGER NOT NULL
);

CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  order_date DATE NOT NULL,
  status VARCHAR(30) NOT NULL,
  total_amount NUMERIC(10,2) NOT NULL
);

CREATE TABLE order_items (
  id INTEGER PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id),
  product_id INTEGER NOT NULL REFERENCES products(id),
  quantity INTEGER NOT NULL,
  unit_price NUMERIC(10,2) NOT NULL
);

CREATE TABLE payments (
  id INTEGER PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id),
  method VARCHAR(40) NOT NULL,
  amount NUMERIC(10,2) NOT NULL,
  paid_at DATE NOT NULL
);

CREATE TABLE reviews (
  id INTEGER PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id),
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  rating INTEGER NOT NULL,
  comment TEXT
);
`,
  pgSeedSql: `
INSERT INTO customers (id, name, email, city, country, segment, signup_date) VALUES
  (1, 'Alice Mercer', 'alice@shopper.io', 'Seattle', 'USA', 'Enterprise', '2025-01-12'),
  (2, 'Bruno Silva', 'bruno@shopper.io', 'Austin', 'USA', 'Mid-Market', '2025-02-19'),
  (3, 'Clara Jensen', 'clara@shopper.io', 'Toronto', 'Canada', 'Enterprise', '2025-03-04'),
  (4, 'Devon Brooks', 'devon@shopper.io', 'London', 'UK', 'Startup', '2025-04-15'),
  (5, 'Eva Novak', 'eva@shopper.io', 'Berlin', 'Germany', 'Mid-Market', '2025-05-21'),
  (6, 'Farid Khan', 'farid@shopper.io', 'New York', 'USA', 'Enterprise', '2025-06-10'),
  (7, 'Grace Park', 'grace@shopper.io', 'San Jose', 'USA', 'Startup', '2025-08-03'),
  (8, 'Hugo Martin', 'hugo@shopper.io', 'Paris', 'France', 'Startup', '2025-09-17');

INSERT INTO categories (id, name) VALUES
  (1, 'Electronics'),
  (2, 'Peripherals'),
  (3, 'Furniture'),
  (4, 'Audio');

INSERT INTO products (id, name, category_id, price, stock_qty) VALUES
  (1, 'ProBook 14 Laptop', 1, 1299.00, 18),
  (2, 'UltraWide 34 Monitor', 1, 699.00, 24),
  (3, 'MechKey TKL Keyboard', 2, 149.00, 62),
  (4, 'Precision Mouse X', 2, 89.00, 80),
  (5, 'ErgoLift Standing Desk', 3, 549.00, 12),
  (6, 'Studio ANC Headphones', 4, 299.00, 35),
  (7, 'USB-C Dock Hub', 2, 119.00, 44),
  (8, 'Acoustic Desk Mat', 3, 39.00, 95);

INSERT INTO orders (id, customer_id, order_date, status, total_amount) VALUES
  (101, 1, '2026-01-08', 'completed', 1448.00),
  (102, 2, '2026-01-14', 'completed', 788.00),
  (103, 3, '2026-01-22', 'completed', 1598.00),
  (104, 1, '2026-02-05', 'completed', 549.00),
  (105, 4, '2026-02-11', 'cancelled', 299.00),
  (106, 5, '2026-02-18', 'completed', 699.00),
  (107, 6, '2026-02-26', 'completed', 1848.00),
  (108, 3, '2026-03-04', 'completed', 418.00),
  (109, 2, '2026-03-11', 'pending', 149.00),
  (110, 6, '2026-03-19', 'completed', 299.00),
  (111, 7, '2026-03-25', 'completed', 208.00),
  (112, 1, '2026-04-02', 'completed', 299.00);

INSERT INTO order_items (id, order_id, product_id, quantity, unit_price) VALUES
  (1, 101, 1, 1, 1299.00),
  (2, 101, 3, 1, 149.00),
  (3, 102, 2, 1, 699.00),
  (4, 102, 4, 1, 89.00),
  (5, 103, 1, 1, 1299.00),
  (6, 103, 6, 1, 299.00),
  (7, 104, 5, 1, 549.00),
  (8, 105, 6, 1, 299.00),
  (9, 106, 2, 1, 699.00),
  (10, 107, 1, 1, 1299.00),
  (11, 107, 5, 1, 549.00),
  (12, 108, 6, 1, 299.00),
  (13, 108, 7, 1, 119.00),
  (14, 109, 3, 1, 149.00),
  (15, 110, 6, 1, 299.00),
  (16, 111, 3, 1, 149.00),
  (17, 111, 8, 1, 39.00),
  (18, 112, 6, 1, 299.00);

INSERT INTO payments (id, order_id, method, amount, paid_at) VALUES
  (1, 101, 'card', 1448.00, '2026-01-08'),
  (2, 102, 'card', 788.00, '2026-01-14'),
  (3, 103, 'wire', 1598.00, '2026-01-22'),
  (4, 104, 'card', 549.00, '2026-02-05'),
  (5, 106, 'paypal', 699.00, '2026-02-18'),
  (6, 107, 'wire', 1848.00, '2026-02-26'),
  (7, 108, 'card', 418.00, '2026-03-04'),
  (8, 110, 'card', 299.00, '2026-03-19'),
  (9, 111, 'paypal', 208.00, '2026-03-25'),
  (10, 112, 'card', 299.00, '2026-04-02');

INSERT INTO reviews (id, product_id, customer_id, rating, comment) VALUES
  (1, 1, 1, 5, 'Fast build quality and silent cooling.'),
  (2, 1, 3, 4, 'Great laptop for coding.'),
  (3, 2, 2, 5, 'Sharp ultrawide panel.'),
  (4, 3, 1, 5, 'Tactile switches feel crisp.'),
  (5, 5, 6, 4, 'Solid motor on the standing desk.'),
  (6, 6, 3, 5, 'Noise cancellation blocks office noise.'),
  (7, 6, 6, 4, NULL),
  (8, 7, 3, 3, 'Runs warm under full load.');
`,
  mysqlSchemaSql: `
CREATE TABLE customers (
  id INT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  city VARCHAR(80) NOT NULL,
  country VARCHAR(80) NOT NULL,
  segment VARCHAR(40) NOT NULL,
  signup_date DATE NOT NULL
);

CREATE TABLE categories (
  id INT PRIMARY KEY,
  name VARCHAR(80) NOT NULL
);

CREATE TABLE products (
  id INT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  category_id INT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  stock_qty INT NOT NULL,
  CONSTRAINT fk_prod_cat FOREIGN KEY (category_id) REFERENCES categories(id)
);

CREATE TABLE orders (
  id INT PRIMARY KEY,
  customer_id INT NOT NULL,
  order_date DATE NOT NULL,
  status VARCHAR(30) NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  CONSTRAINT fk_ord_cust FOREIGN KEY (customer_id) REFERENCES customers(id)
);

CREATE TABLE order_items (
  id INT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  CONSTRAINT fk_oi_ord FOREIGN KEY (order_id) REFERENCES orders(id),
  CONSTRAINT fk_oi_prod FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE payments (
  id INT PRIMARY KEY,
  order_id INT NOT NULL,
  method VARCHAR(40) NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  paid_at DATE NOT NULL,
  CONSTRAINT fk_pay_ord FOREIGN KEY (order_id) REFERENCES orders(id)
);

CREATE TABLE reviews (
  id INT PRIMARY KEY,
  product_id INT NOT NULL,
  customer_id INT NOT NULL,
  rating INT NOT NULL,
  comment TEXT NULL,
  CONSTRAINT fk_rev_prod FOREIGN KEY (product_id) REFERENCES products(id),
  CONSTRAINT fk_rev_cust FOREIGN KEY (customer_id) REFERENCES customers(id)
);
`,
  mysqlSeedSql: `
INSERT INTO customers (id, name, email, city, country, segment, signup_date) VALUES
  (1, 'Alice Mercer', 'alice@shopper.io', 'Seattle', 'USA', 'Enterprise', '2025-01-12'),
  (2, 'Bruno Silva', 'bruno@shopper.io', 'Austin', 'USA', 'Mid-Market', '2025-02-19'),
  (3, 'Clara Jensen', 'clara@shopper.io', 'Toronto', 'Canada', 'Enterprise', '2025-03-04'),
  (4, 'Devon Brooks', 'devon@shopper.io', 'London', 'UK', 'Startup', '2025-04-15'),
  (5, 'Eva Novak', 'eva@shopper.io', 'Berlin', 'Germany', 'Mid-Market', '2025-05-21'),
  (6, 'Farid Khan', 'farid@shopper.io', 'New York', 'USA', 'Enterprise', '2025-06-10'),
  (7, 'Grace Park', 'grace@shopper.io', 'San Jose', 'USA', 'Startup', '2025-08-03'),
  (8, 'Hugo Martin', 'hugo@shopper.io', 'Paris', 'France', 'Startup', '2025-09-17');

INSERT INTO categories (id, name) VALUES
  (1, 'Electronics'),
  (2, 'Peripherals'),
  (3, 'Furniture'),
  (4, 'Audio');

INSERT INTO products (id, name, category_id, price, stock_qty) VALUES
  (1, 'ProBook 14 Laptop', 1, 1299.00, 18),
  (2, 'UltraWide 34 Monitor', 1, 699.00, 24),
  (3, 'MechKey TKL Keyboard', 2, 149.00, 62),
  (4, 'Precision Mouse X', 2, 89.00, 80),
  (5, 'ErgoLift Standing Desk', 3, 549.00, 12),
  (6, 'Studio ANC Headphones', 4, 299.00, 35),
  (7, 'USB-C Dock Hub', 2, 119.00, 44),
  (8, 'Acoustic Desk Mat', 3, 39.00, 95);

INSERT INTO orders (id, customer_id, order_date, status, total_amount) VALUES
  (101, 1, '2026-01-08', 'completed', 1448.00),
  (102, 2, '2026-01-14', 'completed', 788.00),
  (103, 3, '2026-01-22', 'completed', 1598.00),
  (104, 1, '2026-02-05', 'completed', 549.00),
  (105, 4, '2026-02-11', 'cancelled', 299.00),
  (106, 5, '2026-02-18', 'completed', 699.00),
  (107, 6, '2026-02-26', 'completed', 1848.00),
  (108, 3, '2026-03-04', 'completed', 418.00),
  (109, 2, '2026-03-11', 'pending', 149.00),
  (110, 6, '2026-03-19', 'completed', 299.00),
  (111, 7, '2026-03-25', 'completed', 208.00),
  (112, 1, '2026-04-02', 'completed', 299.00);

INSERT INTO order_items (id, order_id, product_id, quantity, unit_price) VALUES
  (1, 101, 1, 1, 1299.00),
  (2, 101, 3, 1, 149.00),
  (3, 102, 2, 1, 699.00),
  (4, 102, 4, 1, 89.00),
  (5, 103, 1, 1, 1299.00),
  (6, 103, 6, 1, 299.00),
  (7, 104, 5, 1, 549.00),
  (8, 105, 6, 1, 299.00),
  (9, 106, 2, 1, 699.00),
  (10, 107, 1, 1, 1299.00),
  (11, 107, 5, 1, 549.00),
  (12, 108, 6, 1, 299.00),
  (13, 108, 7, 1, 119.00),
  (14, 109, 3, 1, 149.00),
  (15, 110, 6, 1, 299.00),
  (16, 111, 3, 1, 149.00),
  (17, 111, 8, 1, 39.00),
  (18, 112, 6, 1, 299.00);

INSERT INTO payments (id, order_id, method, amount, paid_at) VALUES
  (1, 101, 'card', 1448.00, '2026-01-08'),
  (2, 102, 'card', 788.00, '2026-01-14'),
  (3, 103, 'wire', 1598.00, '2026-01-22'),
  (4, 104, 'card', 549.00, '2026-02-05'),
  (5, 106, 'paypal', 699.00, '2026-02-18'),
  (6, 107, 'wire', 1848.00, '2026-02-26'),
  (7, 108, 'card', 418.00, '2026-03-04'),
  (8, 110, 'card', 299.00, '2026-03-19'),
  (9, 111, 'paypal', 208.00, '2026-03-25'),
  (10, 112, 'card', 299.00, '2026-04-02');

INSERT INTO reviews (id, product_id, customer_id, rating, comment) VALUES
  (1, 1, 1, 5, 'Fast build quality and silent cooling.'),
  (2, 1, 3, 4, 'Great laptop for coding.'),
  (3, 2, 2, 5, 'Sharp ultrawide panel.'),
  (4, 3, 1, 5, 'Tactile switches feel crisp.'),
  (5, 5, 6, 4, 'Solid motor on the standing desk.'),
  (6, 6, 3, 5, 'Noise cancellation blocks office noise.'),
  (7, 6, 6, 4, NULL),
  (8, 7, 3, 3, 'Runs warm under full load.');
`,
};
