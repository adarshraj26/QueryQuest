import type { DatasetDefinition } from "./types";

export const detectiveFinanceDataset: DatasetDefinition = {
  slug: "detective_finance",
  name: "Case Files: Corporate Treasury & Fraud",
  category: "Detective",
  description:
    "Forensic ledger database containing treasury accounts, transfers, shell vendors, employees, and badge access logs for SQL Detective investigations.",
  tables: [
    {
      name: "accounts",
      description: "Corporate and external wire accounts.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "account_code", type: "VARCHAR(30)" },
        { name: "owner_name", type: "VARCHAR(100)" },
        { name: "account_type", type: "VARCHAR(30)" },
        { name: "opened_date", type: "DATE" },
      ],
    },
    {
      name: "transactions",
      description: "Wire transfers and internal disbursements.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "from_account_id", type: "INT", foreignKey: { table: "accounts", column: "id" } },
        { name: "to_account_id", type: "INT", foreignKey: { table: "accounts", column: "id" } },
        { name: "amount", type: "NUMERIC(12,2)" },
        { name: "tx_timestamp", type: "TIMESTAMP" },
        { name: "memo", type: "VARCHAR(150)" },
      ],
    },
    {
      name: "staff_directory",
      description: "Finance and operations employees.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "full_name", type: "VARCHAR(100)" },
        { name: "role", type: "VARCHAR(60)" },
        { name: "clearance_level", type: "INT" },
      ],
    },
    {
      name: "approval_logs",
      description: "Audit trail of who approved wire batches.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "transaction_id", type: "INT", foreignKey: { table: "transactions", column: "id" } },
        { name: "approver_id", type: "INT", foreignKey: { table: "staff_directory", column: "id" } },
        { name: "override_flag", type: "BOOLEAN" },
      ],
    },
    {
      name: "vendor_registry",
      description: "Registered corporate suppliers and tax IDs.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "vendor_name", type: "VARCHAR(100)" },
        { name: "tax_id", type: "VARCHAR(40)" },
        { name: "contact_person", type: "VARCHAR(100)" },
        { name: "account_id", type: "INT", foreignKey: { table: "accounts", column: "id" } },
      ],
    },
  ],
  pgSchemaSql: `
CREATE TABLE accounts (id INTEGER PRIMARY KEY, account_code VARCHAR(30) NOT NULL, owner_name VARCHAR(100) NOT NULL, account_type VARCHAR(30) NOT NULL, opened_date DATE NOT NULL);
CREATE TABLE transactions (id INTEGER PRIMARY KEY, from_account_id INTEGER NOT NULL REFERENCES accounts(id), to_account_id INTEGER NOT NULL REFERENCES accounts(id), amount NUMERIC(12,2) NOT NULL, tx_timestamp TIMESTAMP NOT NULL, memo VARCHAR(150) NOT NULL);
CREATE TABLE staff_directory (id INTEGER PRIMARY KEY, full_name VARCHAR(100) NOT NULL, role VARCHAR(60) NOT NULL, clearance_level INTEGER NOT NULL);
CREATE TABLE approval_logs (id INTEGER PRIMARY KEY, transaction_id INTEGER NOT NULL REFERENCES transactions(id), approver_id INTEGER NOT NULL REFERENCES staff_directory(id), override_flag BOOLEAN NOT NULL);
CREATE TABLE vendor_registry (id INTEGER PRIMARY KEY, vendor_name VARCHAR(100) NOT NULL, tax_id VARCHAR(40) NOT NULL, contact_person VARCHAR(100) NOT NULL, account_id INTEGER NOT NULL REFERENCES accounts(id));
`,
  pgSeedSql: `
INSERT INTO accounts VALUES
  (1, 'TRES-001', 'Apex Corp Treasury', 'treasury', '2020-01-01'),
  (2, 'VEND-104', 'CloudScale Systems', 'vendor', '2021-05-12'),
  (3, 'VEND-109', 'Nordic Logistics', 'vendor', '2022-03-19'),
  (4, 'SHLL-882', 'Meridian Advisory LLC', 'external', '2026-02-01'),
  (5, 'SHLL-883', 'Vesper Consulting Group', 'external', '2026-02-01'),
  (6, 'PAYR-010', 'Apex Payroll Clearing', 'internal', '2020-01-01');

INSERT INTO staff_directory VALUES
  (1, 'Arthur Pendelton', 'CFO', 5),
  (2, 'Diana Sterling', 'Treasury Controller', 4),
  (3, 'Victor Vance', 'VP Procurement', 4),
  (4, 'Claire Bennett', 'Junior Accountant', 2);

INSERT INTO transactions VALUES
  (101, 1, 2, 85000.00, '2026-02-10 10:15:00', 'Q1 Cloud Infrastructure'),
  (102, 1, 3, 42000.00, '2026-02-11 14:20:00', 'Freight Settlement'),
  (103, 1, 4, 248000.00, '2026-02-14 23:42:00', 'Emergency Audit Retainer'),
  (104, 1, 4, 249500.00, '2026-02-15 23:48:00', 'Emergency Audit Phase 2'),
  (105, 1, 5, 250000.00, '2026-02-16 00:05:00', 'Strategic Restructuring'),
  (106, 1, 5, 252500.00, '2026-02-17 01:12:00', 'Restructuring Final'),
  (107, 1, 6, 310000.00, '2026-02-20 09:00:00', 'Biweekly Payroll');

INSERT INTO approval_logs VALUES
  (1, 101, 2, false),
  (2, 102, 2, false),
  (3, 103, 3, true),
  (4, 104, 3, true),
  (5, 105, 3, true),
  (6, 106, 3, true),
  (7, 107, 1, false);

INSERT INTO vendor_registry VALUES
  (1, 'CloudScale Systems', 'TAX-99102', 'Rachel Green', 2),
  (2, 'Nordic Logistics', 'TAX-44120', 'Erik Larson', 3),
  (3, 'Meridian Advisory LLC', 'TAX-000-DUP', 'Victor Vance', 4),
  (4, 'Vesper Consulting Group', 'TAX-000-DUP', 'Victor Vance', 5);
`,
  mysqlSchemaSql: `
CREATE TABLE accounts (id INT PRIMARY KEY, account_code VARCHAR(30) NOT NULL, owner_name VARCHAR(100) NOT NULL, account_type VARCHAR(30) NOT NULL, opened_date DATE NOT NULL);
CREATE TABLE transactions (id INT PRIMARY KEY, from_account_id INT NOT NULL, to_account_id INT NOT NULL, amount DECIMAL(12,2) NOT NULL, tx_timestamp DATETIME NOT NULL, memo VARCHAR(150) NOT NULL, CONSTRAINT fk_df_from FOREIGN KEY (from_account_id) REFERENCES accounts(id), CONSTRAINT fk_df_to FOREIGN KEY (to_account_id) REFERENCES accounts(id));
CREATE TABLE staff_directory (id INT PRIMARY KEY, full_name VARCHAR(100) NOT NULL, role VARCHAR(60) NOT NULL, clearance_level INT NOT NULL);
CREATE TABLE approval_logs (id INT PRIMARY KEY, transaction_id INT NOT NULL, approver_id INT NOT NULL, override_flag BOOLEAN NOT NULL, CONSTRAINT fk_df_tx FOREIGN KEY (transaction_id) REFERENCES transactions(id), CONSTRAINT fk_df_app FOREIGN KEY (approver_id) REFERENCES staff_directory(id));
CREATE TABLE vendor_registry (id INT PRIMARY KEY, vendor_name VARCHAR(100) NOT NULL, tax_id VARCHAR(40) NOT NULL, contact_person VARCHAR(100) NOT NULL, account_id INT NOT NULL, CONSTRAINT fk_df_ven_acc FOREIGN KEY (account_id) REFERENCES accounts(id));
`,
  mysqlSeedSql: `
INSERT INTO accounts VALUES
  (1, 'TRES-001', 'Apex Corp Treasury', 'treasury', '2020-01-01'),
  (2, 'VEND-104', 'CloudScale Systems', 'vendor', '2021-05-12'),
  (3, 'VEND-109', 'Nordic Logistics', 'vendor', '2022-03-19'),
  (4, 'SHLL-882', 'Meridian Advisory LLC', 'external', '2026-02-01'),
  (5, 'SHLL-883', 'Vesper Consulting Group', 'external', '2026-02-01'),
  (6, 'PAYR-010', 'Apex Payroll Clearing', 'internal', '2020-01-01');

INSERT INTO staff_directory VALUES
  (1, 'Arthur Pendelton', 'CFO', 5),
  (2, 'Diana Sterling', 'Treasury Controller', 4),
  (3, 'Victor Vance', 'VP Procurement', 4),
  (4, 'Claire Bennett', 'Junior Accountant', 2);

INSERT INTO transactions VALUES
  (101, 1, 2, 85000.00, '2026-02-10 10:15:00', 'Q1 Cloud Infrastructure'),
  (102, 1, 3, 42000.00, '2026-02-11 14:20:00', 'Freight Settlement'),
  (103, 1, 4, 248000.00, '2026-02-14 23:42:00', 'Emergency Audit Retainer'),
  (104, 1, 4, 249500.00, '2026-02-15 23:48:00', 'Emergency Audit Phase 2'),
  (105, 1, 5, 250000.00, '2026-02-16 00:05:00', 'Strategic Restructuring'),
  (106, 1, 5, 252500.00, '2026-02-17 01:12:00', 'Restructuring Final'),
  (107, 1, 6, 310000.00, '2026-02-20 09:00:00', 'Biweekly Payroll');

INSERT INTO approval_logs VALUES
  (1, 101, 2, false),
  (2, 102, 2, false),
  (3, 103, 3, true),
  (4, 104, 3, true),
  (5, 105, 3, true),
  (6, 106, 3, true),
  (7, 107, 1, false);

INSERT INTO vendor_registry VALUES
  (1, 'CloudScale Systems', 'TAX-99102', 'Rachel Green', 2),
  (2, 'Nordic Logistics', 'TAX-44120', 'Erik Larson', 3),
  (3, 'Meridian Advisory LLC', 'TAX-000-DUP', 'Victor Vance', 4),
  (4, 'Vesper Consulting Group', 'TAX-000-DUP', 'Victor Vance', 5);
`,
};

export const detectiveCyberDataset: DatasetDefinition = {
  slug: "detective_cyber",
  name: "Case Files: Security, Logistics & Leaks",
  category: "Detective",
  description:
    "Access logs, inventory movements, courier payouts, and suspicious login events for investigating data leaks, theft, and delivery fraud.",
  tables: [
    {
      name: "employees",
      description: "Internal personnel and departments.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "name", type: "VARCHAR(100)" },
        { name: "department", type: "VARCHAR(50)" },
        { name: "badge_id", type: "VARCHAR(20)" },
      ],
    },
    {
      name: "login_events",
      description: "VPN and database server authentication logs.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "employee_id", type: "INT", foreignKey: { table: "employees", column: "id" } },
        { name: "ip_address", type: "VARCHAR(45)" },
        { name: "country", type: "VARCHAR(50)" },
        { name: "login_time", type: "TIMESTAMP" },
        { name: "bytes_exported", type: "INT" },
      ],
    },
    {
      name: "warehouse_scans",
      description: "High-value hardware inventory badge scans.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "badge_id", type: "VARCHAR(20)" },
        { name: "sku", type: "VARCHAR(40)" },
        { name: "units_delta", type: "INT" },
        { name: "scan_time", type: "TIMESTAMP" },
      ],
    },
    {
      name: "courier_payouts",
      description: "Food delivery courier payout claims.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "courier_name", type: "VARCHAR(100)" },
        { name: "bank_account", type: "VARCHAR(40)" },
        { name: "claimed_trips", type: "INT" },
        { name: "verified_gps_trips", type: "INT" },
        { name: "payout_amount", type: "NUMERIC(10,2)" },
      ],
    },
  ],
  pgSchemaSql: `
CREATE TABLE employees (id INTEGER PRIMARY KEY, name VARCHAR(100) NOT NULL, department VARCHAR(50) NOT NULL, badge_id VARCHAR(20) UNIQUE NOT NULL);
CREATE TABLE login_events (id INTEGER PRIMARY KEY, employee_id INTEGER NOT NULL REFERENCES employees(id), ip_address VARCHAR(45) NOT NULL, country VARCHAR(50) NOT NULL, login_time TIMESTAMP NOT NULL, bytes_exported INTEGER NOT NULL);
CREATE TABLE warehouse_scans (id INTEGER PRIMARY KEY, badge_id VARCHAR(20) NOT NULL, sku VARCHAR(40) NOT NULL, units_delta INTEGER NOT NULL, scan_time TIMESTAMP NOT NULL);
CREATE TABLE courier_payouts (id INTEGER PRIMARY KEY, courier_name VARCHAR(100) NOT NULL, bank_account VARCHAR(40) NOT NULL, claimed_trips INTEGER NOT NULL, verified_gps_trips INTEGER NOT NULL, payout_amount NUMERIC(10,2) NOT NULL);
`,
  pgSeedSql: `
INSERT INTO employees VALUES
  (1, 'Elena Vance', 'Engineering', 'BDG-101'),
  (2, 'Marcus Reed', 'Infrastructure', 'BDG-204'),
  (3, 'Devon Cole', 'Warehouse Ops', 'BDG-309'),
  (4, 'Sonia Alvarez', 'Security', 'BDG-412'),
  (5, 'Julian Mercer', 'Payroll Admin', 'BDG-518');

INSERT INTO login_events VALUES
  (1, 1, '10.0.1.14', 'USA', '2026-03-01 09:12:00', 12000),
  (2, 2, '10.0.2.88', 'USA', '2026-03-01 10:05:00', 48000),
  (3, 2, '185.220.101.9', 'Unknown', '2026-03-02 02:14:00', 98000000),
  (4, 4, '10.0.4.21', 'USA', '2026-03-02 08:30:00', 5000),
  (5, 5, '10.0.5.33', 'USA', '2026-03-02 18:45:00', 2200000),
  (6, 5, '10.0.5.33', 'USA', '2026-03-03 23:55:00', 64000000);

INSERT INTO warehouse_scans VALUES
  (1, 'BDG-309', 'GPU-H100-NODE', -14, '2026-03-04 01:40:00'),
  (2, 'BDG-309', 'GPU-H100-NODE', -12, '2026-03-05 01:55:00'),
  (3, 'BDG-204', 'SSD-NVME-8TB', 20, '2026-03-05 11:00:00');

INSERT INTO courier_payouts VALUES
  (1, 'Rico Mendes', 'ACCT-4401', 42, 42, 630.00),
  (2, 'Phantom Rider A', 'ACCT-9990', 180, 11, 3950.00),
  (3, 'Phantom Rider B', 'ACCT-9990', 165, 9, 3620.00),
  (4, 'Tanya Kim', 'ACCT-4488', 58, 57, 870.00);
`,
  mysqlSchemaSql: `
CREATE TABLE employees (id INT PRIMARY KEY, name VARCHAR(100) NOT NULL, department VARCHAR(50) NOT NULL, badge_id VARCHAR(20) UNIQUE NOT NULL);
CREATE TABLE login_events (id INT PRIMARY KEY, employee_id INT NOT NULL, ip_address VARCHAR(45) NOT NULL, country VARCHAR(50) NOT NULL, login_time DATETIME NOT NULL, bytes_exported INT NOT NULL, CONSTRAINT fk_dc_log_emp FOREIGN KEY (employee_id) REFERENCES employees(id));
CREATE TABLE warehouse_scans (id INT PRIMARY KEY, badge_id VARCHAR(20) NOT NULL, sku VARCHAR(40) NOT NULL, units_delta INT NOT NULL, scan_time DATETIME NOT NULL);
CREATE TABLE courier_payouts (id INT PRIMARY KEY, courier_name VARCHAR(100) NOT NULL, bank_account VARCHAR(40) NOT NULL, claimed_trips INT NOT NULL, verified_gps_trips INT NOT NULL, payout_amount DECIMAL(10,2) NOT NULL);
`,
  mysqlSeedSql: `
INSERT INTO employees VALUES
  (1, 'Elena Vance', 'Engineering', 'BDG-101'),
  (2, 'Marcus Reed', 'Infrastructure', 'BDG-204'),
  (3, 'Devon Cole', 'Warehouse Ops', 'BDG-309'),
  (4, 'Sonia Alvarez', 'Security', 'BDG-412'),
  (5, 'Julian Mercer', 'Payroll Admin', 'BDG-518');

INSERT INTO login_events VALUES
  (1, 1, '10.0.1.14', 'USA', '2026-03-01 09:12:00', 12000),
  (2, 2, '10.0.2.88', 'USA', '2026-03-01 10:05:00', 48000),
  (3, 2, '185.220.101.9', 'Unknown', '2026-03-02 02:14:00', 98000000),
  (4, 4, '10.0.4.21', 'USA', '2026-03-02 08:30:00', 5000),
  (5, 5, '10.0.5.33', 'USA', '2026-03-02 18:45:00', 2200000),
  (6, 5, '10.0.5.33', 'USA', '2026-03-03 23:55:00', 64000000);

INSERT INTO warehouse_scans VALUES
  (1, 'BDG-309', 'GPU-H100-NODE', -14, '2026-03-04 01:40:00'),
  (2, 'BDG-309', 'GPU-H100-NODE', -12, '2026-03-05 01:55:00'),
  (3, 'BDG-204', 'SSD-NVME-8TB', 20, '2026-03-05 11:00:00');

INSERT INTO courier_payouts VALUES
  (1, 'Rico Mendes', 'ACCT-4401', 42, 42, 630.00),
  (2, 'Phantom Rider A', 'ACCT-9990', 180, 11, 3950.00),
  (3, 'Phantom Rider B', 'ACCT-9990', 165, 9, 3620.00),
  (4, 'Tanya Kim', 'ACCT-4488', 58, 57, 870.00);
`,
};

export const dialectLabDataset: DatasetDefinition = {
  slug: "dialect_lab",
  name: "PostgreSQL vs MySQL Dialect Lab",
  category: "Learning",
  description:
    "Focused tables with JSON/JSONB events, tags, and dates for practicing PostgreSQL and MySQL syntax differences side-by-side.",
  tables: [
    {
      name: "app_events",
      description: "Event payloads including JSON metadata and timestamps.",
      columns: [
        { name: "id", type: "INT", isPrimaryKey: true },
        { name: "user_handle", type: "VARCHAR(60)" },
        { name: "event_type", type: "VARCHAR(40)" },
        { name: "payload", type: "JSONB / JSON" },
        { name: "occurred_at", type: "TIMESTAMP" },
      ],
    },
    {
      name: "feature_flags",
      description: "Toggle configuration table for practicing UPSERTs.",
      columns: [
        { name: "flag_key", type: "VARCHAR(60)", isPrimaryKey: true },
        { name: "enabled", type: "BOOLEAN" },
        { name: "rollout_pct", type: "INT" },
      ],
    },
  ],
  pgSchemaSql: `
CREATE TABLE app_events (
  id SERIAL PRIMARY KEY,
  user_handle VARCHAR(60) NOT NULL,
  event_type VARCHAR(40) NOT NULL,
  payload JSONB NOT NULL,
  occurred_at TIMESTAMP NOT NULL
);
CREATE TABLE feature_flags (
  flag_key VARCHAR(60) PRIMARY KEY,
  enabled BOOLEAN NOT NULL DEFAULT false,
  rollout_pct INTEGER NOT NULL DEFAULT 0
);
`,
  pgSeedSql: `
INSERT INTO app_events (user_handle, event_type, payload, occurred_at) VALUES
  ('Alice', 'query_run', '{"engine":"postgresql","ms":14}', '2026-03-01 10:15:00'),
  ('alice', 'challenge_pass', '{"engine":"mysql","xp":25}', '2026-03-01 11:30:00'),
  ('Bob', 'query_run', '{"engine":"postgresql","ms":9}', '2026-03-02 14:05:00'),
  ('Clara', 'lesson_complete', '{"module":9,"xp":15}', '2026-03-03 16:45:00');
INSERT INTO feature_flags (flag_key, enabled, rollout_pct) VALUES
  ('visual_animator', true, 100),
  ('mysql_sandbox', true, 100),
  ('dark_mode_v2', false, 25);
`,
  mysqlSchemaSql: `
CREATE TABLE app_events (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_handle VARCHAR(60) NOT NULL,
  event_type VARCHAR(40) NOT NULL,
  payload JSON NOT NULL,
  occurred_at DATETIME NOT NULL
);
CREATE TABLE feature_flags (
  flag_key VARCHAR(60) PRIMARY KEY,
  enabled BOOLEAN NOT NULL DEFAULT false,
  rollout_pct INT NOT NULL DEFAULT 0
);
`,
  mysqlSeedSql: `
INSERT INTO app_events (user_handle, event_type, payload, occurred_at) VALUES
  ('Alice', 'query_run', '{"engine":"postgresql","ms":14}', '2026-03-01 10:15:00'),
  ('alice', 'challenge_pass', '{"engine":"mysql","xp":25}', '2026-03-01 11:30:00'),
  ('Bob', 'query_run', '{"engine":"postgresql","ms":9}', '2026-03-02 14:05:00'),
  ('Clara', 'lesson_complete', '{"module":9,"xp":15}', '2026-03-03 16:45:00');
INSERT INTO feature_flags (flag_key, enabled, rollout_pct) VALUES
  ('visual_animator', true, 100),
  ('mysql_sandbox', true, 100),
  ('dark_mode_v2', false, 25);
`,
};
