-- Function to update inventory when movement is created
CREATE OR REPLACE FUNCTION handle_inventory_movement()
RETURNS TRIGGER AS $$
BEGIN
  -- Handle IN movement
  IF NEW.type = 'IN' THEN
    INSERT INTO inventories (company_id, store_id, product_id, qty, min_qty)
    VALUES (NEW.company_id, NEW.store_to, NEW.product_id, NEW.qty, 0)
    ON CONFLICT (store_id, product_id)
    DO UPDATE SET qty = inventories.qty + NEW.qty;
  END IF;

  -- Handle OUT movement
  IF NEW.type = 'OUT' THEN
    UPDATE inventories 
    SET qty = qty - NEW.qty
    WHERE store_id = NEW.store_from AND product_id = NEW.product_id;
    
    -- Check if we have enough stock
    IF NOT FOUND OR (SELECT qty FROM inventories WHERE store_id = NEW.store_from AND product_id = NEW.product_id) < 0 THEN
      RAISE EXCEPTION 'Insufficient stock for product %', NEW.product_id;
    END IF;
  END IF;

  -- Handle TRANSFER movement
  IF NEW.type = 'TRANSFER' THEN
    -- Decrease from source store
    UPDATE inventories 
    SET qty = qty - NEW.qty
    WHERE store_id = NEW.store_from AND product_id = NEW.product_id;
    
    -- Check if we have enough stock in source
    IF NOT FOUND OR (SELECT qty FROM inventories WHERE store_id = NEW.store_from AND product_id = NEW.product_id) < 0 THEN
      RAISE EXCEPTION 'Insufficient stock in source store for product %', NEW.product_id;
    END IF;
    
    -- Increase in destination store
    INSERT INTO inventories (company_id, store_id, product_id, qty, min_qty)
    VALUES (NEW.company_id, NEW.store_to, NEW.product_id, NEW.qty, 0)
    ON CONFLICT (store_id, product_id)
    DO UPDATE SET qty = inventories.qty + NEW.qty;
  END IF;

  -- Handle ADJUST movement
  IF NEW.type = 'ADJUST' THEN
    UPDATE inventories 
    SET qty = NEW.qty
    WHERE store_id = NEW.store_to AND product_id = NEW.product_id;
    
    IF NOT FOUND THEN
      INSERT INTO inventories (company_id, store_id, product_id, qty, min_qty)
      VALUES (NEW.company_id, NEW.store_to, NEW.product_id, NEW.qty, 0);
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for inventory movements
CREATE TRIGGER inventory_movement_trigger
  AFTER INSERT ON inventory_movements
  FOR EACH ROW
  EXECUTE FUNCTION handle_inventory_movement();

-- Function to handle sale completion and inventory update
CREATE OR REPLACE FUNCTION complete_sale(sale_id UUID)
RETURNS VOID AS $$
DECLARE
  sale_record RECORD;
  item_record RECORD;
  store_id UUID;
  company_id UUID;
BEGIN
  -- Get sale information
  SELECT * INTO sale_record FROM sales WHERE id = sale_id;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Sale not found';
  END IF;
  
  IF sale_record.status = 'completed' THEN
    RAISE EXCEPTION 'Sale already completed';
  END IF;
  
  store_id := sale_record.store_id;
  company_id := sale_record.company_id;
  
  -- Update inventory for each item
  FOR item_record IN 
    SELECT * FROM sale_items WHERE sale_id = sale_id
  LOOP
    -- Create OUT movement for each item
    INSERT INTO inventory_movements (
      company_id, type, product_id, qty, store_from, reason, user_id
    ) VALUES (
      company_id, 'OUT', item_record.product_id, item_record.qty, store_id, 
      'Sale completed', sale_record.cashier_id
    );
  END LOOP;
  
  -- Update sale status
  UPDATE sales SET status = 'completed' WHERE id = sale_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get low stock alerts
CREATE OR REPLACE FUNCTION get_low_stock_alerts(store_id UUID DEFAULT NULL)
RETURNS TABLE (
  product_id UUID,
  product_name TEXT,
  product_sku TEXT,
  store_id UUID,
  store_name TEXT,
  current_qty INTEGER,
  min_qty INTEGER
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id as product_id,
    p.name as product_name,
    p.sku as product_sku,
    i.store_id,
    s.name as store_name,
    i.qty as current_qty,
    i.min_qty
  FROM inventories i
  JOIN products p ON i.product_id = p.id
  JOIN stores s ON i.store_id = s.id
  WHERE i.qty <= i.min_qty
    AND p.active = true
    AND (store_id IS NULL OR i.store_id = store_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


