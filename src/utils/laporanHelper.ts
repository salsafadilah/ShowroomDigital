import { Order, Presensi, Review } from '@/lib/types';

// ============================================================================
// INTERFACES / TIPE DATA
// ============================================================================

/**
 * Tipe pesanan yang fleksibel untuk input helper (mendukung Order standar maupun raw JSON)
 */
export interface LaporanOrder {
  id: string;
  nomorPesanan?: string;
  idMobil?: string;
  mobilId?: string;
  mobilNama: string;
  mobilMerek: string;
  mobilTahun?: number;
  mobilHarga: number;
  tanggal: string; // ISO date string, e.g. "2026-10-02T11:45:00.000Z"
  status: string; // misalnya: "Selesai", "Menunggu Konfirmasi", "Diproses"
  salesHandler?: string;
  customer?: {
    nama?: string;
    [key: string]: any;
  };
  [key: string]: any;
}

export type OrderInput = Order | LaporanOrder;

/**
 * Hasil olahan unit mobil terlaris dalam 3 bulan terakhir
 */
export interface TopPenjualanMobil {
  mobilNama: string;
  mobilMerek: string;
  totalTerjual: number;
  totalOmzet: number;
  hargaRataRata: number;
  persentasePenjualan: number; // Persentase unit terjual terhadap total unit 3 bulan
}

/**
 * Hasil olahan merek mobil terlaris dalam 1 tahun terakhir
 */
export interface MerekTerlaris {
  merek: string;
  mobilMerek: string; // alias konsisten
  totalUnitTerjual: number;
  totalOmzet: number;
  persentaseUnit: number; // 0 - 100%
  persentaseOmzet: number; // 0 - 100%
}

/**
 * Hasil olahan performa marketing dalam 1 tahun terakhir
 */
export interface TopMarketing {
  salesHandler: string;
  totalUnitTerjual: number;
  totalNilaiPenjualan: number;
  rataRataNilaiPerUnit: number;
  daftarMobilTerjual: string[];
}

/**
 * Detail indikator penjualan untuk penilaian reward
 */
export interface RewardIndikatorPenjualan {
  unitTerjual: number;
  totalNilaiPenjualan: number;
  skor: number; // Skala 0 - 100 (dinormalisasi terhadap unit terjual tertinggi)
  bobotPersen: number; // 50%
  poinTertimbang: number; // skor * 50% (maks 50)
}

/**
 * Detail indikator presensi untuk penilaian reward
 */
export interface RewardIndikatorPresensi {
  totalHariKerja: number;
  totalHadir: number;
  totalIzin: number;
  totalAlpa: number;
  persentaseKehadiran: number; // (hadir / totalHariKerja) * 100
  skor: number; // Skala 0 - 100
  bobotPersen: number; // 25%
  poinTertimbang: number; // skor * 25% (maks 25)
}

/**
 * Detail indikator review customer untuk penilaian reward
 */
export interface RewardIndikatorReview {
  totalReview: number;
  rataRataRating: number; // Skala 1 - 5
  skor: number; // Skala 0 - 100 ((rataRataRating / 5) * 100)
  bobotPersen: number; // 25%
  poinTertimbang: number; // skor * 25% (maks 25)
}

/**
 * Rekap peringkat reward marketing
 */
export interface MarketingReward {
  peringkat: number;
  salesHandler: string;
  penjualan: RewardIndikatorPenjualan;
  presensi: RewardIndikatorPresensi;
  review: RewardIndikatorReview;
  totalSkor: number; // Akumulasi poin tertimbang (maks 100)
}

// Re-export tipe asli untuk kenyamanan pemanggilan
export type { Presensi, Review };

// ============================================================================
// HELPER INTERNAL (PURE UTILITIES)
// ============================================================================

function roundToTwo(num: number): number {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

function parseOrderDate(tanggalStr: string): Date | null {
  const d = new Date(tanggalStr);
  return isNaN(d.getTime()) ? null : d;
}

// ============================================================================
// 1. getTopPenjualan3Bulan
// ============================================================================

/**
 * Memfilter transaksi 3 bulan terakhir berdasarkan field `tanggal` (ISO string)
 * dan hanya menghitung orders dengan status === "Selesai", lalu mengelompokkan
 * dan mengurutkan unit mobil (mobilNama & mobilMerek) dengan penjualan terbanyak.
 *
 * @param orders Daftar order dari database.json / json-server
 * @param referenceDate Tanggal acuan perhitungan (opsional, default: new Date())
 */
export function getTopPenjualan3Bulan(
  orders: OrderInput[],
  referenceDate: Date | string = new Date()
): TopPenjualanMobil[] {
  const ref = new Date(referenceDate);
  const cutoff = new Date(ref);
  cutoff.setMonth(cutoff.getMonth() - 3);
  cutoff.setHours(0, 0, 0, 0);

  const endOfRef = new Date(ref);
  endOfRef.setHours(23, 59, 59, 999);

  // Filter: hanya status === "Selesai" dan dalam rentang 3 bulan terakhir
  const completedOrders = orders.filter((o) => {
    if (o.status !== 'Selesai') return false;
    const orderDate = parseOrderDate(o.tanggal);
    if (!orderDate) return false;
    return orderDate >= cutoff && orderDate <= endOfRef;
  });

  if (completedOrders.length === 0) {
    return [];
  }

  // Agregasi per unit mobil (kombinasi mobilMerek dan mobilNama)
  const mapMobil = new Map<
    string,
    {
      mobilNama: string;
      mobilMerek: string;
      totalTerjual: number;
      totalOmzet: number;
    }
  >();

  for (const o of completedOrders) {
    const key = `${o.mobilMerek}:::${o.mobilNama}`;
    const existing = mapMobil.get(key);
    const harga = typeof o.mobilHarga === 'number' ? o.mobilHarga : 0;

    if (existing) {
      existing.totalTerjual += 1;
      existing.totalOmzet += harga;
    } else {
      mapMobil.set(key, {
        mobilNama: o.mobilNama,
        mobilMerek: o.mobilMerek,
        totalTerjual: 1,
        totalOmzet: harga,
      });
    }
  }

  const grandTotalUnit = completedOrders.length;

  const result: TopPenjualanMobil[] = Array.from(mapMobil.values()).map((item) => ({
    mobilNama: item.mobilNama,
    mobilMerek: item.mobilMerek,
    totalTerjual: item.totalTerjual,
    totalOmzet: item.totalOmzet,
    hargaRataRata: Math.round(item.totalOmzet / item.totalTerjual),
    persentasePenjualan: roundToTwo((item.totalTerjual / grandTotalUnit) * 100),
  }));

  // Urutkan dari total unit terjual terbanyak, lalu total omzet tertinggi
  result.sort((a, b) => {
    if (b.totalTerjual !== a.totalTerjual) {
      return b.totalTerjual - a.totalTerjual;
    }
    return b.totalOmzet - a.totalOmzet;
  });

  return result;
}

// ============================================================================
// 2. getMerekTerlaris1Tahun
// ============================================================================

/**
 * Memfilter transaksi 1 tahun terakhir dengan status === "Selesai",
 * lalu menghitung total unit terjual dan total omzet (mobilHarga) per mobilMerek,
 * diurutkan dari yang terlaris.
 *
 * @param orders Daftar order dari database.json / json-server
 * @param referenceDate Tanggal acuan perhitungan (opsional, default: new Date())
 */
export function getMerekTerlaris1Tahun(
  orders: OrderInput[],
  referenceDate: Date | string = new Date()
): MerekTerlaris[] {
  const ref = new Date(referenceDate);
  const cutoff = new Date(ref);
  cutoff.setFullYear(cutoff.getFullYear() - 1);
  cutoff.setHours(0, 0, 0, 0);

  const endOfRef = new Date(ref);
  endOfRef.setHours(23, 59, 59, 999);

  // Filter: hanya status === "Selesai" dan dalam rentang 1 tahun terakhir
  const completedOrders = orders.filter((o) => {
    if (o.status !== 'Selesai') return false;
    const orderDate = parseOrderDate(o.tanggal);
    if (!orderDate) return false;
    return orderDate >= cutoff && orderDate <= endOfRef;
  });

  if (completedOrders.length === 0) {
    return [];
  }

  const mapMerek = new Map<
    string,
    {
      merek: string;
      totalUnitTerjual: number;
      totalOmzet: number;
    }
  >();

  let grandTotalUnit = 0;
  let grandTotalOmzet = 0;

  for (const o of completedOrders) {
    const merek = (o.mobilMerek || 'Lainnya').trim();
    const harga = typeof o.mobilHarga === 'number' ? o.mobilHarga : 0;

    grandTotalUnit += 1;
    grandTotalOmzet += harga;

    const existing = mapMerek.get(merek);
    if (existing) {
      existing.totalUnitTerjual += 1;
      existing.totalOmzet += harga;
    } else {
      mapMerek.set(merek, {
        merek,
        totalUnitTerjual: 1,
        totalOmzet: harga,
      });
    }
  }

  const result: MerekTerlaris[] = Array.from(mapMerek.values()).map((item) => ({
    merek: item.merek,
    mobilMerek: item.merek,
    totalUnitTerjual: item.totalUnitTerjual,
    totalOmzet: item.totalOmzet,
    persentaseUnit: grandTotalUnit > 0 ? roundToTwo((item.totalUnitTerjual / grandTotalUnit) * 100) : 0,
    persentaseOmzet: grandTotalOmzet > 0 ? roundToTwo((item.totalOmzet / grandTotalOmzet) * 100) : 0,
  }));

  // Urutkan dari total unit terjual terbanyak, lalu total omzet tertinggi
  result.sort((a, b) => {
    if (b.totalUnitTerjual !== a.totalUnitTerjual) {
      return b.totalUnitTerjual - a.totalUnitTerjual;
    }
    return b.totalOmzet - a.totalOmzet;
  });

  return result;
}

// ============================================================================
// 3. getTopMarketing1Tahun
// ============================================================================

/**
 * Memfilter transaksi 1 tahun terakhir dengan status === "Selesai",
 * lalu menghitung jumlah unit terjual dan total nilai penjualan per salesHandler,
 * diurutkan dari prestasi terbaik.
 *
 * @param orders Daftar order dari database.json / json-server
 * @param referenceDate Tanggal acuan perhitungan (opsional, default: new Date())
 */
export function getTopMarketing1Tahun(
  orders: OrderInput[],
  referenceDate: Date | string = new Date()
): TopMarketing[] {
  const ref = new Date(referenceDate);
  const cutoff = new Date(ref);
  cutoff.setFullYear(cutoff.getFullYear() - 1);
  cutoff.setHours(0, 0, 0, 0);

  const endOfRef = new Date(ref);
  endOfRef.setHours(23, 59, 59, 999);

  // Filter: hanya status === "Selesai" dan dalam rentang 1 tahun terakhir
  const completedOrders = orders.filter((o) => {
    if (o.status !== 'Selesai') return false;
    const orderDate = parseOrderDate(o.tanggal);
    if (!orderDate) return false;
    return orderDate >= cutoff && orderDate <= endOfRef;
  });

  if (completedOrders.length === 0) {
    return [];
  }

  const mapSales = new Map<
    string,
    {
      salesHandler: string;
      totalUnitTerjual: number;
      totalNilaiPenjualan: number;
      mobilSet: Set<string>;
    }
  >();

  for (const o of completedOrders) {
    const handler = (o.salesHandler || 'Tim Sales Showroom').trim();
    const harga = typeof o.mobilHarga === 'number' ? o.mobilHarga : 0;

    const existing = mapSales.get(handler);
    if (existing) {
      existing.totalUnitTerjual += 1;
      existing.totalNilaiPenjualan += harga;
      if (o.mobilNama) existing.mobilSet.add(o.mobilNama);
    } else {
      const set = new Set<string>();
      if (o.mobilNama) set.add(o.mobilNama);
      mapSales.set(handler, {
        salesHandler: handler,
        totalUnitTerjual: 1,
        totalNilaiPenjualan: harga,
        mobilSet: set,
      });
    }
  }

  const result: TopMarketing[] = Array.from(mapSales.values()).map((item) => ({
    salesHandler: item.salesHandler,
    totalUnitTerjual: item.totalUnitTerjual,
    totalNilaiPenjualan: item.totalNilaiPenjualan,
    rataRataNilaiPerUnit: Math.round(item.totalNilaiPenjualan / item.totalUnitTerjual),
    daftarMobilTerjual: Array.from(item.mobilSet),
  }));

  // Urutkan dari jumlah unit terbanyak, lalu total nilai penjualan tertinggi
  result.sort((a, b) => {
    if (b.totalUnitTerjual !== a.totalUnitTerjual) {
      return b.totalUnitTerjual - a.totalUnitTerjual;
    }
    return b.totalNilaiPenjualan - a.totalNilaiPenjualan;
  });

  return result;
}

// ============================================================================
// 4. getRewardMarketing
// ============================================================================

/**
 * Menghitung peringkat reward marketing terbaik dengan menggabungkan 3 indikator:
 * 1. Penjualan (bobot 50%): normalisasi jumlah unit terjual (hanya status === "Selesai") dibanding penjualan tertinggi.
 * 2. Presensi (bobot 25%): persentase (hadir / totalHariKerja) * 100.
 * 3. Review Customer (bobot 25%): rata-rata rating (skala 1-5) dikonversi ke skala 100.
 *
 * @param orders Daftar pesanan
 * @param presensi Daftar rekap kehadiran sales
 * @param reviews Daftar ulasan pelanggan
 */
export function getRewardMarketing(
  orders: OrderInput[],
  presensi: Presensi[],
  reviews: Review[]
): MarketingReward[] {
  // Hanya ambil orders yang sudah "Selesai"
  const completedOrders = orders.filter((o) => o.status === 'Selesai');

  // Kumpulkan seluruh salesHandler unik dari pesanan, presensi, maupun review
  const marketingSet = new Set<string>();

  orders.forEach((o) => {
    if (o.salesHandler && o.salesHandler.trim()) {
      marketingSet.add(o.salesHandler.trim());
    }
  });

  presensi.forEach((p) => {
    if (p.salesHandler && p.salesHandler.trim()) {
      marketingSet.add(p.salesHandler.trim());
    }
  });

  reviews.forEach((r) => {
    if (r.salesHandler && r.salesHandler.trim()) {
      marketingSet.add(r.salesHandler.trim());
    }
  });

  const allMarketing = Array.from(marketingSet);
  if (allMarketing.length === 0) {
    return [];
  }

  // Hitung unit dan total nilai penjualan selesai per salesHandler
  const salesStatsMap = new Map<string, { units: number; nilai: number }>();
  let maxUnitTerjual = 0;

  for (const handler of allMarketing) {
    const handlerOrders = completedOrders.filter(
      (o) => (o.salesHandler || '').trim() === handler
    );
    const units = handlerOrders.length;
    const nilai = handlerOrders.reduce((sum, o) => sum + (o.mobilHarga || 0), 0);
    salesStatsMap.set(handler, { units, nilai });

    if (units > maxUnitTerjual) {
      maxUnitTerjual = units;
    }
  }

  // Bangun penilaian untuk setiap marketing
  const rewardList: Omit<MarketingReward, 'peringkat'>[] = allMarketing.map((handler) => {
    // --- 1. INDIKATOR PENJUALAN (Bobot 50%) ---
    const salesData = salesStatsMap.get(handler) || { units: 0, nilai: 0 };
    const skorPenjualanRaw = maxUnitTerjual > 0 ? (salesData.units / maxUnitTerjual) * 100 : 0;
    const skorPenjualan = roundToTwo(skorPenjualanRaw);
    const poinPenjualan = roundToTwo(skorPenjualan * 0.5); // 50%

    // --- 2. INDIKATOR PRESENSI (Bobot 25%) ---
    const presensiList = presensi.filter((p) => (p.salesHandler || '').trim() === handler);
    const totalHariKerja = presensiList.reduce((sum, p) => sum + (p.totalHariKerja || 0), 0);
    const totalHadir = presensiList.reduce((sum, p) => sum + (p.hadir || 0), 0);
    const totalIzin = presensiList.reduce((sum, p) => sum + (p.izin || 0), 0);
    const totalAlpa = presensiList.reduce((sum, p) => sum + (p.alpa || 0), 0);

    const persentaseKehadiranRaw = totalHariKerja > 0 ? (totalHadir / totalHariKerja) * 100 : 0;
    const persentaseKehadiran = roundToTwo(persentaseKehadiranRaw);
    const skorPresensi = persentaseKehadiran;
    const poinPresensi = roundToTwo(skorPresensi * 0.25); // 25%

    // --- 3. INDIKATOR REVIEW CUSTOMER (Bobot 25%) ---
    const reviewList = reviews.filter((r) => (r.salesHandler || '').trim() === handler);
    const totalReview = reviewList.length;
    const sumRating = reviewList.reduce((sum, r) => sum + (r.rating || 0), 0);
    const rataRataRatingRaw = totalReview > 0 ? sumRating / totalReview : 0;
    const rataRataRating = roundToTwo(rataRataRatingRaw);

    // Konversi skala 1-5 ke skala 100
    const skorReviewRaw = (rataRataRating / 5) * 100;
    const skorReview = roundToTwo(skorReviewRaw);
    const poinReview = roundToTwo(skorReview * 0.25); // 25%

    // --- TOTAL SKOR ---
    const totalSkor = roundToTwo(poinPenjualan + poinPresensi + poinReview);

    return {
      salesHandler: handler,
      penjualan: {
        unitTerjual: salesData.units,
        totalNilaiPenjualan: salesData.nilai,
        skor: skorPenjualan,
        bobotPersen: 50,
        poinTertimbang: poinPenjualan,
      },
      presensi: {
        totalHariKerja,
        totalHadir,
        totalIzin,
        totalAlpa,
        persentaseKehadiran,
        skor: skorPresensi,
        bobotPersen: 25,
        poinTertimbang: poinPresensi,
      },
      review: {
        totalReview,
        rataRataRating,
        skor: skorReview,
        bobotPersen: 25,
        poinTertimbang: poinReview,
      },
      totalSkor,
    };
  });

  // Urutkan dari totalSkor tertinggi
  rewardList.sort((a, b) => {
    if (b.totalSkor !== a.totalSkor) {
      return b.totalSkor - a.totalSkor;
    }
    // Tie breaker 1: unit terjual terbanyak
    if (b.penjualan.unitTerjual !== a.penjualan.unitTerjual) {
      return b.penjualan.unitTerjual - a.penjualan.unitTerjual;
    }
    // Tie breaker 2: total nilai penjualan tertinggi
    if (b.penjualan.totalNilaiPenjualan !== a.penjualan.totalNilaiPenjualan) {
      return b.penjualan.totalNilaiPenjualan - a.penjualan.totalNilaiPenjualan;
    }
    // Tie breaker 3: presensi terbaik
    return b.presensi.skor - a.presensi.skor;
  });

  // Tambahkan nomor peringkat (1, 2, 3, ...)
  return rewardList.map((item, index) => ({
    peringkat: index + 1,
    ...item,
  }));
}
