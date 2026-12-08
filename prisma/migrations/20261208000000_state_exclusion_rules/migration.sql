-- Idempotent schema migration for State Exclusion & Delivery Rules
CREATE TABLE IF NOT EXISTS "StateRule" (
    "id" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'BLACKLIST',
    "reason" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StateRule_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "StateRule_state_key" ON "StateRule"("state");
CREATE INDEX IF NOT EXISTS "StateRule_state_idx" ON "StateRule"("state");
CREATE INDEX IF NOT EXISTS "StateRule_type_idx" ON "StateRule"("type");
CREATE INDEX IF NOT EXISTS "StateRule_isActive_idx" ON "StateRule"("isActive");
