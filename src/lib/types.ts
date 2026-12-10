export type CarTransmission = 'Otomatis' | 'Manual';
export type CarFuel = 'Bensin' | 'Diesel' | 'Hybrid' | 'Listrik';
export type CarBodyType = 'SUV' | 'MPV' | 'Sedan' | 'Hatchback' | 'City Car' | 'Commercial';
export type CarStatus = 'Tersedia' | 'Booking' | 'Terjual';

export interface Car {
  id: string;
  nama: string;
  merek: string; // Toyota, Honda, Mitsubishi, Hyundai, Suzuki, Daihatsu, dll.
  tipe: CarBodyType;
  tahun: number;
  harga: number; // in IDR
  hargaCoret?: number;
  transmisi: CarTransmission;
  bahanBakar: CarFuel;
  kilometer: number;
  warna: string;
  kapasitasMesin: string; // e.g. "1.500 cc"
  platNomor: string; // e.g. "B (Ganjil) Jakarta"
  stok: number;
  status: CarStatus;
  fotoUtama: string;
  galeri: string[];
  deskripsi: string;
  fitur: string[];
  promoBadge?: string; // "Promo Akhir Tahun", "DP Ringan", "Unit Langka", etc.
  terlaris?: boolean;
  unggulan?: boolean;
}

export type OrderStatus = 'Menunggu Konfirmasi' | 'Diproses' | 'Selesai' | 'Dibatalkan';
export type PaymentMethod = 'Tunai (Cash Keras)' | 'Kredit / Leasing';
export type PipelineStage = 'Baru' | 'Follow-up' | 'Negosiasi' | 'Closing' | 'Lost';

export interface CustomerData {
  nama: string;
  noHp: string;
  email: string;
  nik: string;
  alamat: string;
  kota: string;
}

export interface OrderDocuments {
  ktp?: string;
  fotoRumah?: string;
  tagihanListrik?: string;
  slipGaji?: string;
}

export interface Order {
  id: string;
  nomorPesanan: string; // e.g. "ORD-202610-8921"
  idMobil: string;
  mobilNama: string;
  mobilMerek: string;
  mobilTahun: number;
  mobilHarga: number;
  mobilFoto: string;
  customer: CustomerData;
  tanggal: string; // ISO date string
  metodePembayaran: PaymentMethod;
  pilihanLeasing?: string; // e.g. "BCA Finance", "Mandiri Tunas Finance", "Adira Finance"
  persentaseDp?: number; // e.g. 20 (%)
  uangMuka?: number; // DP (Rp)
  persentaseBunga?: number; // e.g. 5.5 (% per tahun)
  totalBunga?: number; // Total bunga selama tenor (Rp)
  tenorBulan?: number; // 12, 24, 36, 48, 60
  angsuranPerBulan?: number;
  catatan?: string;
  dokumen?: OrderDocuments;
  status: OrderStatus;
  catatanAdmin?: string;
  salesHandler?: string;
  idSales?: string; // id akun staf sales penanggung jawab (relasi utama)
  idAkun?: string; // akun pelanggan yang membuat pesanan
  pipelineStage?: PipelineStage;
  nextFollowUp?: string; // ISO datetime jadwal follow-up berikutnya
  followUpNote?: string;
}

// Akun pelanggan (wajib login sebelum "Pesan Unit")
export interface Account {
  id: string;
  nama: string;
  email: string;
  noWhatsapp: string;
  lokasi: string; // lokasi tinggal (kota/kabupaten)
  passwordHash: string; // "salt:hash" (scrypt)
  dibuat: string; // ISO date
}

export type PublicAccount = Omit<Account, 'passwordHash'>;

export interface Session {
  token: string;
  idAkun: string; // id akun pelanggan, atau id admin jika tipe 'admin'
  tipe?: 'pelanggan' | 'admin'; // kosong = pelanggan
  kedaluwarsa: string; // ISO date
}

export type UserRole = 'Super Admin' | 'Sales' | 'Kasir';

export interface AdminUser {
  id: string;
  nama: string;
  username: string;
  role: UserRole;
  email: string;
  avatar?: string;
  passwordHash?: string; // "salt:hash" (scrypt); tanpa hash = tidak bisa login
  targetBulanan?: number; // target closing unit per bulan (khusus sales)
  targetOmzet?: number; // target omzet per bulan (khusus sales)
  komisiPersen?: number; // persentase komisi dari nilai closing
}

export type PublicAdminUser = Omit<AdminUser, 'passwordHash'>;

export interface Promo {
  id: string;
  judul: string;
  kode: string;
  deskripsi: string;
  diskonPersen?: number;
  potonganHarga?: number; // IDR
  bannerImg: string;
  periodeBerlaku: string;
  aktif: boolean;
}

export interface Presensi {
  id: string;
  salesHandler: string;
  periode: string; // contoh: "Oktober 2026"
  totalHariKerja: number;
  hadir: number;
  izin: number;
  alpa: number;
}

export interface Review {
  id: string;
  orderId: string;
  salesHandler: string;
  customerNama: string;
  rating: number; // skala 1-5
  komentar: string;
  tanggal: string; // ISO date string
}

export type SalesActivityType =
  | 'Telepon'
  | 'WhatsApp'
  | 'Kunjungan'
  | 'Test Drive'
  | 'Negosiasi'
  | 'Lainnya';

export interface SalesActivity {
  id: string;
  orderId?: string;
  idSales: string;
  salesHandler: string;
  tipe: SalesActivityType;
  catatan: string;
  tanggal: string; // ISO date string
}

export interface WishlistItem {
  id: string;
  idAkun: string;
  idMobil: string;
  dibuat: string; // ISO date string
}

export type TestDriveStatus = 'Menunggu Konfirmasi' | 'Dijadwalkan' | 'Selesai' | 'Dibatalkan';

export interface TestDrive {
  id: string;
  idAkun: string;
  nama: string;
  noHp: string;
  email: string;
  idMobil: string;
  mobilNama: string;
  tanggal: string; // tanggal permintaan (YYYY-MM-DD)
  jam: string; // contoh: "10:00"
  catatan?: string;
  status: TestDriveStatus;
  dibuat: string; // ISO date string
}

export type NotificationChannel = 'WhatsApp' | 'Email';
export type NotificationStatus = 'Terkirim' | 'Menunggu' | 'Gagal' | 'Simulasi';

export interface AppNotification {
  id: string;
  channel: NotificationChannel;
  tujuan: string;
  subjek?: string;
  pesan: string;
  status: NotificationStatus;
  referensi?: string; // contoh: nomor pesanan / kode promo
  dibuat: string;
  dikirim?: string;
  error?: string;
}


