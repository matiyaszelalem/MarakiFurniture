-- Initial schema for MarakiFurniture
-- Run this in the Supabase SQL editor (https://app.supabase.com)

BEGIN;

-- Products table
CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  product_key TEXT UNIQUE,
  name_en TEXT,
  name_am TEXT,
  category TEXT,
  material TEXT,
  price_val INTEGER,
  price_display TEXT,
  rating INTEGER,
  in_stock BOOLEAN,
  gradient TEXT
);

-- Testimonials
CREATE TABLE IF NOT EXISTS testimonials (
  id SERIAL PRIMARY KEY,
  name_en TEXT,
  name_am TEXT,
  role_key TEXT,
  quote_key TEXT,
  initials TEXT
);

-- Companies / trust bar
CREATE TABLE IF NOT EXISTS companies (
  id SERIAL PRIMARY KEY,
  name TEXT
);

-- Navigation links
CREATE TABLE IF NOT EXISTS nav_links (
  id SERIAL PRIMARY KEY,
  href TEXT,
  label_key TEXT,
  sort_order INTEGER DEFAULT 0
);

-- Footer links
CREATE TABLE IF NOT EXISTS footer_links (
  id SERIAL PRIMARY KEY,
  href TEXT,
  label_key TEXT,
  section TEXT,
  sort_order INTEGER DEFAULT 0
);

COMMIT;

-- Seed data (products)
INSERT INTO products (product_key, name_en, category, material, price_val, price_display, rating, in_stock, gradient)
VALUES
('wanzaDining','Wanza Dining Table','Dining','Wanza',45000,'45,000 ETB',5,TRUE,'from-[#D2B48C]/30 via-[#CD853F]/15 to-[#8B4513]/25'),
('zigbaArmchair','Zigba Armchair','Living Room','Zigba',18500,'18,500 ETB',4,TRUE,'from-[#F5F5DC]/40 via-[#DEB887]/20 to-[#8B4513]/10'),
('boleCredenza','Bole Credenza','Office','Wanza',32000,'32,000 ETB',5,TRUE,'from-[#8B4513]/30 via-[#A0522D]/15 to-[#2A2312]/20'),
('kossoBed','Kosso Bed Frame','Bedroom','Kosso',55000,'55,000 ETB',5,FALSE,'from-[#CD853F]/35 via-[#8B4513]/20 to-[#4A2C11]/30'),
('mesobTable','Mesob Coffee Table','Living Room','Wanza',15000,'15,000 ETB',4,TRUE,'from-[#D2B48C]/40 via-[#8B4513]/10 to-[#CD853F]/20'),
('shegerBookshelf','Sheger Bookshelf','Office','Zigba',28000,'28,000 ETB',4,TRUE,'from-[#F5F5DC]/30 via-[#DEB887]/20 to-[#A0522D]/10'),
('baleBench','Bale Outdoor Bench','Outdoor','Bamboo',22000,'22,000 ETB',5,TRUE,'from-[#E9DCC9]/40 via-[#CD853F]/10 to-[#2A2312]/15'),
('awashSideboard','Awash Sideboard','Dining','Wanza',38000,'38,000 ETB',4,TRUE,'from-[#CD853F]/25 via-[#A0522D]/15 to-[#8B4513]/25'),
('lalibelaChair','Lalibela Lounge Chair','Living Room','Kosso',24500,'24,500 ETB',5,TRUE,'from-[#8B4513]/35 via-[#4A2C11]/20 to-[#2A2312]/40'),
('tanaNightstand','Tana Nightstand','Bedroom','Wanza',9500,'9,500 ETB',4,TRUE,'from-[#D2B48C]/30 via-[#CD853F]/10 to-[#8B4513]/10'),
('gonderDesk','Gonder Desk','Office','Zigba',29000,'29,000 ETB',5,TRUE,'from-[#F5F5DC]/45 via-[#DEB887]/25 to-[#8B4513]/20'),
('semienRocker','Semien Rocking Chair','Outdoor','Zigba',16500,'16,500 ETB',4,FALSE,'from-[#E9DCC9]/30 via-[#DEB887]/15 to-[#8B4513]/15'),
('abayChair','Abay Dining Chair','Dining','Zigba',8500,'8,500 ETB',4,TRUE,NULL),
('entotoBed','Entoto Canopy Bed','Bedroom','Kerero',65000,'65,000 ETB',5,TRUE,NULL),
('sodereLounger','Sodere Sun Lounger','Outdoor','Bamboo',19000,'19,000 ETB',4,TRUE,NULL),
('zwayTables','Zway Nested Tables','Living Room','Wanza',12500,'12,500 ETB',4,TRUE,NULL)
ON CONFLICT (product_key) DO NOTHING;

-- Seed testimonials
INSERT INTO testimonials (name_en, name_am, role_key, quote_key, initials)
VALUES
('Aster Demissie','አስቴር ደሚሴ','testimonials.roles.aster','testimonials.quotes.aster','AD'),
('Michael Kebede','ሚካኤል ከበደ','testimonials.roles.michael','testimonials.quotes.michael','MK'),
('Selamawit Tadesse','ሰላማዊት ታደሰ','testimonials.roles.selamawit','testimonials.quotes.selamawit','ST')
ON CONFLICT DO NOTHING;

-- Seed companies
INSERT INTO companies (name) VALUES
('ADDIS LIVING'),
('HABESHA DECOR'),
('SELAMTA MAG'),
('CAPITAL HOTEL'),
('HYATT REGENCY'),
('SHERATON ADDIS')
ON CONFLICT DO NOTHING;

-- Nav links
INSERT INTO nav_links (href, label_key, sort_order) VALUES
('/gallery','nav.gallery',1),
('/marketplace','nav.marketplace',2),
('/about','nav.about',3),
('/contact','nav.contact',4)
ON CONFLICT DO NOTHING;

-- Footer links (by section)
INSERT INTO footer_links (href, label_key, section, sort_order) VALUES
('/gallery','footer.links.ourStory','collections',1),
('/marketplace','footer.links.showroom','collections',2),
('/about','footer.links.customOrders','collections',3),
('/contact','footer.links.sustainability','collections',4),
('#','footer.links.privacy','legal',1),
('#','footer.links.terms','legal',2),
('#','footer.links.cookie','legal',3)
ON CONFLICT DO NOTHING;

-- End of migration
