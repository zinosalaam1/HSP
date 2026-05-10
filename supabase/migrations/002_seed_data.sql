-- ============================================================
-- HSP Seed Data — Products, Variants, Testimonials
-- Run AFTER 001_initial_schema.sql
-- ============================================================

-- Products
INSERT INTO products (id, title, description, price, type, category, orientation, images, inventory_count, featured, bestseller, photographer) VALUES
(
  '11111111-0001-0000-0000-000000000001',
  'Misty Valley',
  'A minimalist landscape capturing the serene beauty of a foggy valley at dawn. Perfect for modern interiors seeking tranquility.',
  129, 'print', 'landscape', 'landscape',
  ARRAY['https://images.unsplash.com/photo-1609829962897-74e376b71572?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080'],
  50, TRUE, TRUE, 'Sarah Chen'
),
(
  '11111111-0002-0000-0000-000000000002',
  'Urban Portrait',
  'Editorial-style portrait with dramatic lighting and minimal composition. High-contrast black and white photography.',
  149, 'print', 'editorial', 'portrait',
  ARRAY['https://images.unsplash.com/photo-1660018322118-184703f102fc?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080'],
  30, TRUE, FALSE, 'Marcus Liu'
),
(
  '11111111-0003-0000-0000-000000000003',
  'Geometric Forms',
  'Abstract architectural study in monochrome. Clean lines and bold shadows create a striking minimalist composition.',
  179, 'print', 'abstract', 'square',
  ARRAY['https://images.unsplash.com/photo-1747727568150-444573cd705a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080'],
  45, FALSE, TRUE, 'Emma Stone'
),
(
  '11111111-0004-0000-0000-000000000004',
  'City Lights',
  'Urban cityscape with long exposure light trails. Modern metropolitan energy captured in a single frame.',
  159, 'print', 'urban', 'landscape',
  ARRAY['https://images.unsplash.com/photo-1598087216773-d02ad98034f1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080'],
  25, FALSE, TRUE, 'David Kim'
),
(
  '11111111-0005-0000-0000-000000000005',
  'Forest Path',
  'Moody nature photography showcasing a mysterious forest trail. Deep greens and atmospheric fog.',
  139, 'print', 'nature', 'portrait',
  ARRAY['https://images.unsplash.com/photo-1613848307701-27667233d0d8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080'],
  40, TRUE, FALSE, 'Sarah Chen'
),
(
  '11111111-0006-0000-0000-000000000006',
  'Timeless Portrait',
  'Classic black and white portrait with timeless appeal. Perfect for editorial and gallery collections.',
  169, 'print', 'portrait', 'portrait',
  ARRAY['https://images.unsplash.com/photo-1506863530036-1efeddceb993?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080'],
  35, FALSE, FALSE, 'Marcus Liu'
),
(
  '11111111-0007-0000-0000-000000000007',
  'Ocean Calm',
  'Minimalist seascape with gentle waves and soft horizon. Peaceful and meditative composition.',
  149, 'print', 'landscape', 'landscape',
  ARRAY['https://images.unsplash.com/photo-1689647829647-2ec4dfa18013?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080'],
  60, TRUE, TRUE, 'Emma Stone'
),
(
  '11111111-0008-0000-0000-000000000008',
  'Desert Dunes',
  'Minimalist desert landscape with flowing sand dunes. Warm tones and soft shadows create depth.',
  159, 'print', 'landscape', 'landscape',
  ARRAY['https://images.unsplash.com/photo-1647857615661-f8925b95f07a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080'],
  42, FALSE, TRUE, 'David Kim'
),
(
  '11111111-0009-0000-0000-000000000009',
  'Mountain Peak',
  'Majestic mountain landscape with dramatic lighting. A testament to nature''s grandeur and scale.',
  189, 'print', 'landscape', 'landscape',
  ARRAY['https://images.unsplash.com/photo-1616392841477-b39ccc3a0215?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080'],
  28, TRUE, FALSE, 'Sarah Chen'
),
(
  '11111111-0010-0000-0000-000000000010',
  'Lightroom Presets — Editorial Collection',
  'Professional preset pack for editorial-style photography. Includes 20 carefully crafted presets for Lightroom.',
  49, 'preset', 'editorial', 'square',
  ARRAY['https://images.unsplash.com/photo-1506863530036-1efeddceb993?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080'],
  999, FALSE, TRUE, 'Marcus Liu'
),
(
  '11111111-0011-0000-0000-000000000011',
  'Portrait Photography Session',
  '2-hour professional portrait session with up to 20 edited high-resolution images. Perfect for personal branding.',
  450, 'service', 'portrait', 'landscape',
  ARRAY['https://images.unsplash.com/photo-1618661148759-0d481c0c2116?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080'],
  10, TRUE, FALSE, 'Emma Stone'
),
(
  '11111111-0012-0000-0000-000000000012',
  'Premium Oak Frame — 16x20"',
  'Handcrafted oak wood frame with museum-quality glass. Perfect complement to your fine art prints.',
  89, 'frame', 'portrait', 'portrait',
  ARRAY['https://images.unsplash.com/photo-1506863530036-1efeddceb993?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080'],
  75, FALSE, FALSE, 'HSP Studio'
);

-- Variants
INSERT INTO product_variants (product_id, size, format, price) VALUES
('11111111-0001-0000-0000-000000000001', '8x10"',  'Matte',  129),
('11111111-0001-0000-0000-000000000001', '16x20"', 'Matte',  249),
('11111111-0001-0000-0000-000000000001', '24x36"', 'Matte',  399),
('11111111-0001-0000-0000-000000000001', '16x20"', 'Glossy', 269),
('11111111-0002-0000-0000-000000000002', '8x12"',  'Matte',  149),
('11111111-0002-0000-0000-000000000002', '12x18"', 'Matte',  229),
('11111111-0002-0000-0000-000000000002', '16x24"', 'Matte',  349),
('11111111-0003-0000-0000-000000000003', '12x12"', 'Matte',  179),
('11111111-0003-0000-0000-000000000003', '20x20"', 'Matte',  329),
('11111111-0003-0000-0000-000000000003', '30x30"', 'Matte',  499),
('11111111-0004-0000-0000-000000000004', '12x16"', 'Matte',  159),
('11111111-0004-0000-0000-000000000004', '18x24"', 'Matte',  279),
('11111111-0004-0000-0000-000000000004', '24x32"', 'Glossy', 419),
('11111111-0005-0000-0000-000000000005', '8x12"',  'Matte',  139),
('11111111-0005-0000-0000-000000000005', '16x24"', 'Matte',  269),
('11111111-0006-0000-0000-000000000006', '11x14"', 'Matte',  169),
('11111111-0006-0000-0000-000000000006', '16x20"', 'Matte',  289),
('11111111-0007-0000-0000-000000000007', '12x18"', 'Matte',  149),
('11111111-0007-0000-0000-000000000007', '20x30"', 'Matte',  299),
('11111111-0007-0000-0000-000000000007', '30x45"', 'Glossy', 549),
('11111111-0008-0000-0000-000000000008', '16x20"', 'Matte',  159),
('11111111-0008-0000-0000-000000000008', '24x30"', 'Matte',  329),
('11111111-0009-0000-0000-000000000009', '16x24"', 'Matte',  189),
('11111111-0009-0000-0000-000000000009', '24x36"', 'Matte',  389),
('11111111-0009-0000-0000-000000000009', '32x48"', 'Matte',  649);

-- Testimonials
INSERT INTO testimonials (name, role, content, is_published) VALUES
('Jessica Moore', 'Interior Designer',
 'The quality of HSP prints is exceptional. The minimalist aesthetic perfectly complements modern interior spaces. My clients are always impressed.',
 TRUE),
('Alex Thompson', 'Creative Director',
 'HSP has become my go-to source for premium photography. The curation is impeccable, and the print quality is museum-grade.',
 TRUE),
('Maria Rodriguez', 'Brand Strategist',
 'Working with HSP for our office art has elevated our brand presence. The service is professional and the imagery is timeless.',
 TRUE);
