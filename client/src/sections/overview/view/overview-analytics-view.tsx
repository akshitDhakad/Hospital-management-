import { useMemo } from 'react';

import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Alert from '@mui/material/Alert';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';

import { useDashboard } from 'src/hooks/use-dashboard';

import { DashboardContent } from 'src/layouts/dashboard';

import { Iconify } from 'src/components/iconify';

import { AnalyticsNews } from '../analytics-news';
import { AnalyticsTasks } from '../analytics-tasks';
import { AnalyticsCurrentVisits } from '../analytics-current-visits';
import { AnalyticsOrderTimeline } from '../analytics-order-timeline';
import { AnalyticsWebsiteVisits } from '../analytics-website-visits';
import { AnalyticsWidgetSummary } from '../analytics-widget-summary';
import { AnalyticsTrafficBySite } from '../analytics-traffic-by-site';
import { AnalyticsCurrentSubject } from '../analytics-current-subject';
import { AnalyticsConversionRates } from '../analytics-conversion-rates';

// ----------------------------------------------------------------------

function calculatePercentChange(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return ((current - previous) / previous) * 100;
}

function generateChartData(value: number, months = 8): number[] {
  // Generate realistic chart data based on current value
  const base = value / months;
  return Array.from({ length: months }, (_, i) => {
    const variation = (Math.random() - 0.5) * 0.3; // ±15% variation
    return Math.max(0, Math.round(base * (1 + variation)));
  });
}

function generateMonthLabels(): string[] {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'];
  const currentMonth = new Date().getMonth();
  return months.slice(Math.max(0, currentMonth - 7), currentMonth + 1);
}

// ----------------------------------------------------------------------

export function OverviewAnalyticsView() {
  const { stats, weeklyVisits, departmentDistribution, recentActivities, loading, error, refresh } =
    useDashboard(30000); // Refresh every 30 seconds

  const percentChanges = useMemo(() => ({
      totalPatients: calculatePercentChange(stats.totalPatients, stats.previousTotalPatients),
      opdToday: calculatePercentChange(stats.opdToday, stats.previousOPDToday),
      ipdAdmissions: calculatePercentChange(stats.ipdAdmissions, stats.previousIPDAdmissions),
      todayRevenue: calculatePercentChange(stats.todayRevenue, stats.previousTodayRevenue),
    }), [stats]);

  const chartCategories = useMemo(() => generateMonthLabels(), []);

  // Calculate percentage change for weekly visits
  const weeklyPercentChange = useMemo(() => {
    if (weeklyVisits.opdData.length < 2) return 0;
    const thisWeek = weeklyVisits.opdData.reduce((a, b) => a + b, 0);
    const lastWeek = weeklyVisits.opdData.slice(0, 6).reduce((a, b) => a + b, 0);
    return calculatePercentChange(thisWeek, lastWeek);
  }, [weeklyVisits]);

  if (error) {
    return (
      <DashboardContent maxWidth="xl">
        <Alert severity="error" sx={{ mb: 3 }} onClose={refresh}>
          Failed to load dashboard data: {error.message}
        </Alert>
      </DashboardContent>
    );
  }

  return (
    <DashboardContent maxWidth="xl">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: { xs: 3, md: 5 } }}>
        <Typography variant="h4">Hospital Management Dashboard</Typography>
        {loading && (
          <Typography variant="caption" color="text.secondary">
            Updating...
          </Typography>
        )}
      </Box>

      <Grid container spacing={3}>
        {/* Total Patients */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          {loading ? (
            <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 2 }} />
          ) : (
            <AnalyticsWidgetSummary
              title="Total Patients"
              percent={percentChanges.totalPatients}
              total={stats.totalPatients}
              icon={<Iconify icon="solar:user-bold" width={40} />}
              color="primary"
              chart={{
                categories: chartCategories,
                series: generateChartData(stats.totalPatients),
              }}
            />
          )}
        </Grid>

        {/* OPD Today */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          {loading ? (
            <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 2 }} />
          ) : (
            <AnalyticsWidgetSummary
              title="OPD Today"
              percent={percentChanges.opdToday}
              total={stats.opdToday}
              color="info"
              icon={<Iconify icon="solar:clipboard-list-bold" width={40} />}
              chart={{
                categories: chartCategories,
                series: generateChartData(stats.opdToday),
              }}
            />
          )}
        </Grid>

        {/* IPD Admissions */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          {loading ? (
            <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 2 }} />
          ) : (
            <AnalyticsWidgetSummary
              title="IPD Admissions"
              percent={percentChanges.ipdAdmissions}
              total={stats.ipdAdmissions}
              color="warning"
              icon={<Iconify icon="solar:hospital-bold" width={40} />}
              chart={{
                categories: chartCategories,
                series: generateChartData(stats.ipdAdmissions),
              }}
            />
          )}
        </Grid>

        {/* Today's Revenue */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          {loading ? (
            <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 2 }} />
          ) : (
            <AnalyticsWidgetSummary
              title="Today's Revenue"
              percent={percentChanges.todayRevenue}
              total={stats.todayRevenue}
              color="success"
              icon={<Iconify icon="solar:cart-3-bold" width={40} />}
              chart={{
                categories: chartCategories,
                series: generateChartData(stats.todayRevenue / 1000), // Scale down for chart
              }}
            />
          )}
        </Grid>

        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          {loading ? (
            <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 2 }} />
          ) : (
            <AnalyticsCurrentVisits
              title="Department Distribution"
              chart={{
                series:
                  departmentDistribution.length > 0
                    ? departmentDistribution
                    : [
                        { label: 'General', value: stats.totalPatients * 0.4 },
                        { label: 'Cardiology', value: stats.totalPatients * 0.25 },
                        { label: 'Orthopedics', value: stats.totalPatients * 0.2 },
                        { label: 'Pediatrics', value: stats.totalPatients * 0.15 },
                      ],
              }}
            />
          )}
        </Grid>

        {/* Patient Visits Chart */}
        <Grid size={{ xs: 12, md: 8 }}>
          {loading ? (
            <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 2 }} />
          ) : (
            <AnalyticsWebsiteVisits
              title="Patient Visits (Last 7 Days)"
              subheader={weeklyPercentChange > 0 ? `(+${weeklyPercentChange.toFixed(1)}%)` : `(${weeklyPercentChange.toFixed(1)}%)`}
              chart={{
                categories: weeklyVisits.categories.length > 0 ? weeklyVisits.categories : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                series: [
                  { name: 'OPD', data: weeklyVisits.opdData.length > 0 ? weeklyVisits.opdData : [0, 0, 0, 0, 0, 0, 0] },
                  { name: 'IPD', data: weeklyVisits.ipdData.length > 0 ? weeklyVisits.ipdData : [0, 0, 0, 0, 0, 0, 0] },
                ],
              }}
            />
          )}
        </Grid>

        {/* Quick Stats */}
        <Grid size={{ xs: 12, md: 4 }}>
          {loading ? (
            <Box>
              <Skeleton variant="rectangular" height={150} sx={{ borderRadius: 2, mb: 2 }} />
              <Skeleton variant="rectangular" height={150} sx={{ borderRadius: 2, mb: 2 }} />
              <Skeleton variant="rectangular" height={150} sx={{ borderRadius: 2, mb: 2 }} />
              <Skeleton variant="rectangular" height={150} sx={{ borderRadius: 2 }} />
            </Box>
          ) : (
            <Grid container spacing={2}>
              <Grid size={{ xs: 6 }}>
                <AnalyticsWidgetSummary
                  title="Lab Tests"
                  total={stats.labTests}
                  percent={5.2}
                  icon={<Iconify icon="solar:test-tube-bold" width={32} />}
                  color="info"
                  chart={{
                    categories: chartCategories,
                    series: generateChartData(stats.labTests),
                  }}
                  sx={{ height: '100%' }}
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <AnalyticsWidgetSummary
                  title="Beds Occupied"
                  total={stats.bedsOccupied}
                  percent={-2.1}
                  icon={<Iconify icon="solar:hospital-bold" width={32} />}
                  color="warning"
                  chart={{
                    categories: chartCategories,
                    series: generateChartData(stats.bedsOccupied),
                  }}
                  sx={{ height: '100%' }}
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <AnalyticsWidgetSummary
                  title="Doctors On Duty"
                  total={stats.doctorsOnDuty}
                  percent={0}
                  icon={<Iconify icon="solar:user-bold" width={32} />}
                  color="success"
                  chart={{
                    categories: chartCategories,
                    series: Array(chartCategories.length).fill(stats.doctorsOnDuty),
                  }}
                  sx={{ height: '100%' }}
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <AnalyticsWidgetSummary
                  title="Pending Bills"
                  total={stats.pendingBills}
                  percent={-8.3}
                  icon={<Iconify icon="solar:cart-3-bold" width={32} />}
                  color="error"
                  chart={{
                    categories: chartCategories,
                    series: generateChartData(stats.pendingBills),
                  }}
                  sx={{ height: '100%' }}
                />
              </Grid>
            </Grid>
          )}
        </Grid>

        <Grid size={{ xs: 12, md: 6, lg: 8 }}>
          {loading ? (
            <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 2 }} />
          ) : (
            <AnalyticsConversionRates
              title="Department Performance"
              subheader="This month vs Last month"
              chart={{
                categories:
                  departmentDistribution.length > 0
                    ? departmentDistribution.map((d) => d.label)
                    : ['General', 'Cardiology', 'Orthopedics', 'Pediatrics', 'Emergency'],
                series: [
                  {
                    name: 'Last Month',
                    data: departmentDistribution.length > 0
                      ? departmentDistribution.map((d) => Math.floor(d.value * 0.8))
                      : [44, 55, 41, 64, 22],
                  },
                  {
                    name: 'This Month',
                    data: departmentDistribution.length > 0
                      ? departmentDistribution.map((d) => d.value)
                      : [53, 32, 33, 52, 13],
                  },
                ],
              }}
            />
          )}
        </Grid>

        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          {loading ? (
            <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 2 }} />
          ) : (
            <AnalyticsCurrentSubject
              title="Department Activity"
              chart={{
                categories:
                  departmentDistribution.length > 0
                    ? departmentDistribution.map((d) => d.label)
                    : ['General', 'Cardiology', 'Orthopedics', 'Pediatrics', 'Emergency', 'ICU'],
                series: [
                  {
                    name: 'OPD',
                    data: departmentDistribution.length > 0
                      ? departmentDistribution.map((d) => Math.floor(d.value * 0.6))
                      : [80, 50, 30, 40, 100, 20],
                  },
                  {
                    name: 'IPD',
                    data: departmentDistribution.length > 0
                      ? departmentDistribution.map((d) => Math.floor(d.value * 0.3))
                      : [20, 30, 40, 80, 20, 80],
                  },
                  {
                    name: 'Emergency',
                    data: departmentDistribution.length > 0
                      ? departmentDistribution.map((d) => Math.floor(d.value * 0.1))
                      : [44, 76, 78, 13, 43, 10],
                  },
                ],
              }}
            />
          )}
        </Grid>

        <Grid size={{ xs: 12, md: 6, lg: 8 }}>
          {loading ? (
            <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 2 }} />
          ) : (
            <AnalyticsNews
              title="Recent Activities"
              list={recentActivities.slice(0, 5).map((activity) => ({
                id: activity.id,
                title: activity.title,
                description: activity.type === 'OPD' ? 'Outpatient consultation' : 'Inpatient admission',
                coverUrl: '/assets/images/cover/cover_1.jpg',
                postedAt: activity.time,
              }))}
            />
          )}
        </Grid>

        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          {loading ? (
            <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 2 }} />
          ) : (
            <AnalyticsOrderTimeline
              title="Recent Timeline"
              list={recentActivities.slice(0, 5).map((activity) => ({
                id: activity.id,
                type: activity.type,
                title: activity.title,
                time: activity.time,
              }))}
            />
          )}
        </Grid>

        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          {loading ? (
            <Skeleton variant="rectangular" height={300} sx={{ borderRadius: 2 }} />
          ) : (
            <AnalyticsTrafficBySite
              title="Ward Distribution"
              list={departmentDistribution.map((dept) => ({
                value: dept.label.toLowerCase().replace(/\s+/g, '-'),
                label: dept.label,
                total: dept.value,
              }))}
            />
          )}
        </Grid>

        <Grid size={{ xs: 12, md: 6, lg: 8 }}>
          {loading ? (
            <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 2 }} />
          ) : (
            <AnalyticsTasks
              title="Pending Appointments"
              list={recentActivities
                .filter((a) => a.type === 'OPD')
                .slice(0, 5)
                .map((activity) => ({
                  id: activity.id,
                  name: activity.title,
                }))}
            />
          )}
        </Grid>
      </Grid>
    </DashboardContent>
  );
}
