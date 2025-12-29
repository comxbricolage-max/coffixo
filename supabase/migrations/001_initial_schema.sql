-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Order status enum
CREATE TYPE order_status AS ENUM (
  'PENDING',
  'ACCEPTED',
  'IN_PREPARATION',
  'READY',
  'SERVED'
);

-- User role enum
CREATE TYPE user_role AS ENUM (
  'OWNER',
  'SERVEUR',
  'CAISSE'
);

-- Restaurants table
CREATE TABLE restaurants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  logo_url TEXT,
  primary_color VARCHAR(7) DEFAULT '#3B82F6',
  number_of_tables INTEGER DEFAULT 0,
  server_approval_enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tables table
CREATE TABLE tables (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  table_number INTEGER NOT NULL,
  qr_code_data TEXT NOT NULL,
  is_comptoir BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(restaurant_id, table_number),
  UNIQUE(restaurant_id, qr_code_data)
);

-- Categories table
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Products table
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  image_url TEXT,
  is_active BOOLEAN DEFAULT true,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Staff table
CREATE TABLE staff (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  role user_role NOT NULL,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  pin_code VARCHAR(6),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Orders table
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  table_id UUID NOT NULL REFERENCES tables(id) ON DELETE CASCADE,
  status order_status NOT NULL DEFAULT 'PENDING',
  total_amount DECIMAL(10, 2) NOT NULL,
  client_note TEXT,
  accepted_by UUID REFERENCES staff(id),
  accepted_at TIMESTAMP WITH TIME ZONE,
  served_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Order items table
CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 1,
  price DECIMAL(10, 2) NOT NULL,
  note TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Stock items table
CREATE TABLE stock_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 0,
  minimum_threshold INTEGER NOT NULL DEFAULT 0,
  unit VARCHAR(50) DEFAULT 'unit',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_tables_restaurant ON tables(restaurant_id);
CREATE INDEX idx_categories_restaurant ON categories(restaurant_id);
CREATE INDEX idx_products_restaurant ON products(restaurant_id);
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_active ON products(is_active);
CREATE INDEX idx_staff_restaurant ON staff(restaurant_id);
CREATE INDEX idx_orders_restaurant ON orders(restaurant_id);
CREATE INDEX idx_orders_table ON orders(table_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created ON orders(created_at DESC);
CREATE INDEX idx_order_items_order ON order_items(order_id);
CREATE INDEX idx_stock_items_restaurant ON stock_items(restaurant_id);

-- Update timestamp function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers
CREATE TRIGGER update_restaurants_updated_at BEFORE UPDATE ON restaurants
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON categories
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_staff_updated_at BEFORE UPDATE ON staff
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_stock_items_updated_at BEFORE UPDATE ON stock_items
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- RLS Policies
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_items ENABLE ROW LEVEL SECURITY;

-- Staff policies
CREATE POLICY "Staff can view their restaurant" ON restaurants
  FOR SELECT USING (
    id IN (SELECT restaurant_id FROM staff WHERE id = auth.uid())
  );

CREATE POLICY "Owner can update restaurant" ON restaurants
  FOR UPDATE USING (
    id IN (SELECT restaurant_id FROM staff WHERE id = auth.uid() AND role = 'OWNER')
  );

CREATE POLICY "Staff can view tables" ON tables
  FOR SELECT USING (
    restaurant_id IN (SELECT restaurant_id FROM staff WHERE id = auth.uid())
  );

CREATE POLICY "Owner can manage tables" ON tables
  FOR ALL USING (
    restaurant_id IN (SELECT restaurant_id FROM staff WHERE id = auth.uid() AND role = 'OWNER')
  );

CREATE POLICY "Staff can view categories" ON categories
  FOR SELECT USING (
    restaurant_id IN (SELECT restaurant_id FROM staff WHERE id = auth.uid())
  );

CREATE POLICY "Owner can manage categories" ON categories
  FOR ALL USING (
    restaurant_id IN (SELECT restaurant_id FROM staff WHERE id = auth.uid() AND role = 'OWNER')
  );

CREATE POLICY "Staff can view products" ON products
  FOR SELECT USING (
    restaurant_id IN (SELECT restaurant_id FROM staff WHERE id = auth.uid())
  );

CREATE POLICY "Owner can manage products" ON products
  FOR ALL USING (
    restaurant_id IN (SELECT restaurant_id FROM staff WHERE id = auth.uid() AND role = 'OWNER')
  );

CREATE POLICY "Staff can view staff" ON staff
  FOR SELECT USING (
    restaurant_id IN (SELECT restaurant_id FROM staff WHERE id = auth.uid())
  );

CREATE POLICY "Owner can manage staff" ON staff
  FOR ALL USING (
    restaurant_id IN (SELECT restaurant_id FROM staff WHERE id = auth.uid() AND role = 'OWNER')
  );

CREATE POLICY "Staff can view orders" ON orders
  FOR SELECT USING (
    restaurant_id IN (SELECT restaurant_id FROM staff WHERE id = auth.uid())
  );

CREATE POLICY "Serveur can update orders" ON orders
  FOR UPDATE USING (
    restaurant_id IN (SELECT restaurant_id FROM staff WHERE id = auth.uid() AND role IN ('SERVEUR', 'OWNER'))
  );

CREATE POLICY "Caisse can update order status" ON orders
  FOR UPDATE USING (
    restaurant_id IN (SELECT restaurant_id FROM staff WHERE id = auth.uid() AND role IN ('CAISSE', 'OWNER'))
  );

CREATE POLICY "Staff can view order items" ON order_items
  FOR SELECT USING (
    order_id IN (SELECT id FROM orders WHERE restaurant_id IN (SELECT restaurant_id FROM staff WHERE id = auth.uid()))
  );

CREATE POLICY "Staff can view stock" ON stock_items
  FOR SELECT USING (
    restaurant_id IN (SELECT restaurant_id FROM staff WHERE id = auth.uid())
  );

CREATE POLICY "Owner can manage stock" ON stock_items
  FOR ALL USING (
    restaurant_id IN (SELECT restaurant_id FROM staff WHERE id = auth.uid() AND role = 'OWNER')
  );

-- Public policies for client ordering
CREATE POLICY "Public can view active products" ON products
  FOR SELECT USING (is_active = true);

CREATE POLICY "Public can view categories" ON categories
  FOR SELECT USING (true);

CREATE POLICY "Public can create orders" ON orders
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Public can view their orders" ON orders
  FOR SELECT USING (true);

CREATE POLICY "Public can view order items" ON order_items
  FOR SELECT USING (true);

