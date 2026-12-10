import type { Metadata } from 'next';
import { getCarById } from '@/lib/db';
import { formatRupiah } from '@/lib/utils';

export function generateMetadata({ params }: { params: { id: string } }): Metadata {
  const car = getCarById(params.id);
  if (!car) {
    return { title: 'Unit Mobil Tidak Ditemukan' };
  }
  const title = `${car.nama} ${car.tahun} - ${formatRupiah(car.harga)}`;
  const description = `${car.nama} ${car.tahun} ${car.transmisi} ${car.bahanBakar} di AutoShowroom. ${car.deskripsi.slice(0, 140)}`;
  return {
    title,
    description,
    alternates: { canonical: `/mobil/${car.id}` },
    openGraph: {
      title,
      description,
      url: `/mobil/${car.id}`,
      images: [{ url: car.fotoUtama, alt: car.nama }],
    },
  };
}

export default function CarDetailLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { id: string };
}) {
  const car = getCarById(params.id);

  const jsonLd = car
    ? {
        '@context': 'https://schema.org',
        '@type': 'Car',
        name: car.nama,
        brand: { '@type': 'Brand', name: car.merek },
        model: car.tipe,
        vehicleModelDate: String(car.tahun),
        mileageFromOdometer: { '@type': 'QuantitativeValue', value: car.kilometer, unitCode: 'KMT' },
        fuelType: car.bahanBakar,
        vehicleTransmission: car.transmisi,
        color: car.warna,
        image: car.fotoUtama,
        description: car.deskripsi,
        offers: {
          '@type': 'Offer',
          price: car.harga,
          priceCurrency: 'IDR',
          availability:
            car.status === 'Tersedia'
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
          seller: { '@type': 'AutoDealer', name: 'AutoShowroom Indonesia' },
        },
      }
    : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      {children}
    </>
  );
}