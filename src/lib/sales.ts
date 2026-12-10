import {
  AdminUser,
  Car,
  Order,
  PipelineStage,
  Presensi,
  Review,
  SalesActivity,
} from './types';
import { getActivitiesBySales, getCars, getOrders, getPresensi, getReviews } from './db';
import { getRewardMarketing } from '@/utils/laporanHelper';

export interface SalesProfile {
  id: string;
  nama: string;
  username: string;
  role: string;
  email: string;
  avatar?: string;
  targetBulanan: number;
  targetOmzet: number;
}

export interface SalesStats {
  totalOrders: number;
  ownOrders: number;
  unassignedOrders: number;
  pendingFollowUp: number;
  pendingOwn: number;
  processing: number;
  completed: number;
  cancelled: number;
  completedLast3Months: number;
  revenueLast3Months: number;
  completedThisMonth: number;
  revenueThisMonth: number;
  conversionRate: number;
  averageRating: number;
  totalReviews: number;
  attendancePercentage: number;
  attendanceHadir: number;
  attendanceHariKerja: number;
  latestPeriod: string;
  availableCars: number;
  bookedCars: number;
  soldCars: number;
  totalCars: number;
  targetBulanan: number;
  targetOmzet: number;
  targetUnitPercent: number;
  targetOmzetPercent: number;
  komisiPersen: number;
  commissionThisMonth: number;
  commissionTotal: number;
  remindersToday: number;
  remindersOverdue: number;
  activitiesToday: number;
}

export interface MonthlyPerformance {
  key: string;
  label: string;
  unit: number;
  revenue: number;
}

export interface SalesTopUnit {
  nama: string;
  merek: string;
  unit: number;
  revenue: number;
}

export interface SalesBrandMix {
  merek: string;
  unit: number;
  revenue: number;
  persentase: number;
}

export interface SalesLeaderboardEntry {
  nama: string;
  unit: number;
  revenue: number;
  totalSkor: number;
  peringkat: number;
  isCurrent: boolean;
}

export interface SalesSummary {
  profile: SalesProfile;
  stats: SalesStats;
  presensi: Presensi[];
  reviews: Review[];
  ownOrders: Order[];
  unassignedOrders: Order[];
  monthly: MonthlyPerformance[];
  topUnits: SalesTopUnit[];
  brandMix: SalesBrandMix[];
  leaderboard: SalesLeaderboardEntry[];
  pipelineSummary: Record<PipelineStage, number>;
  reminders: Order[];
  activities: SalesActivity[];
}

const MONTHS_ID = [
  'januari',
  'februari',
  'maret',
  'april',
  'mei',
  'juni',
  'juli',
  'agustus',
  'september',
  'oktober',
  'november',
  'desember',
];

export function normalizeSalesName(value: string | undefined): string {
  return (value || '')
    .toLowerCase()
    .replace(/\(.*?\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isOwnOrder(order: Order, sales: Pick<AdminUser, 'id' | 'nama'>): boolean {
  if (order.idSales) return order.idSales === sales.id;
  // Fallback untuk data lama yang belum memiliki idSales
  return normalizeSalesName(order.salesHandler) === normalizeSalesName(sales.nama);
}

export function isUnassignedOrder(order: Order): boolean {
  if (order.idSales) return false;
  const handler = normalizeSalesName(order.salesHandler);
  return !handler || handler === 'tim sales showroom' || handler === 'sales showroom';
}

function parsePeriode(periode: string): number {
  const [monthName, year] = (periode || '').toLowerCase().split(' ');
  const monthIndex = MONTHS_ID.indexOf(monthName);
  if (monthIndex === -1) return 0;
  return new Date(Number(year) || 0, monthIndex, 1).getTime();
}

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1, 0, 0, 0, 0);
}

function startOfNextMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 1, 0, 0, 0, 0);
}

function round(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function derivePipelineStage(order: Order): PipelineStage {
  if (order.pipelineStage) return order.pipelineStage;
  if (order.status === 'Selesai') return 'Closing';
  if (order.status === 'Dibatalkan') return 'Lost';
  if (order.status === 'Diproses') return 'Negosiasi';
  return 'Baru';
}

function carStats(cars: Car[]) {
  return {
    totalCars: cars.length,
    availableCars: cars.filter((c) => c.status === 'Tersedia').length,
    bookedCars: cars.filter((c) => c.status === 'Booking').length,
    soldCars: cars.filter((c) => c.status === 'Terjual').length,
  };
}

export function buildSalesSummary(admin: AdminUser): SalesSummary {
  const now = new Date();
  const orders = getOrders();
  const presensi = getPresensi();
  const reviews = getReviews();
  const cars = getCars();

  const ownOrders = orders.filter((o) => isOwnOrder(o, admin));
  const unassignedOrders = orders.filter(
    (o) => o.status === 'Menunggu Konfirmasi' && isUnassignedOrder(o)
  );

  const ownCompleted = ownOrders.filter((o) => o.status === 'Selesai');
  const ownPending = ownOrders.filter((o) => o.status === 'Menunggu Konfirmasi');
  const ownProcessing = ownOrders.filter((o) => o.status === 'Diproses');
  const ownCancelled = ownOrders.filter((o) => o.status === 'Dibatalkan');

  const cutoff3 = new Date(now);
  cutoff3.setMonth(cutoff3.getMonth() - 3);
  cutoff3.setHours(0, 0, 0, 0);

  const completedLast3Months = ownCompleted.filter((o) => {
    const date = new Date(o.tanggal);
    return !isNaN(date.getTime()) && date >= cutoff3 && date <= now;
  });

  const monthStart = startOfMonth(now);
  const monthEnd = startOfNextMonth(now);
  const completedThisMonth = ownCompleted.filter((o) => {
    const date = new Date(o.tanggal);
    return !isNaN(date.getTime()) && date >= monthStart && date < monthEnd;
  });

  const activities = getActivitiesBySales(admin.id);
  const startToday = new Date(now);
  startToday.setHours(0, 0, 0, 0);
  const startTomorrow = new Date(startToday);
  startTomorrow.setDate(startTomorrow.getDate() + 1);

  const ownPresensi = presensi
    .filter((p) => normalizeSalesName(p.salesHandler) === normalizeSalesName(admin.nama))
    .sort((a, b) => parsePeriode(a.periode) - parsePeriode(b.periode));

  const totalHariKerja = ownPresensi.reduce((sum, p) => sum + (p.totalHariKerja || 0), 0);
  const totalHadir = ownPresensi.reduce((sum, p) => sum + (p.hadir || 0), 0);
  const latestPresensi = ownPresensi[ownPresensi.length - 1];

  const ownReviews = reviews
    .filter((r) => normalizeSalesName(r.salesHandler) === normalizeSalesName(admin.nama))
    .sort((a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime());

  const totalRating = ownReviews.reduce((sum, r) => sum + (r.rating || 0), 0);
  const averageRating = ownReviews.length > 0 ? round(totalRating / ownReviews.length) : 0;

  const revenueLast3Months = completedLast3Months.reduce((sum, o) => sum + (o.mobilHarga || 0), 0);
  const revenueThisMonth = completedThisMonth.reduce((sum, o) => sum + (o.mobilHarga || 0), 0);

  const targetBulanan = admin.targetBulanan || 4;
  const targetOmzet = admin.targetOmzet || 1000000000;
  const targetUnitPercent =
    targetBulanan > 0 ? round((completedThisMonth.length / targetBulanan) * 100) : 0;
  const targetOmzetPercent = targetOmzet > 0 ? round((revenueThisMonth / targetOmzet) * 100) : 0;

  const komisiPersen = admin.komisiPersen ?? 0.5;
  const commissionTotal = round(
    (ownCompleted.reduce((sum, o) => sum + (o.mobilHarga || 0), 0) * komisiPersen) / 100
  );
  const commissionThisMonth = round((revenueThisMonth * komisiPersen) / 100);

  const reminders = ownOrders
    .filter(
      (order) =>
        order.nextFollowUp &&
        order.status !== 'Selesai' &&
        order.status !== 'Dibatalkan'
    )
    .sort(
      (a, b) =>
        new Date(a.nextFollowUp || '').getTime() - new Date(b.nextFollowUp || '').getTime()
    );
  const remindersOverdue = reminders.filter(
    (order) => new Date(order.nextFollowUp || '').getTime() < startToday.getTime()
  ).length;
  const remindersToday = reminders.filter((order) => {
    const due = new Date(order.nextFollowUp || '').getTime();
    return due >= startToday.getTime() && due < startTomorrow.getTime();
  }).length;

  const activitiesToday = activities.filter((activity) => {
    const date = new Date(activity.tanggal).getTime();
    return date >= startToday.getTime() && date < startTomorrow.getTime();
  }).length;

  const pipelineSummary: Record<PipelineStage, number> = {
    Baru: 0,
    'Follow-up': 0,
    Negosiasi: 0,
    Closing: 0,
    Lost: 0,
  };
  for (const order of ownOrders) {
    pipelineSummary[derivePipelineStage(order)] += 1;
  }

  const monthly: MonthlyPerformance[] = [];
  for (let i = 5; i >= 0; i -= 1) {
    const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
    const periodOrders = ownCompleted.filter((o) => {
      const date = new Date(o.tanggal);
      return !isNaN(date.getTime()) && date >= start && date < end;
    });
    monthly.push({
      key: `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}`,
      label: `${start.toLocaleDateString('id-ID', { month: 'short' })} ${String(start.getFullYear()).slice(-2)}`,
      unit: periodOrders.length,
      revenue: periodOrders.reduce((sum, o) => sum + (o.mobilHarga || 0), 0),
    });
  }

  const unitMap = new Map<string, SalesTopUnit>();
  for (const order of ownCompleted) {
    const key = `${order.mobilMerek}:::${order.mobilNama}`;
    const existing = unitMap.get(key);
    if (existing) {
      existing.unit += 1;
      existing.revenue += order.mobilHarga || 0;
    } else {
      unitMap.set(key, {
        nama: order.mobilNama,
        merek: order.mobilMerek,
        unit: 1,
        revenue: order.mobilHarga || 0,
      });
    }
  }
  const topUnits = Array.from(unitMap.values()).sort(
    (a, b) => b.unit - a.unit || b.revenue - a.revenue
  );

  const brandMap = new Map<string, { merek: string; unit: number; revenue: number }>();
  for (const order of ownCompleted) {
    const merek = order.mobilMerek || 'Lainnya';
    const existing = brandMap.get(merek);
    if (existing) {
      existing.unit += 1;
      existing.revenue += order.mobilHarga || 0;
    } else {
      brandMap.set(merek, { merek, unit: 1, revenue: order.mobilHarga || 0 });
    }
  }
  const totalUnit = ownCompleted.length;
  const brandMix = Array.from(brandMap.values())
    .map((item) => ({
      ...item,
      persentase: totalUnit > 0 ? round((item.unit / totalUnit) * 100) : 0,
    }))
    .sort((a, b) => b.unit - a.unit || b.revenue - a.revenue);

  const leaderboard = getRewardMarketing(orders, presensi, reviews)
    .filter((item) => normalizeSalesName(item.salesHandler) !== 'tim sales showroom')
    .sort((a, b) => b.totalSkor - a.totalSkor)
    .map((item, index) => ({
      nama: item.salesHandler,
      unit: item.penjualan.unitTerjual,
      revenue: item.penjualan.totalNilaiPenjualan,
      totalSkor: item.totalSkor,
      peringkat: index + 1,
      isCurrent: normalizeSalesName(item.salesHandler) === normalizeSalesName(admin.nama),
    }));

  const filteredOwnOrders = ownOrders.filter((o) => o.status !== 'Dibatalkan');
  const conversionRate =
    filteredOwnOrders.length > 0 ? round((ownCompleted.length / filteredOwnOrders.length) * 100) : 0;

  return {
    profile: {
      id: admin.id,
      nama: admin.nama,
      username: admin.username,
      role: admin.role,
      email: admin.email,
      avatar: admin.avatar,
      targetBulanan,
      targetOmzet,
    },
    stats: {
      totalOrders: orders.length,
      ownOrders: ownOrders.length,
      unassignedOrders: unassignedOrders.length,
      pendingFollowUp: ownPending.length + unassignedOrders.length,
      pendingOwn: ownPending.length,
      processing: ownProcessing.length,
      completed: ownCompleted.length,
      cancelled: ownCancelled.length,
      completedLast3Months: completedLast3Months.length,
      revenueLast3Months,
      completedThisMonth: completedThisMonth.length,
      revenueThisMonth,
      conversionRate,
      averageRating,
      totalReviews: ownReviews.length,
      attendancePercentage:
        totalHariKerja > 0 ? round((totalHadir / totalHariKerja) * 100) : 0,
      attendanceHadir: totalHadir,
      attendanceHariKerja: totalHariKerja,
      latestPeriod: latestPresensi?.periode || '-',
      ...carStats(cars),
      targetBulanan,
      targetOmzet,
      targetUnitPercent,
      targetOmzetPercent,
      komisiPersen,
      commissionThisMonth,
      commissionTotal,
      remindersToday,
      remindersOverdue,
      activitiesToday,
    },
    presensi: ownPresensi,
    reviews: ownReviews,
    ownOrders,
    unassignedOrders,
    monthly,
    topUnits,
    brandMix,
    leaderboard,
    pipelineSummary,
    reminders,
    activities,
  };
}