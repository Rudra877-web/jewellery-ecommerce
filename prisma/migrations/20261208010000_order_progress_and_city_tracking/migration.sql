-- Idempotent schema migration for Customer & Internal Order Status Management + Product City Tracking

ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "dispatchCity" TEXT;

ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "customerNote" TEXT;
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "internalStatus" TEXT NOT NULL DEFAULT 'PENDING_REVIEW';
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "internalNote" TEXT;
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "statusHistory" TEXT;

ALTER TABLE "OrderItem" ADD COLUMN IF NOT EXISTS "dispatchCity" TEXT;
ALTER TABLE "OrderItem" ADD COLUMN IF NOT EXISTS "trackingNumber" TEXT;
ALTER TABLE "OrderItem" ADD COLUMN IF NOT EXISTS "courierName" TEXT;
ALTER TABLE "OrderItem" ADD COLUMN IF NOT EXISTS "trackingUrl" TEXT;

CREATE INDEX IF NOT EXISTS "OrderItem_trackingNumber_idx" ON "OrderItem"("trackingNumber");
