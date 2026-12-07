-- V9__create_staff.sql
-- Kolkata Bazar Staff Directory, Advances, and Salary Payout Schema

CREATE TABLE IF NOT EXISTS staff (
    id SERIAL PRIMARY KEY,
    staff_code VARCHAR(50) UNIQUE,
    name VARCHAR(150) NOT NULL,
    phone VARCHAR(20),
    role VARCHAR(100) NOT NULL DEFAULT 'Counter Salesman',
    monthly_salary NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    status VARCHAR(30) NOT NULL DEFAULT 'WORKING',
    joined_date DATE NOT NULL,
    left_date DATE,
    address TEXT,
    created_by INTEGER,
    updated_by INTEGER,
    created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITHOUT TIME ZONE,
    is_deleted BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS staff_advances (
    id SERIAL PRIMARY KEY,
    advance_code VARCHAR(50) UNIQUE,
    staff_id INTEGER NOT NULL REFERENCES staff(id),
    advance_date DATE NOT NULL,
    amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    payment_mode VARCHAR(30) NOT NULL DEFAULT 'CASH',
    purpose VARCHAR(255),
    month_period VARCHAR(20) NOT NULL,
    created_by INTEGER,
    updated_by INTEGER,
    created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITHOUT TIME ZONE,
    is_deleted BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS staff_settlements (
    id SERIAL PRIMARY KEY,
    settlement_code VARCHAR(50) UNIQUE,
    staff_id INTEGER NOT NULL REFERENCES staff(id),
    month_period VARCHAR(20) NOT NULL,
    monthly_salary NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    total_advances NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    net_paid_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    payout_date DATE NOT NULL,
    payment_mode VARCHAR(30) NOT NULL DEFAULT 'CASH',
    notes TEXT,
    created_by INTEGER,
    updated_by INTEGER,
    created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITHOUT TIME ZONE,
    is_deleted BOOLEAN DEFAULT FALSE
);

CREATE INDEX IF NOT EXISTS idx_staff_status ON staff(status);
CREATE INDEX IF NOT EXISTS idx_staff_advances_staff_id ON staff_advances(staff_id);
CREATE INDEX IF NOT EXISTS idx_staff_advances_month ON staff_advances(month_period);
CREATE INDEX IF NOT EXISTS idx_staff_settlements_staff_id ON staff_settlements(staff_id);
