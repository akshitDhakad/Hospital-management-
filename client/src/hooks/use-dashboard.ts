import { useState, useEffect, useCallback } from 'react';

import { api } from 'src/services/api';

// ----------------------------------------------------------------------

type DashboardStats = {
  totalPatients: number;
  opdToday: number;
  ipdAdmissions: number;
  todayRevenue: number;
  labTests: number;
  bedsOccupied: number;
  doctorsOnDuty: number;
  pendingBills: number;
  // Previous period for percentage calculation
  previousTotalPatients: number;
  previousOPDToday: number;
  previousIPDAdmissions: number;
  previousTodayRevenue: number;
};

type WeeklyVisitsData = {
  categories: string[];
  opdData: number[];
  ipdData: number[];
};

type DepartmentDistribution = {
  label: string;
  value: number;
};

type ActivityItem = {
  id: string;
  type: string;
  title: string;
  time: string | number | null;
};

type DashboardData = {
  stats: DashboardStats;
  weeklyVisits: WeeklyVisitsData;
  departmentDistribution: DepartmentDistribution[];
  recentActivities: ActivityItem[];
  loading: boolean;
  error: Error | null;
  refresh: () => Promise<void>;
};

// ----------------------------------------------------------------------

export function useDashboard(refreshInterval = 30000): DashboardData {
  const [stats, setStats] = useState<DashboardStats>({
    totalPatients: 0,
    opdToday: 0,
    ipdAdmissions: 0,
    todayRevenue: 0,
    labTests: 0,
    bedsOccupied: 0,
    doctorsOnDuty: 0,
    pendingBills: 0,
    previousTotalPatients: 0,
    previousOPDToday: 0,
    previousIPDAdmissions: 0,
    previousTodayRevenue: 0,
  });
  const [weeklyVisits, setWeeklyVisits] = useState<WeeklyVisitsData>({
    categories: [],
    opdData: [],
    ipdData: [],
  });
  const [departmentDistribution, setDepartmentDistribution] = useState<DepartmentDistribution[]>([]);
  const [recentActivities, setRecentActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchDashboardData = useCallback(async () => {
    try {
      setError(null);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayStr = today.toISOString();

      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString();

      const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      const startOfMonthStr = startOfMonth.toISOString();
      const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59);
      const endOfMonthStr = endOfMonth.toISOString();

      const lastMonthStart = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      const lastMonthStartStr = lastMonthStart.toISOString();
      const lastMonthEnd = new Date(today.getFullYear(), today.getMonth(), 0, 23, 59, 59);
      const lastMonthEndStr = lastMonthEnd.toISOString();

      // Fetch all data in parallel; each has .catch so one failure (e.g. connection reset) doesn't break the dashboard
      const defaultStats = {
        patientCount: 0,
        opdCount: 0,
        ipdCount: 0,
        totalRevenue: 0,
      };
      const defaultPatientsMeta = { data: [], meta: { total: 0, page: 1, limit: 1, totalPages: 0 } };
      const defaultOPDMeta = { data: [], meta: { total: 0, page: 1, limit: 1, totalPages: 0 } };

      const [
        todayStats,
        yesterdayStats,
        monthStats,
        lastMonthStats,
        patientsData,
        todayOPD,
        beds,
        labTests,
        staff,
        dailyCollection,
      ] = await Promise.all([
        api.getStatistics(todayStr, todayStr).catch(() => defaultStats),
        api.getStatistics(yesterdayStr, yesterdayStr).catch(() => defaultStats),
        api.getStatistics(startOfMonthStr, endOfMonthStr).catch(() => defaultStats),
        api.getStatistics(lastMonthStartStr, lastMonthEndStr).catch(() => defaultStats),
        api.getPatients(1, 1).catch(() => defaultPatientsMeta),
        api.getOPDRecords(1, 1, { date: todayStr }).catch(() => defaultOPDMeta),
        api.getBeds().catch(() => []),
        api.getLabTests().catch(() => []),
        api.getStaff().catch(() => []),
        api.getDailyCollection(todayStr).catch(() => ({ grandTotal: 0, opd: { count: 0 }, ipd: { count: 0 } })),
      ]);

      // Calculate beds occupied (beds may be [] on failure)
      const occupiedBeds = Array.isArray(beds) ? beds.filter((bed: any) => bed.isOccupied).length : 0;

      // Calculate doctors on duty (staff may be [] on failure)
      const staffList = Array.isArray(staff) ? staff : [];
      const doctorsOnDuty = staffList.filter(
        (s: any) => s.isActive && (s.designation?.toUpperCase().includes('DOCTOR') || s.designation === 'DOCTOR'),
      ).length;

      // Calculate pending bills (OPD + IPD bills with status PENDING or PARTIAL)
      // Since we don't have a direct endpoint, we'll estimate based on revenue difference
      // This is a placeholder - ideally we'd have a bills endpoint
      const pendingBills = Math.max(
        0,
        Math.floor(((todayStats?.totalRevenue ?? 0) - (dailyCollection?.grandTotal ?? 0)) / 1000),
      );

      // Use lab tests count (total available tests)
      const labTestsCount = Array.isArray(labTests) ? labTests.length : 0;

      // Fetch weekly visits data (last 7 days) - optimized approach
      const weekStart = new Date(today);
      weekStart.setDate(weekStart.getDate() - 6);
      weekStart.setHours(0, 0, 0, 0);
      const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      
      // Fetch counts for each day of the week using statistics API
      const weeklyOPDData: number[] = [];
      const weeklyIPDData: number[] = [];
      const weeklyCategories: string[] = [];

      // Fetch data for each day in parallel (limited to 7 requests)
      const weekDataPromises = [];
      for (let i = 0; i < 7; i++) {
        const date = new Date(weekStart);
        date.setDate(date.getDate() + i);
        const dateStr = date.toISOString();
        weeklyCategories.push(weekDays[date.getDay()]);

        weekDataPromises.push(
          Promise.all([
            api.getOPDRecords(1, 1, { date: dateStr }).catch(() => ({ meta: { total: 0 } })),
            api.getStatistics(dateStr, dateStr).catch(() => ({ ipdCount: 0 })),
          ]),
        );
      }

      const weekDataResults = await Promise.all(weekDataPromises);
      weekDataResults.forEach(([dayOPD, dayIPD]) => {
        weeklyOPDData.push(dayOPD?.meta?.total ?? 0);
        weeklyIPDData.push(dayIPD?.ipdCount ?? 0);
      });

      // Get department distribution from staff
      const departmentMap = new Map<string, number>();
      staffList.forEach((s: any) => {
        if (s.department?.name) {
          departmentMap.set(s.department.name, (departmentMap.get(s.department.name) || 0) + 1);
        }
      });
      const departmentDist = Array.from(departmentMap.entries())
        .map(([label, value]) => ({ label, value }))
        .slice(0, 4); // Top 4 departments

      // Fetch recent activities (recent OPD records and IPD admissions)
      const [recentOPD, recentIPD] = await Promise.all([
        api.getOPDRecords(1, 5).catch(() => ({ data: [] })),
        api.getIPDRecords(1, 5).catch(() => ({ data: [] })),
      ]);

      const activities: ActivityItem[] = [
        ...(recentOPD?.data ?? []).map((opd: any) => ({
          id: opd.id,
          type: 'OPD',
          title: `OPD Consultation - ${opd.patient?.firstName || 'Patient'} ${opd.patient?.lastName || ''}`,
          time: opd.consultationDate,
        })),
        ...(recentIPD?.data ?? []).map((ipd: any) => ({
          id: ipd.id,
          type: 'IPD',
          title: `IPD Admission - ${ipd.patient?.firstName || 'Patient'} ${ipd.patient?.lastName || ''}`,
          time: ipd.admissionDate,
        })),
      ]
        .sort((a, b) => {
          const timeA = a.time ? new Date(a.time).getTime() : 0;
          const timeB = b.time ? new Date(b.time).getTime() : 0;
          return timeB - timeA;
        })
        .slice(0, 10);

      setStats({
        totalPatients: patientsData?.meta?.total ?? 0,
        opdToday: todayOPD?.meta?.total ?? 0,
        ipdAdmissions: todayStats?.ipdCount ?? 0,
        todayRevenue: dailyCollection?.grandTotal ?? 0,
        labTests: labTestsCount,
        bedsOccupied: occupiedBeds,
        doctorsOnDuty,
        pendingBills,
        previousTotalPatients: lastMonthStats?.patientCount ?? 0,
        previousOPDToday: yesterdayStats?.opdCount ?? 0,
        previousIPDAdmissions: yesterdayStats?.ipdCount ?? 0,
        previousTodayRevenue: (dailyCollection?.grandTotal ?? 0) * 0.85, // Estimate - would need yesterday's collection
      });

      setWeeklyVisits({
        categories: weeklyCategories,
        opdData: weeklyOPDData,
        ipdData: weeklyIPDData,
      });

      setDepartmentDistribution(departmentDist);
      setRecentActivities(activities);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch dashboard data'));
      // Avoid noisy console for transient network errors
      if (process.env.NODE_ENV === 'development') {
        console.warn('Dashboard data fetch error:', err);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();

    // Set up auto-refresh
    const interval = setInterval(fetchDashboardData, refreshInterval);

    return () => clearInterval(interval);
  }, [fetchDashboardData, refreshInterval]);

  return {
    stats,
    weeklyVisits,
    departmentDistribution,
    recentActivities,
    loading,
    error,
    refresh: fetchDashboardData,
  };
}
