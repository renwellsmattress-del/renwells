-- ============================================================================
-- RENWELLS MATTRESS - INITIAL DEMO SEED DATA
-- All demo products and reviews are marked with is_demo = true so admins can
-- easily identify, edit, or replace them from the Admin Panel.
-- ============================================================================

-- 1. CATEGORIES (Configured by Admin)
insert into public.categories (id, name, slug, description, image_url, display_order, is_active, seo_title, seo_description)
values
  ('11111111-1111-4111-8111-111111111101', 'Pocket Spring Mattress', 'pocket-spring-mattress', 'Individually wrapped pocket coil mattresses engineered for zero partner disturbance and zoned spinal support.', '/images/pocket-spring.jpg', 1, true, 'Pocket Spring Mattress | RENWELLS MATTRESS', 'Shop ISO 9001:2015 certified pocket spring mattresses manufactured by Renwells Enterprise LLP in Ahmedabad.'),
  ('11111111-1111-4111-8111-111111111102', 'PU Foam Mattress', 'pu-foam-mattress', 'High-density orthopedic polyurethane foam mattresses designed for firm posture alignment and breathable everyday comfort.', '/images/pu-foam.jpg', 2, true, 'PU Foam Mattress | RENWELLS MATTRESS', 'Explore durable high-density PU foam mattresses by Renwells Mattress in standard and custom sizes.'),
  ('11111111-1111-4111-8111-111111111103', 'Premium Mattress', 'premium-mattress', 'Euro-top & hybrid multi-layer luxury mattresses combining memory foam quilting with supportive core engineering.', '/images/premium-mattress.jpg', 3, true, 'Premium Mattress | RENWELLS MATTRESS', 'Discover Renwells Premium Euro-Top and hybrid mattresses crafted for deep restorative sleep.'),
  ('11111111-1111-4111-8111-111111111104', 'Pillows & Accessories', 'pillows-accessories', 'Ergonomic memory foam pillows, microfiber sleep pillows, and breathable mattress protectors.', '/images/pillows.jpg', 4, true, 'Pillows & Sleep Accessories | RENWELLS MATTRESS', 'Complete your bedroom with Renwells ergonomic pillows and sleep accessories.')
on conflict (slug) do nothing;

-- 2. DEMO PRODUCTS (Clearly labelled is_demo = true)
insert into public.products (id, category_id, name, slug, sku_prefix, short_description, description, material, thickness_options, warranty, firmness, highlights, is_best_seller, is_featured, is_active, is_demo, display_order, seo_title, seo_description)
values
  (
    '22222222-2222-4222-8222-222222222201',
    '11111111-1111-4111-8111-111111111101',
    'Renwells OrthoCoil Pocket Spring [Demo]',
    'renwells-orthocoil-pocket-spring-demo',
    'RW-PS-OC',
    'Zero-motion-transfer pocket spring mattress with breathable knitted top quilt and reinforced edge support.',
    'Engineered at our Ahmedabad manufacturing facility, the Renwells OrthoCoil Pocket Spring mattress features individually encased tempered steel coils that contour independently to your body. Paired with a high-resilience comfort quilt, it minimizes partner disturbance and promotes healthy spinal alignment.',
    'Tempered Pocket Springs + High-Resilience PU Comfort Layer + Breathable Knitted Fabric',
    '6 inch, 8 inch',
    '7 Years Manufacturer Warranty (Admin Configurable)',
    'Medium Firm',
    array['Individually wrapped pocket coils for zero partner disturbance', 'Breathable quilted knitted top cover', 'Reinforced perimeter foam encasement', 'Available in 6x4, 6x5, 6x6, 6x7 ft & custom sizes'],
    true, true, true, true, 1,
    'Renwells OrthoCoil Pocket Spring Mattress | RENWELLS MATTRESS',
    'Buy Renwells OrthoCoil Pocket Spring Mattress with zero motion transfer and custom sizing.'
  ),
  (
    '22222222-2222-4222-8222-222222222202',
    '11111111-1111-4111-8111-111111111102',
    'Renwells DuraFirm PU Foam [Demo]',
    'renwells-durafirm-pu-foam-demo',
    'RW-PU-DF',
    'High-density orthopedic PU foam mattress with 3D air-mesh side gusset for firm back support.',
    'Built for sleepers seeking dependable orthopedic firmness, Renwells DuraFirm uses multi-density virgin polyurethane foam layers bonded with precision precision-cut ventilation channels. The 3D breathable cyan side mesh promotes continuous airflow suited for Indian climates.',
    'High-Density Virgin PU Foam + Breathable 3D Air-Mesh Border + Soft Knitted Cover',
    '5 inch, 6 inch',
    '5 Years Manufacturer Warranty (Admin Configurable)',
    'Firm Orthopedic',
    array['High-density virgin PU foam core resists sagging', '3D air-mesh side gusset for thermal ventilation', 'Balanced firm support for back & stomach sleepers', 'Custom size cutting available directly from factory'],
    true, true, true, true, 2,
    'Renwells DuraFirm PU Foam Mattress | RENWELLS MATTRESS',
    'Shop high-density orthopedic PU Foam mattresses direct from Renwells Enterprise LLP.'
  ),
  (
    '22222222-2222-4222-8222-222222222203',
    '11111111-1111-4111-8111-111111111103',
    'Renwells Royale Euro-Top Hybrid [Demo]',
    'renwells-royale-euro-top-hybrid-demo',
    'RW-PR-RY',
    'Flagship multi-layer Euro-Top hybrid combining cooling gel memory foam with zoned pocket springs.',
    'Our flagship luxury sleep system pairs a plush diamond-quilted Euro-Top finish with pressure-relieving gel memory foam and a responsive pocketed coil base. Designed for hotel-grade plushness without sacrificing deep lumbar support.',
    'Gel Memory Foam + HR Transition Foam + Zoned Pocket Spring Core + Organic Cotton Blend Knit',
    '8 inch, 10 inch',
    '10 Years Manufacturer Warranty (Admin Configurable)',
    'Medium Plush',
    array['Plush Euro-Top quilted comfort crown', 'Gel-infused memory foam relieves shoulder & hip pressure', 'Zoned pocket spring core for lumbar support', 'Tailored double-piped luxury borders'],
    true, true, true, true, 3,
    'Renwells Royale Euro-Top Hybrid Mattress | RENWELLS MATTRESS',
    'Experience luxury hotel-grade sleep with the Renwells Royale Euro-Top Hybrid mattress.'
  ),
  (
    '22222222-2222-4222-8222-222222222204',
    '11111111-1111-4111-8111-111111111104',
    'Renwells ErgoContour Memory Pillow Set [Demo]',
    'renwells-ergocontour-memory-pillow-demo',
    'RW-AC-EP',
    'Contoured cervical memory foam & plush microfiber pillow duo with washable breathable cover.',
    'Designed to complement Renwells mattresses, our ergonomic pillow range supports natural cervical curvature for side and back sleepers, encased in a removable, breathable zippered cover.',
    'Molded Visco-Elastic Memory Foam + Breathable Knitted Zippered Cover',
    'Standard Contour (5 inch / 4 inch)',
    '2 Years Manufacturer Warranty (Admin Configurable)',
    'Adaptive Medium',
    array['Ergonomic cervical neck alignment', 'Removable & washable breathable cover', 'Turquoise piped tailored finish', 'Set of 2 pillows'],
    true, false, true, true, 4,
    'Renwells ErgoContour Memory Pillow | RENWELLS MATTRESS',
    'Ergonomic memory foam pillows designed for proper neck support.'
  )
on conflict (slug) do nothing;

-- 3. PRODUCT IMAGES
insert into public.product_images (product_id, image_url, alt_text, display_order, is_primary)
values
  ('22222222-2222-4222-8222-222222222201', '/images/pocket-spring.jpg', 'Renwells OrthoCoil Pocket Spring Mattress side studio view', 1, true),
  ('22222222-2222-4222-8222-222222222201', '/images/mattress-layers.jpg', 'Multi-layer pocket spring and comfort foam cutaway', 2, false),
  ('22222222-2222-4222-8222-222222222202', '/images/pu-foam.jpg', 'Renwells DuraFirm PU Foam Mattress with cyan breathable mesh', 1, true),
  ('22222222-2222-4222-8222-222222222202', '/images/mattress-layers.jpg', 'High-density foam layer structure', 2, false),
  ('22222222-2222-4222-8222-222222222203', '/images/premium-mattress.jpg', 'Renwells Royale Euro-Top Hybrid Mattress in modern bedroom', 1, true),
  ('22222222-2222-4222-8222-222222222203', '/images/mattress-layers.jpg', 'Hybrid Euro-Top internal layer architecture', 2, false),
  ('22222222-2222-4222-8222-222222222203', '/images/hero-bedroom.jpg', 'Renwells Royale luxury bedroom styling', 3, false),
  ('22222222-2222-4222-8222-222222222204', '/images/pillows.jpg', 'Renwells ErgoContour Memory Pillow pair', 1, true);

-- 4. PRODUCT VARIANTS (Configurable sizes: 6x4, 6x5, 6x6, 6x7, Custom)
insert into public.product_variants (product_id, size_label, dimensions_inches, thickness, sku, mrp, selling_price, stock_quantity, is_custom_size, is_active)
values
  -- OrthoCoil Pocket Spring
  ('22222222-2222-4222-8222-222222222201', '6 × 4 feet', '72 × 48 in', '6 inch', 'RW-PS-OC-6X4-6', 18500, 13999, 18, false, true),
  ('22222222-2222-4222-8222-222222222201', '6 × 5 feet', '72 × 60 in', '6 inch', 'RW-PS-OC-6X5-6', 22500, 16999, 24, false, true),
  ('22222222-2222-4222-8222-222222222201', '6 × 6 feet', '72 × 72 in', '8 inch', 'RW-PS-OC-6X6-8', 27900, 20999, 15, false, true),
  ('22222222-2222-4222-8222-222222222201', '6 × 7 feet', '72 × 84 in', '8 inch', 'RW-PS-OC-6X7-8', 31900, 23999, 8, false, true),
  ('22222222-2222-4222-8222-222222222201', 'Custom sizes', 'Custom L × W', '6 inch / 8 inch', 'RW-PS-OC-CUST', 25000, 18999, 50, true, true),
  -- DuraFirm PU Foam
  ('22222222-2222-4222-8222-222222222202', '6 × 4 feet', '72 × 48 in', '5 inch', 'RW-PU-DF-6X4-5', 12500, 9499, 25, false, true),
  ('22222222-2222-4222-8222-222222222202', '6 × 5 feet', '72 × 60 in', '6 inch', 'RW-PU-DF-6X5-6', 15500, 11799, 30, false, true),
  ('22222222-2222-4222-8222-222222222202', '6 × 6 feet', '72 × 72 in', '6 inch', 'RW-PU-DF-6X6-6', 18500, 13999, 20, false, true),
  ('22222222-2222-4222-8222-222222222202', '6 × 7 feet', '72 × 84 in', '6 inch', 'RW-PU-DF-6X7-6', 21500, 16299, 10, false, true),
  ('22222222-2222-4222-8222-222222222202', 'Custom sizes', 'Custom L × W', '5 inch / 6 inch', 'RW-PU-DF-CUST', 17500, 13299, 50, true, true),
  -- Royale Euro-Top Hybrid
  ('22222222-2222-4222-8222-222222222203', '6 × 5 feet', '72 × 60 in', '8 inch', 'RW-PR-RY-6X5-8', 32500, 24999, 14, false, true),
  ('22222222-2222-4222-8222-222222222203', '6 × 6 feet', '72 × 72 in', '8 inch', 'RW-PR-RY-6X6-8', 38500, 28999, 12, false, true),
  ('22222222-2222-4222-8222-222222222203', '6 × 7 feet', '72 × 84 in', '10 inch', 'RW-PR-RY-6X7-10', 44900, 33999, 6, false, true),
  ('22222222-2222-4222-8222-222222222203', 'Custom sizes', 'Custom L × W', '8 inch / 10 inch', 'RW-PR-RY-CUST', 36000, 27499, 50, true, true),
  -- ErgoContour Pillow Set
  ('22222222-2222-4222-8222-222222222204', 'Standard Pair (Set of 2)', '27 × 17 in', '5 inch', 'RW-AC-EP-PAIR', 4200, 2799, 45, false, true)
on conflict (sku) do nothing;

-- 5. SHIPPING RULES & SAMPLE PINCODES (Admin configurable)
insert into public.shipping_rules (name, base_shipping_charge, free_shipping_threshold, estimated_delivery_text, is_active)
values ('Standard India Surface Freight (Demo Config)', 500, 10000, 'Dispatched from Ahmedabad factory; transit time depends on PIN code', true);

insert into public.serviceable_pincodes (pincode, city, state, shipping_charge_override, estimated_days, cod_available, is_serviceable)
values
  ('380022', 'Ahmedabad (Baherampura)', 'Gujarat', 0, '2-3 business days', true, true),
  ('380001', 'Ahmedabad', 'Gujarat', 0, '2-3 business days', true, true),
  ('380015', 'Ahmedabad (Satellite)', 'Gujarat', 0, '2-3 business days', true, true),
  ('395007', 'Surat', 'Gujarat', 350, '3-5 business days', true, true),
  ('390001', 'Vadodara', 'Gujarat', 350, '3-5 business days', true, true),
  ('360001', 'Rajkot', 'Gujarat', 400, '3-5 business days', true, true),
  ('400001', 'Mumbai', 'Maharashtra', 500, '4-6 business days', true, true),
  ('110001', 'New Delhi', 'Delhi', 650, '5-7 business days', false, true),
  ('560001', 'Bengaluru', 'Karnataka', 700, '6-8 business days', false, true)
on conflict (pincode) do nothing;

-- 6. COUPONS
insert into public.coupons (code, description, discount_type, discount_value, min_order_amount, max_discount_amount, usage_limit, is_active)
values
  ('RENWELLS10', 'Demo Welcome Offer: 10% off on orders above ₹8,000', 'percentage', 10, 8000, 3500, 500, true),
  ('SLEEP1000', 'Demo Flat ₹1,000 off on orders above ₹15,000', 'fixed', 1000, 15000, 1000, 200, true)
on conflict (code) do nothing;

-- 7. DEMO REVIEWS (Clearly flagged is_demo = true)
insert into public.reviews (product_id, customer_name, city, rating, title, comment, is_verified_purchase, is_approved, is_demo)
values
  ('22222222-2222-4222-8222-222222222201', 'Demo Customer – Rajesh Patel', 'Ahmedabad', 5, 'Zero disturbance & great stitching', 'Sample demo review: Upgraded to the 6x6 OrthoCoil and noticed immediate lumbar comfort and neat edge finishing.', true, true, true),
  ('22222222-2222-4222-8222-222222222202', 'Demo Customer – Meera Shah', 'Vadodara', 5, 'Firm support for back comfort', 'Sample demo review: The DuraFirm PU Foam mattress stays supportive without sinking. Direct factory guidance helped pick the right thickness.', true, true, true),
  ('22222222-2222-4222-8222-222222222203', 'Demo Customer – Vikram Desai', 'Surat', 5, 'Hotel-like Euro-Top feel', 'Sample demo review: Royale Euro-Top feels plush on top while keeping steady support underneath.', true, true, true);

-- 8. BANNERS
insert into public.banners (title, subtitle, cta_primary_text, cta_primary_link, cta_secondary_text, cta_secondary_link, image_url, position, display_order, is_active)
values
  (
    'Experience the Science of Better Sleep',
    'Premium Comfort. Quality Craftsmanship. Better Living.',
    'SHOP MATTRESSES',
    '/mattresses',
    'EXPLORE COLLECTION',
    '/premium-mattress',
    '/images/hero-bedroom.jpg',
    'hero',
    1,
    true
  );

-- 9. BLOG POSTS
insert into public.blog_posts (title, slug, excerpt, content, cover_image, category_tag, author_name, seo_title, seo_description, is_published, published_at)
values
  (
    'Pocket Spring vs. PU Foam Mattress: How to Choose for Indian Homes',
    'pocket-spring-vs-pu-foam-mattress-guide',
    'Understand the structural difference between individually wrapped pocket coils and high-density PU foam before choosing your next mattress.',
    'Choosing between a Pocket Spring mattress and a High-Density PU Foam mattress depends on your sleeping posture, firmness preference, and room ventilation.\n\nPocket Spring mattresses use individually encased steel coils that move independently, reducing motion transfer for couples and offering responsive bounce.\n\nHigh-Density PU Foam mattresses deliver uniform, firm orthopedic support with zero spring feel, ideal for sleepers who prefer a steady surface.\n\nAt Renwells Enterprise LLP in Ahmedabad, every mattress is manufactured under ISO 9001:2015 quality systems with standard and custom dimensions.',
    '/images/mattress-layers.jpg',
    'Buying Guide',
    'Renwells Sleep Research Desk',
    'Pocket Spring vs PU Foam Mattress Guide | RENWELLS MATTRESS',
    'Compare pocket spring and PU foam mattresses to pick the right support and size for your bedroom.',
    true,
    now()
  ),
  (
    'Complete Mattress Size Guide: 6×4, 6×5, 6×6, 6×7 & Custom Sizes',
    'indian-mattress-size-guide-custom-sizing',
    'Measure your bed frame accurately and learn which standard or custom Renwells mattress dimension fits your bedroom best.',
    'Before ordering a mattress, measure the inner bed frame length and width in inches or feet.\n\nCommon Indian sizes manufactured at Renwells:\n- 6 × 4 feet (72 × 48 in): Ideal for single sleepers wanting extra shoulder room.\n- 6 × 5 feet (72 × 60 in): Standard Queen size for couples and compact master bedrooms.\n- 6 × 6 feet (72 × 72 in): King size offering generous personal space.\n- 6 × 7 feet (72 × 84 in): Extended King for spacious bedrooms.\n- Custom Sizes: Crafted to your exact cot dimensions directly at our Ahmedabad plant.',
    '/images/hero-bedroom.jpg',
    'Size Guide',
    'Renwells Sleep Research Desk',
    'Mattress Size Guide India (6x4, 6x5, 6x6, 6x7 & Custom) | RENWELLS',
    'Learn standard Indian mattress dimensions and how to order custom-sized mattresses from Renwells.',
    true,
    now()
  );

-- 10. WEBSITE SETTINGS
insert into public.website_settings (key, value)
values
  ('general', '{
    "brandName": "RENWELLS MATTRESS",
    "companyName": "RENWELLS ENTERPRISE LLP",
    "logoUrl": "/logo.png",
    "announcementText": "ISO 9001:2015 Certified Manufacturing | Custom Mattress Sizes Available | Call +91 97239 28016 / +91 99787 29038",
    "phonePrimary": "9723928016",
    "phoneSecondary": "9978729038",
    "whatsappNumber": "919723928016",
    "email": "renwellsmattress@gmail.com",
    "address": "Plot No. 7, New Amin State, Gujarat Wagh Bridge, Suresh Farm Road, Gulbai Nagar, Baherampura, Ahmedabad, Gujarat, India.",
    "certification": "ISO 9001:2015",
    "instagramUrl": "https://www.instagram.com/renwells.mattress/",
    "facebookUrl": "https://www.facebook.com/share/1Ki1jaD36B/",
    "googleBusinessUrl": "https://share.google/y6sAFPlnhfU4Ge44a",
    "showDemoBanner": true
  }'::jsonb),
  ('seo', '{
    "siteTitle": "RENWELLS MATTRESS | Experience the Science of Better Sleep",
    "titleTemplate": "%s | RENWELLS MATTRESS",
    "defaultDescription": "ISO 9001:2015 certified mattress manufacturer in Ahmedabad by Renwells Enterprise LLP. Shop Pocket Spring, PU Foam, Premium Euro-Top mattresses & pillows.",
    "canonicalBaseUrl": "https://renwellsmattress.com",
    "gaMeasurementId": "",
    "gscVerification": ""
  }'::jsonb)
on conflict (key) do nothing;
