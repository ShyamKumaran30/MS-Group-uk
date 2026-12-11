-- MS Group UK — PostgreSQL Schema (Nodes 14 Primary / Node 15 Streaming Replica)

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS venues (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(100) UNIQUE NOT NULL,
    name VARCHAR(160) NOT NULL,
    brand VARCHAR(120) NOT NULL,
    category VARCHAR(40) NOT NULL CHECK (category IN ('restaurant', 'chicken_shop', 'party_hall')),
    city VARCHAR(80) NOT NULL,
    address TEXT NOT NULL,
    postcode VARCHAR(16) NOT NULL,
    phone VARCHAR(32) NOT NULL,
    capacity INTEGER,
    opening_hours JSONB NOT NULL DEFAULT '{}'::jsonb,
    highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
    ordering_url TEXT,
    coordinates JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS menu_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    venue_id UUID NOT NULL REFERENCES venues(id) ON DELETE CASCADE,
    name VARCHAR(160) NOT NULL,
    category VARCHAR(80) NOT NULL,
    description TEXT NOT NULL,
    price_gbp NUMERIC(8,2) NOT NULL,
    dietary_tags JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_signature BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reference_code VARCHAR(24) UNIQUE NOT NULL,
    booking_type VARCHAR(40) NOT NULL CHECK (booking_type IN ('table_reservation', 'party_hall_inquiry', 'a_to_z_event')),
    venue_slug VARCHAR(100) NOT NULL,
    customer_name VARCHAR(160) NOT NULL,
    customer_email VARCHAR(160) NOT NULL,
    customer_phone VARCHAR(32) NOT NULL,
    event_date DATE NOT NULL,
    time_slot VARCHAR(32),
    guest_count INTEGER NOT NULL CHECK (guest_count > 0),
    cuisines JSONB NOT NULL DEFAULT '[]'::jsonb,
    decor_theme VARCHAR(120),
    entertainment_options JSONB NOT NULL DEFAULT '[]'::jsonb,
    estimated_budget_gbp NUMERIC(10,2),
    special_requests TEXT,
    status VARCHAR(32) NOT NULL DEFAULT 'confirmed',
    handled_by_node VARCHAR(64) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS catering_quotes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    quote_reference VARCHAR(24) UNIQUE NOT NULL,
    guest_count INTEGER NOT NULL,
    selected_cuisines JSONB NOT NULL,
    selected_dishes JSONB NOT NULL,
    service_tier VARCHAR(40) NOT NULL,
    live_stations JSONB NOT NULL DEFAULT '[]'::jsonb,
    price_per_head_gbp NUMERIC(8,2) NOT NULL,
    total_estimate_gbp NUMERIC(10,2) NOT NULL,
    customer_email VARCHAR(160),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_venues_city_category ON venues(city, category);
CREATE INDEX IF NOT EXISTS idx_bookings_reference ON bookings(reference_code);
CREATE INDEX IF NOT EXISTS idx_bookings_date ON bookings(event_date);
