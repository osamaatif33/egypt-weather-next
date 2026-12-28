export type City = {
  slug: string;
  name: string;
  nameAr: string;
  region: string;
  lat: number;
  lon: number;
};

/** The cities the dashboard ships with. Any other place comes from the search API. */
export const cities: City[] = [
  { slug: 'cairo', name: 'Cairo', nameAr: 'القاهرة', region: 'Cairo Governorate', lat: 30.0444, lon: 31.2357 },
  { slug: 'alexandria', name: 'Alexandria', nameAr: 'الإسكندرية', region: 'Alexandria Governorate', lat: 31.2001, lon: 29.9187 },
  { slug: 'giza', name: 'Giza', nameAr: 'الجيزة', region: 'Giza Governorate', lat: 30.0131, lon: 31.2089 },
  { slug: 'mansoura', name: 'Mansoura', nameAr: 'المنصورة', region: 'Dakahlia Governorate', lat: 31.0409, lon: 31.3785 },
  { slug: 'tanta', name: 'Tanta', nameAr: 'طنطا', region: 'Gharbia Governorate', lat: 30.7865, lon: 31.0004 },
  { slug: 'aswan', name: 'Aswan', nameAr: 'أسوان', region: 'Aswan Governorate', lat: 24.0889, lon: 32.8998 },
  { slug: 'luxor', name: 'Luxor', nameAr: 'الأقصر', region: 'Luxor Governorate', lat: 25.6872, lon: 32.6396 },
  { slug: 'hurghada', name: 'Hurghada', nameAr: 'الغردقة', region: 'Red Sea Governorate', lat: 27.2579, lon: 33.8116 },
];

export function findCity(slug: string): City | undefined {
  return cities.find((c) => c.slug === slug);
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}
