-- V7__create_sourcing_trips.sql
-- Kolkata Bazar Sourcing Trips & Bulk Garment Purchases Schema

CREATE TABLE IF NOT EXISTS sourcing_trips (
    id SERIAL PRIMARY KEY,
    trip_code VARCHAR(50) UNIQUE,
    trip_date DATE NOT NULL,
    city VARCHAR(100) NOT NULL,
    supplier_name VARCHAR(255) NOT NULL,
    supplier_gstin VARCHAR(50),
    bill_type VARCHAR(30) NOT NULL DEFAULT 'GST',
    bill_number VARCHAR(100),
    goods_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    gst_rate NUMERIC(5, 2) DEFAULT 0.00,
    gst_amount NUMERIC(12, 2) DEFAULT 0.00,
    total_bill_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    transport_freight NUMERIC(12, 2) DEFAULT 0.00,
    coolie_hamali NUMERIC(12, 2) DEFAULT 0.00,
    travel_fuel NUMERIC(12, 2) DEFAULT 0.00,
    hotel_stay NUMERIC(12, 2) DEFAULT 0.00,
    food_allowance NUMERIC(12, 2) DEFAULT 0.00,
    other_expenses NUMERIC(12, 2) DEFAULT 0.00,
    total_expenses NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    total_landed_cost NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    payment_mode VARCHAR(30) NOT NULL DEFAULT 'BANK_TRANSFER',
    payment_status VARCHAR(30) NOT NULL DEFAULT 'PAID',
    notes TEXT,
    created_by INTEGER,
    updated_by INTEGER,
    created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITHOUT TIME ZONE,
    is_deleted BOOLEAN DEFAULT FALSE
);

CREATE INDEX IF NOT EXISTS idx_sourcing_trips_date ON sourcing_trips(trip_date);
CREATE INDEX IF NOT EXISTS idx_sourcing_trips_city ON sourcing_trips(city);
CREATE INDEX IF NOT EXISTS idx_sourcing_trips_bill_type ON sourcing_trips(bill_type);
