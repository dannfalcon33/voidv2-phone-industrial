export type StorageTier = '256GB' | '512GB' | '1TB';

export const STORAGE_PRICES: Record<StorageTier, number> = {
  '256GB': 1199,
  '512GB': 1349,
  '1TB': 1549,
};
