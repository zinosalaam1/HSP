-- ============================================================
-- RPC: Decrement product inventory on order
-- ============================================================
CREATE OR REPLACE FUNCTION decrement_inventory(p_product_id UUID, p_quantity INTEGER)
RETURNS VOID AS $$
BEGIN
  UPDATE products
  SET inventory_count = GREATEST(0, inventory_count - p_quantity)
  WHERE id = p_product_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- Storage bucket for product images
-- Run separately or via Supabase dashboard
-- ============================================================
-- INSERT INTO storage.buckets (id, name, public)
-- VALUES ('product-images', 'product-images', true)
-- ON CONFLICT DO NOTHING;

-- Storage policy: anyone can read, only admins can upload
-- CREATE POLICY "Public read product images"
-- ON storage.objects FOR SELECT USING (bucket_id = 'product-images');

-- CREATE POLICY "Admins can upload product images"
-- ON storage.objects FOR INSERT WITH CHECK (
--   bucket_id = 'product-images' AND
--   EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
-- );
