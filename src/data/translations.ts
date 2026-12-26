
import type { Language } from '../types';

const imageFiles = import.meta.glob(
  '../assets/images/*',
  {
    eager: true,
    query: '?url',
    import: 'default',
  }
) as Record<string, string>;

const findImage = (prefix: string): string => {
  const entry = Object.entries(imageFiles).find(([path]) =>
    path.split('/').pop()?.startsWith(prefix)
  );

  return entry?.[1] ?? '';
};

export const BRAND_LOGO_PATH =
  `${import.meta.env.BASE_URL}assets/aistudio/1798220601260_30fc0788.jpg`;

export const MEDIA_ASSETS = {
  hero: findImage('hero_cinematic_aviation_'),
  heroTerrace: findImage('hero_luxury_travel_'),
  istanbul: findImage('dest_istanbul_'),
  dubai: findImage('dest_dubai_'),
  sharm: findImage('dest_sharm_'),
  maldives: findImage('dest_maldives_'),
  algiers: findImage('dest_algiers_'),
  paris: findImage('section_paris_'),
  sahara: findImage('section_algeria_sahara_'),
  honeymoon: findImage('section_honeymoon_'),
  hotel: findImage('section_luxury_hotel_'),
  cabin: findImage('section_airline_cabin_'),
};
