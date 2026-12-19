import { type PhoneColorId } from '../phone/PhoneMaterials';

export type StorageTier = '256GB' | '512GB' | '1TB';

export const STORAGE_PRICES: Record<StorageTier, number> = {
  '256GB': 1199,
  '512GB': 1349,
  '1TB': 1549,
};

export interface FinishOption {
  id: PhoneColorId;
  shortLabel: string;
  fullLabel: string;
  toneLabel: string;
  frameMaterial: string;
  emblemMaterial: string;
  gradient: string;
}

export const FINISH_OPTIONS: FinishOption[] = [
  {
    id: 'silver',
    shortLabel: 'Silver',
    fullLabel: 'Titanium Silver',
    toneLabel: 'Titanium',
    frameMaterial: 'Brushed 6061-T6 aluminum',
    emblemMaterial: 'Mirror-polished chrome steel',
    gradient: 'linear-gradient(135deg, #f3f5f8 0%, #c8ccd0 52%, #8e949b 100%)',
  },
  {
    id: 'black',
    shortLabel: 'Obsidian',
    fullLabel: 'Obsidian Black',
    toneLabel: 'Graphite',
    frameMaterial: 'Graphite anodized aluminum',
    emblemMaterial: 'Dark PVD chrome',
    gradient: 'linear-gradient(135deg, #525861 0%, #2b2e33 52%, #121418 100%)',
  },
  {
    id: 'blue',
    shortLabel: 'Blue',
    fullLabel: 'Cobalt Blue',
    toneLabel: 'Cobalt',
    frameMaterial: 'Cobalt anodized aluminum',
    emblemMaterial: 'Blue-steel chrome',
    gradient: 'linear-gradient(135deg, #74a6d8 0%, #3a6b9c 52%, #1d3d61 100%)',
  },
  {
    id: 'gold',
    shortLabel: 'Gold',
    fullLabel: 'Champagne Gold',
    toneLabel: 'Satin',
    frameMaterial: 'Satin champagne aluminum',
    emblemMaterial: 'Polished gold chrome',
    gradient: 'linear-gradient(135deg, #f5e7c4 0%, #d4be92 52%, #988255 100%)',
  },
];

export function getFinishOption(colorId: PhoneColorId): FinishOption {
  return FINISH_OPTIONS.find((opt) => opt.id === colorId) ?? FINISH_OPTIONS[0];
}
