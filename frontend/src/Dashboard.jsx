
import { useEffect, useState } from 'react';

import {
  Ship,
  Globe,
  TrendingUp,
  Activity,
  LayoutDashboard,
  LogOut,
  RefreshCw,
  Database,
  UserCircle,
  AlertCircle,
  Download
} from 'lucide-react';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Brush
} from 'recharts';
import api from './api';
import DataEntry from './DataEntry';
import './Dashboard.css';


const formatRate = (value) =>
  Number(value ?? 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });


export default function Dashboard({
  user,
  accessToken,
  onLogout
}) {

  const [analytics, setAnalytics] = useState(null);
  const [vessels, setVessels] = useState([]);
  const [regions, setRegions] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(0);

  const [showDataEntry, setShowDataEntry] = useState(false);

  const [filters, setFilters] = useState({
    vessel: '',
    region: '',
    start_date: '',
    end_date: ''
  });


  // Fetch dashboard data from Django

  useEffect(() => {
    let active = true;

    async function loadDashboard() {

      setLoading(true);
      setError('');

      try {

        const headers = {
          Authorization: `Bearer ${accessToken}`
        };

        const params = Object.fromEntries(
          Object.entries(filters).filter(
            ([, value]) => value !== ''
          )
        );

        const [
          analyticsRes,
          vesselsRes,
          regionsRes
        ] = await Promise.all([

          api.get('performance/analytics/', {
            headers,
            params
          }),

          api.get('vessels/', {
            headers
          }),

          api.get('regions/', {
            headers
          })

        ]);

        if (active) {

          setAnalytics(analyticsRes.data);
          setVessels(vesselsRes.data);
          setRegions(regionsRes.data);

        }

      } catch (err) {

        if (active) {

          setAnalytics(null);

          setError(
            err.response?.status === 401
              ? 'Session expired. Please log out and sign in again.'
              : 'Unable to load dashboard data. Please try again.'
          );

        }

      } finally {

        if (active) {
          setLoading(false);
        }

      }

    }

    loadDashboard();

    return () => {
      active = false;
    };

  }, [accessToken, filters, refresh]);


  // Update dashboard filters

  const updateFilter = (e) => {

    const { name, value } = e.target;

    setFilters((previous) => ({
      ...previous,
      [name]: value
    }));

  };


  // Reset all filters

  const resetFilters = () => {

    setFilters({
      vessel: '',
      region: '',
      start_date: '',
      end_date: ''
    });

  };


  // Prepare bar chart data

  const chartData = (
    analytics?.vessel_performance || []
  ).map((vessel) => ({

    id: vessel.vessel_id,
    name: vessel.vessel_name ?? vessel.vessel__name,
    market: Number(vessel.avg_market_rate),
    hire: Number(vessel.avg_hire_rate)

  }));


  // Prepare pie chart data

  const pieData = [

    {
      name: 'Above Market',
      value: analytics?.above_market || 0,
      color: '#16a34a'
    },

    {
      name: 'Below Market',
      value: analytics?.below_market || 0,
      color: '#ef4444'
    },

    {
      name: 'At Market',
      value: analytics?.at_market || 0,
      color: '#f59e0b'
    }

  ];


  const performance = analytics?.performance_percentage;
  const trendData = (analytics?.daily_trends || []).map((item) => ({
    date: item.date,
    market: Number(item.market_rate),
    hire: Number(item.hire_rate)
  }));

  const aggregatedData = (analytics?.aggregated_trends || []).map((item) => ({
    date: item.date,
    market: Number(item.market_rate_sum),
    hire: Number(item.hire_rate_sum),
    vesselCount: item.vessel_count,
    recordCount: item.total_records
  }));

  const selectedVessel = analytics?.selected_vessel;
  const hsCode = user.is_admin && filters.vessel &&
    String(selectedVessel?.id) === String(filters.vessel)
      ? selectedVessel.hs_code
      : null;

  const renderTrendTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{ background: '#fff', border: '1px solid #dbe3eb', padding: 12, borderRadius: 8 }}>
        <strong>{label}</strong>
        {payload.map((entry) => (
          <div key={entry.dataKey} style={{ color: entry.color }}>
            {entry.name}: {formatRate(entry.value)}
          </div>
        ))}
        {hsCode && <div>HS Code: {hsCode}</div>}
      </div>
    );
  };

  const renderAggregateTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    const point = payload[0].payload;
    return (
      <div style={{ background: '#fff', border: '1px solid #dbe3eb', padding: 12, borderRadius: 8 }}>
        <strong>{label}</strong>
        {payload.map((entry) => (
          <div key={entry.dataKey} style={{ color: entry.color }}>
            {entry.name}: {formatRate(entry.value)}
          </div>
        ))}
        <div>Vessels: {point.vesselCount}</div>
        <div>Records: {point.recordCount}</div>
      </div>
    );
  };

const exportCSV = () => {
  if (!chartData.length) return;

  const headers = [
    'Vessel Name',
    'Average Market Rate',
    'Average Hire Rate',
    'Rate Difference',
    'Performance (%)',
    'Status'
  ];

  const rows = chartData.map((vessel) => {
    const difference = vessel.hire - vessel.market;

    const percentage = vessel.market > 0
      ? ((difference / vessel.market) * 100).toFixed(2)
      : 'N/A';

    const status = difference > 0
      ? 'Above Market'
      : difference < 0
        ? 'Below Market'
        : 'At Market';

    return [
      vessel.name,
      vessel.market.toFixed(2),
      vessel.hire.toFixed(2),
      difference.toFixed(2),
      percentage,
      status
    ];
  });

  const escapeCSV = (value) => {
    let text = String(value ?? '');

    if (
      typeof value === 'string' &&
      /^[\s]*[=+\-@\t\r]/.test(text) &&
      !/^-?\d+(\.\d+)?$/.test(text)
    ) {
      text = "'" + text;
    }

    return '"' + text.replaceAll('"', '""') + '"';
  };

  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCSV).join(','))
    .join('\r\n');

  const blob = new Blob(
    ['\uFEFF', csvContent],
    { type: 'text/csv;charset=utf-8;' }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = `vessel_market_report_${
    new Date().toISOString().slice(0, 10)
  }.csv`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
};



  // KPI cards

  const cards = [

    {
      title: 'Total Vessels',
      value: analytics?.total_vessels,
      icon: Ship
    },

    {
      title: 'Total Regions',
      value: analytics?.total_regions,
      icon: Globe
    },

    {
      title: 'Average Market Rate',
      value: analytics?.total_records
        ? formatRate(analytics.average_market_rate)
        : 'N/A',
      icon: TrendingUp
    },

    {
      title: 'Average Hire Rate',
      value: analytics?.total_records
        ? formatRate(analytics.average_hire_rate)
        : 'N/A',
      icon: Activity
    }

  ];


  return (

    <div className="dashboard-layout">

      {/* Sidebar */}

      <aside className="sidebar">

        <div className="sidebar-brand">

          <Ship size={34} />

          <div>
            <h2>Vessel Analytics</h2>
            <span>Market Intelligence</span>
          </div>

        </div>


        <div className="nav-heading">
          WORKSPACE
        </div>


        <nav className="sidebar-nav">

          <a
            className="nav-item active"
            href="#overview"
          >
            <LayoutDashboard size={20} />
            Overview
          </a>


          <a
            className="nav-item"
            href="#vessel-performance"
          >
            <Ship size={20} />
            Vessel Performance
          </a>


          
<a
  className="nav-item"
  href="#market-analysis"
>
  <Activity size={20} />
  Market Analysis
</a>

<a className="nav-item" href="#aggregated-performance">
  <TrendingUp size={20} />
  Aggregated Performance
</a>

<button
  type="button"
  className="nav-item data-entry-nav"
  onClick={exportCSV}
  disabled={loading || !chartData.length}
>
  <Download size={20} />
  Export Report
</button>



          {/* Admin-only data entry */}

          {user.is_admin && (

            <button
              type="button"
              className="nav-item data-entry-nav"
              onClick={() => setShowDataEntry(true)}
              disabled={loading || Boolean(error)}
            >
              <Database size={20} />
              Manage Data
            </button>

          )}

        </nav>


        <div className="sidebar-bottom">

          <div className="sidebar-user">

            <UserCircle size={32} />

            <div>
              <strong>{user.username}</strong>
              <span>{user.role}</span>
            </div>

          </div>


          <button
            className="logout-button"
            onClick={onLogout}
          >
            <LogOut size={19} />
            Logout
          </button>

        </div>

      </aside>


      {/* Main Dashboard */}

      <main
        className="dashboard-main"
        id="overview"
      >

        <header className="dashboard-header">

          <div>

            <div className="eyebrow">
              MARITIME INTELLIGENCE
            </div>

            <h1>Fleet Overview</h1>

            <p>
              Monitor your fleet's market performance.
            </p>

          </div>


          <button
            className="refresh-button"
            onClick={() =>
              setRefresh((value) => value + 1)
            }
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh Data
          </button>

        </header>


        {/* Dashboard Filters */}

        <section className="filter-panel">

          <div className="filter-field">

            <label htmlFor="vessel">
              Vessel
            </label>

            <select
              id="vessel"
              name="vessel"
              value={filters.vessel}
              onChange={updateFilter}
            >

              <option value="">
                All Vessels
              </option>

              {vessels.map((vessel) => (

                <option
                  key={vessel.id}
                  value={vessel.id}
                >
                  {vessel.name}
                </option>

              ))}

            </select>

          </div>


          <div className="filter-field">

            <label htmlFor="region">
              Region
            </label>

            <select
              id="region"
              name="region"
              value={filters.region}
              onChange={updateFilter}
            >

              <option value="">
                All Regions
              </option>

              {regions.map((region) => (

                <option
                  key={region.id}
                  value={region.id}
                >
                  {region.name}
                </option>

              ))}

            </select>

          </div>


          <div className="filter-field">

            <label htmlFor="start_date">
              From Date
            </label>

            <input
              id="start_date"
              type="date"
              name="start_date"
              value={filters.start_date}
              max={filters.end_date || undefined}
              onChange={updateFilter}
            />

          </div>


          <div className="filter-field">

            <label htmlFor="end_date">
              To Date
            </label>

            <input
              id="end_date"
              type="date"
              name="end_date"
              value={filters.end_date}
              min={filters.start_date || undefined}
              onChange={updateFilter}
            />

          </div>


          <button
            className="reset-button"
            onClick={resetFilters}
          >
            Reset
          </button>

        </section>


        {/* Error Message */}

        {error && (

          <div
            className="dashboard-error"
            role="alert"
          >
            <AlertCircle size={20} />
            {error}
          </div>

        )}


        {/* Loading State */}

        {loading ? (

          <div className="loading-panel">
            Loading market analytics...
          </div>

        ) : analytics && (

          <>

            {/* KPI Cards */}

            <div className="kpi-grid">

              {cards.map((card) => {

                const Icon = card.icon;

                return (

                  <div
                    className="kpi-card"
                    key={card.title}
                  >

                    <div className="kpi-icon">
                      <Icon size={23} />
                    </div>

                    <p>{card.title}</p>

                    <h2>{card.value}</h2>

                  </div>

                );

              })}

            </div>


            {/* Overall Performance */}

            <div className="performance-banner">

              <div>

                <p>
                  Overall Market Performance
                </p>

                <h2 className={
                  performance == null
                    ? ''
                    : performance >= 0
                      ? 'positive'
                      : 'negative'
                }>

                  {performance == null
                    ? 'N/A'
                    : `${performance > 0 ? '+' : ''}${Number(performance).toFixed(2)}%`
                  }

                </h2>

                <span>
                  Hire rate compared with market rate
                </span>

              </div>


              <div>

                <p>Rate Difference</p>

                <h2>
                  {analytics.total_records
                    ? formatRate(analytics.rate_difference)
                    : 'N/A'}
                </h2>

              </div>


              <div>

                <p>Daily Records</p>

                <h2>
                  {analytics.total_records}
                </h2>

              </div>

            </div>


            {/* Analytics Charts */}

            <div
              className="charts-grid"
              id="market-analysis"
            >

              {/* Bar Chart */}

              <section className="chart-card">

                <h3>
                  Hire vs. Market Rate
                </h3>

                <p>
                  Average rate comparison by vessel
                </p>


                {chartData.length ? (

                  <ResponsiveContainer
                    width="100%"
                    height={300}
                  >

                    <BarChart data={chartData}>

                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                      />

                      <XAxis
                        dataKey="name"
                        fontSize={11}
                      />

                      <YAxis fontSize={12} />

                      <Tooltip
                        formatter={(value) =>
                          formatRate(value)
                        }
                      />

                      <Legend />

                      <Bar
                        dataKey="market"
                        name="Market Rate"
                        fill="#0369a1"
                        radius={[5, 5, 0, 0]}
                      />

                      <Bar
                        dataKey="hire"
                        name="Hire Rate"
                        fill="#14b8a6"
                        radius={[5, 5, 0, 0]}
                      />

                    </BarChart>

                  </ResponsiveContainer>

                ) : (

                  <div className="loading-panel">
                    No records match these filters.
                  </div>

                )}

              </section>


              {/* Pie Chart */}

              <section className="chart-card">

                <h3>
                  Performance Distribution
                </h3>

                <p>
                  Daily records by market position
                </p>


                {analytics.total_records > 0 ? (

                  <ResponsiveContainer
                    width="100%"
                    height={300}
                  >

                    <PieChart>

                      <Pie
                        data={pieData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={65}
                        outerRadius={95}
                        paddingAngle={3}
                      >

                        {pieData.map((entry) => (

                          <Cell
                            key={entry.name}
                            fill={entry.color}
                          />

                        ))}

                      </Pie>

                      <Tooltip />

                      <Legend />

                    </PieChart>

                  </ResponsiveContainer>

                ) : (

                  <div className="loading-panel">
                    No performance data available.
                  </div>

                )}

              </section>

            </div>


            <section className="chart-card trend-card">
              <h3>{filters.vessel ? 'Daily Vessel Performance' : 'Daily Market Rate Trends'}</h3>
              <p>
                {filters.vessel
                  ? `${selectedVessel?.name || 'Selected vessel'} — daily average rates${hsCode ? ' (hover to see HS code)' : ''}`
                  : 'Daily average market and hire rates. Select a vessel for individual performance.'}
              </p>
              {trendData.length > 0 ? (
                <ResponsiveContainer width="100%" height={350}>
                  <LineChart data={trendData} margin={{ top: 10, right: 25, left: 10, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="date" fontSize={12} minTickGap={24} />
                    <YAxis fontSize={12} />
                    <Tooltip content={renderTrendTooltip} />
                    <Legend />
                    <Line type="monotone" dataKey="market" name="Market Rate" stroke="#0369a1" strokeWidth={3} dot={{ r: 3 }} activeDot={{ r: 6 }} />
                    <Line type="monotone" dataKey="hire" name="Hire Rate" stroke="#14b8a6" strokeWidth={3} dot={{ r: 3 }} activeDot={{ r: 6 }} />
                    {trendData.length > 1 && <Brush dataKey="date" height={32} stroke="#0369a1" travellerWidth={10} />}
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="loading-panel">No historical data available.</div>
              )}
            </section>

            <section className="chart-card trend-card" id="aggregated-performance">
              <h3>Aggregated Hire vs. Market Rate (All Vessels)</h3>
              <p>Daily sums across all vessels in the selected region and date range. Vessel selection does not affect this chart.</p>
              {aggregatedData.length > 0 ? (
                <ResponsiveContainer width="100%" height={350}>
                  <LineChart data={aggregatedData} margin={{ top: 10, right: 25, left: 10, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="date" fontSize={12} minTickGap={24} />
                    <YAxis fontSize={12} />
                    <Tooltip content={renderAggregateTooltip} />
                    <Legend />
                    <Line type="monotone" dataKey="market" name="Market Rate Sum" stroke="#0369a1" strokeWidth={3} dot={{ r: 3 }} activeDot={{ r: 6 }} />
                    <Line type="monotone" dataKey="hire" name="Hire Rate Sum" stroke="#14b8a6" strokeWidth={3} dot={{ r: 3 }} activeDot={{ r: 6 }} />
                    {aggregatedData.length > 1 && <Brush dataKey="date" height={32} stroke="#0369a1" travellerWidth={10} />}
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="loading-panel">No aggregated data available.</div>
              )}
            </section>

            {/* Vessel Performance Table */}

            <section
              className="table-card"
              id="vessel-performance"
            >

              <h3>
                Vessel Performance Summary
              </h3>

              <p>
                Individual vessel market comparisons
              </p>


              <div className="table-wrapper">

                <table>

                  <thead>

                    <tr>
                      <th>Vessel Name</th>
                      <th>Market Rate</th>
                      <th>Hire Rate</th>
                      <th>Difference</th>
                      <th>Performance</th>
                      <th>Status</th>
                    </tr>

                  </thead>


                  <tbody>

                    {chartData.map((vessel) => {

                      const difference =
                        vessel.hire - vessel.market;

                      const percentage =
                        vessel.market > 0
                          ? (difference / vessel.market) * 100
                          : null;


                      return (

                        <tr key={vessel.id}>

                          <td className="vessel-name">
                            {vessel.name}
                          </td>


                          <td>
                            {formatRate(vessel.market)}
                          </td>


                          <td>
                            {formatRate(vessel.hire)}
                          </td>


                          <td className={
                            difference >= 0
                              ? 'positive'
                              : 'negative'
                          }>
                            {formatRate(difference)}
                          </td>


                          <td>
                            {percentage == null
                              ? 'N/A'
                              : `${percentage.toFixed(2)}%`
                            }
                          </td>


                          <td>

                            <span className={`status-badge ${
                              difference > 0
                                ? 'above'
                                : difference < 0
                                  ? 'below'
                                  : 'equal'
                            }`}>

                              {difference > 0
                                ? 'Above Market'
                                : difference < 0
                                  ? 'Below Market'
                                  : 'At Market'
                              }

                            </span>

                          </td>

                        </tr>

                      );

                    })}


                    {!chartData.length && (

                      <tr>

                        <td colSpan={6}>
                          No matching records.
                        </td>

                      </tr>

                    )}

                  </tbody>

                </table>

              </div>

            </section>


            {/* Footer */}

            <footer className="dashboard-footer">

              Vessel Market Analytics |
              Maritime Market Intelligence

            </footer>

          </>

        )}

      </main>


      {/* Admin Data Entry Modal */}

      {user.is_admin && showDataEntry && (

        <DataEntry
          vessels={vessels}
          regions={regions}
          accessToken={accessToken}
          onClose={() => setShowDataEntry(false)}
          onSaved={() =>
            setRefresh((value) => value + 1)
          }
        />

      )}

    </div>

  );

}
