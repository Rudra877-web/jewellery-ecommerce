-- Idempotent schema migration for Shree Fashion Jewellery updates
-- Ensures production PostgreSQL matches prisma/schema.prisma cleanly

-- 1. Product attributes & clearance fields
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "sizes" TEXT;
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "colors" TEXT;
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "groupId" TEXT;
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "isClearance" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "clearancePrice" DOUBLE PRECISION;

CREATE INDEX IF NOT EXISTS "Product_isClearance_idx" ON "Product"("isClearance");
CREATE INDEX IF NOT EXISTS "Product_groupId_idx" ON "Product"("groupId");

-- 2. OrderItem variant attributes
ALTER TABLE "OrderItem" ADD COLUMN IF NOT EXISTS "size" TEXT;
ALTER TABLE "OrderItem" ADD COLUMN IF NOT EXISTS "color" TEXT;

-- 3. AdminSettings branding & pincode mode
ALTER TABLE "AdminSettings" ADD COLUMN IF NOT EXISTS "siteName" TEXT NOT NULL DEFAULT 'Shree Fashion Jewellery';
ALTER TABLE "AdminSettings" ADD COLUMN IF NOT EXISTS "siteLogo" TEXT NOT NULL DEFAULT '/images/logo.png';
ALTER TABLE "AdminSettings" ADD COLUMN IF NOT EXISTS "pincodeMode" TEXT NOT NULL DEFAULT 'BLACKLIST';

UPDATE "AdminSettings"
SET "siteName" = 'Shree Fashion Jewellery',
    "siteLogo" = '/images/logo.png'
WHERE "id" = 'default';

INSERT INTO "AdminSettings" ("id", "siteName", "siteLogo", "pincodeMode", "ownerWhatsappNumber", "updatedAt")
VALUES ('default', 'Shree Fashion Jewellery', '/images/logo.png', 'BLACKLIST', '+916352273970', CURRENT_TIMESTAMP)
ON CONFLICT ("id") DO NOTHING;

-- 4. PincodeRule table
CREATE TABLE IF NOT EXISTS "PincodeRule" (
    "id" TEXT NOT NULL,
    "pincode" TEXT NOT NULL,
    "city" TEXT,
    "state" TEXT,
    "type" TEXT NOT NULL DEFAULT 'BLACKLIST',
    "reason" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PincodeRule_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "PincodeRule_pincode_key" ON "PincodeRule"("pincode");
CREATE INDEX IF NOT EXISTS "PincodeRule_pincode_idx" ON "PincodeRule"("pincode");
CREATE INDEX IF NOT EXISTS "PincodeRule_type_idx" ON "PincodeRule"("type");
CREATE INDEX IF NOT EXISTS "PincodeRule_isActive_idx" ON "PincodeRule"("isActive");

-- 5. Promotion table
CREATE TABLE IF NOT EXISTS "Promotion" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "code" TEXT,
    "discountPercent" DOUBLE PRECISION DEFAULT 0,
    "bannerText" TEXT,
    "targetType" TEXT NOT NULL DEFAULT 'ALL',
    "targetId" TEXT,
    "festivalName" TEXT,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "channel" TEXT NOT NULL DEFAULT 'ALL',
    "productLink" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Promotion_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "Promotion_startDate_idx" ON "Promotion"("startDate");
CREATE INDEX IF NOT EXISTS "Promotion_endDate_idx" ON "Promotion"("endDate");
CREATE INDEX IF NOT EXISTS "Promotion_isActive_idx" ON "Promotion"("isActive");

-- 6. Seed default blacklisted pincodes if table is empty
INSERT INTO "PincodeRule" ("id", "pincode", "city", "state", "type", "reason", "isActive", "updatedAt")
VALUES
  ('pin_383205', '383205', 'Sabarkantha', 'Gujarat', 'BLACKLIST', 'Unserviceable courier route / remote destination', true, CURRENT_TIMESTAMP),
  ('pin_799001', '799001', 'Agartala', 'Tripura', 'BLACKLIST', 'Remote courier transit restriction', true, CURRENT_TIMESTAMP),
  ('pin_795001', '795001', 'Imphal', 'Manipur', 'BLACKLIST', 'High RTO / Border courier delay', true, CURRENT_TIMESTAMP),
  ('pin_190001', '190001', 'Srinagar', 'Jammu & Kashmir', 'BLACKLIST', 'Hazardous air route security delay', true, CURRENT_TIMESTAMP)
ON CONFLICT ("pincode") DO NOTHING;

-- 7. Seed default festive promotions if missing
INSERT INTO "Promotion" ("id", "title", "description", "code", "discountPercent", "bannerText", "targetType", "festivalName", "startDate", "endDate", "isActive", "channel", "updatedAt")
VALUES
  ('promo_clearance_50', 'Clearance Blowout Sale', 'Special festive clearance savings on Anti-Tarnish & Waterproof fashion jewellery.', 'CLEARANCE50', 50, 'CLEARANCE SALE: Extra 50% OFF Selected Pieces!', 'ALL', 'Clearance', '2026-01-01T00:00:00Z', '2027-12-31T23:59:59Z', true, 'ALL', CURRENT_TIMESTAMP),
  ('promo_diwali_30', 'Diwali Mahotsav - Anti-Tarnish Glow', 'Celebrate with 30% OFF Waterproof Kundan & Polki jewellery.', 'DIWALI30', 30, 'Diwali Special: Flat 30% OFF!', 'ALL', 'Diwali', '2026-10-25T00:00:00Z', '2026-11-15T23:59:59Z', true, 'ALL', CURRENT_TIMESTAMP)
ON CONFLICT ("id") DO NOTHING;

-- 8. Pivot existing catalog rows in DB to Anti-Tarnish & Waterproof Fashion Jewellery (if still tagged with old 22K/925 data)
UPDATE "Product"
SET
  "metal" = 'Anti-Tarnish Brass & Stainless Steel',
  "purity" = '18K Micro Gold Plating / PVD',
  "name" = REPLACE(REPLACE(REPLACE(REPLACE("name", '22K Gold', '18K Gold Plated'), '925 Pure Silver', 'Anti-Tarnish Silver Rhodium'), '925 Sterling Silver', 'Anti-Tarnish Silver Rhodium'), '22K', '18K PVD'),
  "description" = REPLACE(REPLACE(REPLACE(REPLACE("description", '22K Gold', '18K Gold Plated'), 'BIS Hallmarked', 'Anti-Tarnish Certified'), 'Hallmarked', 'Waterproof & Anti-Tarnish'), '925 Sterling Silver', 'Anti-Tarnish Silver Rhodium'),
  "sizes" = CASE
    WHEN LOWER("slug") LIKE '%ring%' OR LOWER("name") LIKE '%ring%' THEN COALESCE("sizes", 'Free Size (Adjustable),Size 12,Size 14,Size 16,Size 18')
    WHEN LOWER("slug") LIKE '%bangle%' OR LOWER("slug") LIKE '%kada%' THEN COALESCE("sizes", '2.4,2.6,2.8,Openable / Adjustable')
    WHEN LOWER("slug") LIKE '%necklace%' OR LOWER("name") LIKE '%haaram%' OR LOWER("name") LIKE '%choker%' THEN COALESCE("sizes", 'Standard (With Adjustable Dori)')
    ELSE "sizes"
  END,
  "colors" = CASE
    WHEN LOWER("slug") LIKE '%ring%' OR LOWER("slug") LIKE '%bangle%' OR LOWER("slug") LIKE '%kada%' THEN COALESCE("colors", '18K Gold Plated,Rose Gold,Silver Rhodium')
    WHEN LOWER("slug") LIKE '%earring%' OR LOWER("name") LIKE '%jhumka%' THEN COALESCE("colors", '18K Gold Plated,Silver Rhodium')
    ELSE "colors"
  END,
  "groupId" = CASE
    WHEN LOWER("slug") LIKE '%ring%' OR LOWER("name") LIKE '%ring%' THEN COALESCE("groupId", 'GRP-RINGS')
    WHEN LOWER("slug") LIKE '%bangle%' OR LOWER("slug") LIKE '%kada%' THEN COALESCE("groupId", 'GRP-BANGLES')
    WHEN LOWER("slug") LIKE '%necklace%' OR LOWER("name") LIKE '%haaram%' THEN COALESCE("groupId", 'GRP-NECK')
    ELSE "groupId"
  END,
  "isClearance" = CASE WHEN "unitsSold" > 20 OR "price" > 8000 THEN true ELSE "isClearance" END,
  "clearancePrice" = CASE WHEN ("unitsSold" > 20 OR "price" > 8000) AND "clearancePrice" IS NULL THEN ROUND("price" * 0.75) ELSE "clearancePrice" END
WHERE "purity" IN ('24K', '22K', '18K', '14K', '925')
   OR "metal" IN ('Gold', 'Silver', 'White Gold', 'Platinum');

-- 9. Update Category images to distinct local files if missing or old
UPDATE "Category" SET "image" = '/categories/rings.jpg' WHERE "slug" = 'rings';
UPDATE "Category" SET "image" = '/categories/necklaces.jpg' WHERE "slug" = 'necklaces';
UPDATE "Category" SET "image" = '/categories/earrings.jpg' WHERE "slug" = 'earrings';
UPDATE "Category" SET "image" = '/categories/bangles-bracelets.jpg' WHERE "slug" = 'bangles-bracelets';
UPDATE "Category" SET "image" = '/categories/bangles.jpg' WHERE "slug" = 'bangles';
UPDATE "Category" SET "image" = '/categories/bracelets.jpg' WHERE "slug" = 'bracelets';
UPDATE "Category" SET "image" = '/categories/solitaires.jpg' WHERE "slug" = 'solitaires';
UPDATE "Category" SET "image" = '/categories/mangalsutra.jpg' WHERE "slug" = 'mangalsutra';

-- 10. Update HeroSlides old gold/diamond copy
UPDATE "HeroSlide"
SET
  "title" = 'The Royal Heritage Anti-Tarnish Bridal Collection',
  "subtitle" = '18K Micro Gold PVD Plated, Waterproof & Non-Fading Imitation Polki & Jewellery Sets.'
WHERE "sortOrder" = 1 AND ("subtitle" LIKE '%22K%' OR "subtitle" LIKE '%Hallmarked%');

UPDATE "HeroSlide"
SET
  "title" = 'Waterproof AAA+ Zirconia Solitaires',
  "subtitle" = 'Tarnish-resistant, sweatproof & hypoallergenic finishes in 18K Gold, Rose Gold & Silver Rhodium.'
WHERE "sortOrder" = 2 AND ("subtitle" LIKE '%VVS-VS%' OR "subtitle" LIKE '%18K Yellow%');

UPDATE "HeroSlide"
SET
  "title" = 'Signature Festive Kadas & Clearance',
  "subtitle" = 'Everyday comfort waterproof kadas and festival collections crafted to retain lifetime shine.',
  "ctaText" = 'Shop Clearance Sale',
  "ctaLink" = '/clearance'
WHERE "sortOrder" = 3 AND ("subtitle" LIKE '%22K%' OR "subtitle" LIKE '%diamonds%');
