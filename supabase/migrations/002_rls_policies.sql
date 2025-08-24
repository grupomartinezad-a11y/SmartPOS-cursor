-- Function to get user's company_id
CREATE OR REPLACE FUNCTION get_user_company_id()
RETURNS UUID AS $$
BEGIN
  RETURN (
    SELECT company_id 
    FROM users_profiles 
    WHERE user_id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get user's role
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS TEXT AS $$
BEGIN
  RETURN (
    SELECT role 
    FROM users_profiles 
    WHERE user_id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get user's assigned stores
CREATE OR REPLACE FUNCTION get_user_assigned_stores()
RETURNS UUID[] AS $$
BEGIN
  RETURN (
    SELECT assigned_store_ids 
    FROM users_profiles 
    WHERE user_id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if user can access store
CREATE OR REPLACE FUNCTION can_access_store(store_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  user_role TEXT;
  assigned_stores UUID[];
BEGIN
  SELECT role, assigned_store_ids INTO user_role, assigned_stores
  FROM users_profiles 
  WHERE user_id = auth.uid();
  
  -- Admin can access all stores in their company
  IF user_role = 'admin' THEN
    RETURN EXISTS (
      SELECT 1 FROM stores 
      WHERE id = store_id AND company_id = get_user_company_id()
    );
  END IF;
  
  -- Manager and Cashier can only access assigned stores
  RETURN store_id = ANY(assigned_stores);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Companies policies
CREATE POLICY "Users can view their own company" ON companies
  FOR SELECT USING (id = get_user_company_id());

CREATE POLICY "Only admins can update their company" ON companies
  FOR UPDATE USING (
    get_user_role() = 'admin' AND id = get_user_company_id()
  );

-- Stores policies
CREATE POLICY "Users can view stores in their company" ON stores
  FOR SELECT USING (company_id = get_user_company_id());

CREATE POLICY "Admins can manage all stores in their company" ON stores
  FOR ALL USING (
    get_user_role() = 'admin' AND company_id = get_user_company_id()
  );

CREATE POLICY "Managers can view assigned stores" ON stores
  FOR SELECT USING (
    get_user_role() = 'manager' AND id = ANY(get_user_assigned_stores())
  );

-- Users profiles policies
CREATE POLICY "Users can view their own profile" ON users_profiles
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Admins can view all profiles in their company" ON users_profiles
  FOR SELECT USING (
    get_user_role() = 'admin' AND company_id = get_user_company_id()
  );

CREATE POLICY "Admins can manage profiles in their company" ON users_profiles
  FOR ALL USING (
    get_user_role() = 'admin' AND company_id = get_user_company_id()
  );

-- Products policies
CREATE POLICY "Users can view products in their company" ON products
  FOR SELECT USING (company_id = get_user_company_id());

CREATE POLICY "Admins can manage all products in their company" ON products
  FOR ALL USING (
    get_user_role() = 'admin' AND company_id = get_user_company_id()
  );

CREATE POLICY "Managers can manage products in their company" ON products
  FOR ALL USING (
    get_user_role() = 'manager' AND company_id = get_user_company_id()
  );

-- Inventories policies
CREATE POLICY "Users can view inventories in their company" ON inventories
  FOR SELECT USING (company_id = get_user_company_id());

CREATE POLICY "Admins can manage all inventories in their company" ON inventories
  FOR ALL USING (
    get_user_role() = 'admin' AND company_id = get_user_company_id()
  );

CREATE POLICY "Managers can manage inventories in assigned stores" ON inventories
  FOR ALL USING (
    get_user_role() = 'manager' AND store_id = ANY(get_user_assigned_stores())
  );

CREATE POLICY "Cashiers can view inventories in assigned stores" ON inventories
  FOR SELECT USING (
    get_user_role() = 'cashier' AND store_id = ANY(get_user_assigned_stores())
  );

-- Inventory movements policies
CREATE POLICY "Users can view movements in their company" ON inventory_movements
  FOR SELECT USING (company_id = get_user_company_id());

CREATE POLICY "Admins can create movements in their company" ON inventory_movements
  FOR INSERT WITH CHECK (
    get_user_role() = 'admin' AND company_id = get_user_company_id()
  );

CREATE POLICY "Managers can create movements in assigned stores" ON inventory_movements
  FOR INSERT WITH CHECK (
    get_user_role() = 'manager' AND 
    (store_from = ANY(get_user_assigned_stores()) OR store_to = ANY(get_user_assigned_stores()))
  );

-- BCV rates policies (read-only for all authenticated users)
CREATE POLICY "All authenticated users can view BCV rates" ON bcv_rates
  FOR SELECT USING (auth.role() = 'authenticated');

-- Sales policies
CREATE POLICY "Users can view sales in their company" ON sales
  FOR SELECT USING (company_id = get_user_company_id());

CREATE POLICY "Admins can manage all sales in their company" ON sales
  FOR ALL USING (
    get_user_role() = 'admin' AND company_id = get_user_company_id()
  );

CREATE POLICY "Managers can manage sales in assigned stores" ON sales
  FOR ALL USING (
    get_user_role() = 'manager' AND store_id = ANY(get_user_assigned_stores())
  );

CREATE POLICY "Cashiers can create and view sales in assigned stores" ON sales
  FOR ALL USING (
    get_user_role() = 'cashier' AND store_id = ANY(get_user_assigned_stores())
  );

-- Sale items policies
CREATE POLICY "Users can view sale items in their company" ON sale_items
  FOR SELECT USING (
    sale_id IN (
      SELECT id FROM sales WHERE company_id = get_user_company_id()
    )
  );

CREATE POLICY "Cashiers can create sale items" ON sale_items
  FOR INSERT WITH CHECK (
    get_user_role() = 'cashier' AND
    sale_id IN (
      SELECT id FROM sales 
      WHERE store_id = ANY(get_user_assigned_stores())
    )
  );

-- Cash closures policies
CREATE POLICY "Users can view cash closures in their company" ON cash_closures
  FOR SELECT USING (company_id = get_user_company_id());

CREATE POLICY "Admins can manage all cash closures in their company" ON cash_closures
  FOR ALL USING (
    get_user_role() = 'admin' AND company_id = get_user_company_id()
  );

CREATE POLICY "Managers can manage cash closures in assigned stores" ON cash_closures
  FOR ALL USING (
    get_user_role() = 'manager' AND store_id = ANY(get_user_assigned_stores())
  );

CREATE POLICY "Cashiers can create cash closures in assigned stores" ON cash_closures
  FOR INSERT WITH CHECK (
    get_user_role() = 'cashier' AND store_id = ANY(get_user_assigned_stores())
  );


