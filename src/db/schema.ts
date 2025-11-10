import {
  pgTable,
  uuid,
  text,
  date,
  numeric,
  integer,
  jsonb,
  timestamp,
  index,
  unique,
  check,
  primaryKey,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

export const evModels = pgTable(
  'ev_models',
  {
    id: uuid('id').primaryKey().default(sql`gen_random_uuid()`),
    brand: text('brand').notNull(),
    model: text('model').notNull(),
    variant: text('variant'),
    bodyType: text('body_type').notNull(),
    releaseDate: date('release_date'),
    priceMin: numeric('price_min', { precision: 10, scale: 2 }),
    priceMax: numeric('price_max', { precision: 10, scale: 2 }),
    marketPosition: text('market_position'),
    powerType: text('power_type').notNull(),
    rangeKm: integer('range_km'),
    batteryCapacityKwh: numeric('battery_capacity_kwh', { precision: 6, scale: 2 }),
    autonomousLevel: text('autonomous_level'),
    driverAssistFeatures: jsonb('driver_assist_features'),
    source: text('source'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().default(sql`now()`),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().default(sql`now()`),
    image: text('image'),
  },
  (table) => ({
    brandModelVariantUnique: unique('uq_brand_model_variant').on(table.brand, table.model, table.variant),
    batteryNonnegCheck: check('ck_battery_nonneg', sql`${table.batteryCapacityKwh} IS NULL OR ${table.batteryCapacityKwh} >= 0`),
    priceNonnegCheck: check('ck_price_nonneg', sql`(${table.priceMin} IS NULL OR ${table.priceMin} >= 0) AND (${table.priceMax} IS NULL OR ${table.priceMax} >= 0)`),
    priceRangeCheck: check('ck_price_range', sql`${table.priceMin} IS NULL OR ${table.priceMax} IS NULL OR ${table.priceMax} >= ${table.priceMin}`),
    rangeNonnegCheck: check('ck_range_nonneg', sql`${table.rangeKm} IS NULL OR ${table.rangeKm} >= 0`),
    brandIdx: index('idx_ev_models_brand').on(table.brand),
    bodyTypeIdx: index('idx_ev_models_body_type').on(table.bodyType),
    powerTypeIdx: index('idx_ev_models_power_type').on(table.powerType),
  })
);

export const favorites = pgTable(
  'favorites',
  {
    userId: uuid('user_id').notNull(),
    brand: text('brand').notNull(),
    model: text('model').notNull(),
    reason: text('reason'),
    id: uuid('id').notNull(),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.brand, table.model, table.id] }),
  })
);