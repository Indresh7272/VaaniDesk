
import { useCallback, useEffect, useState } from "react";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line
} from "recharts";

import "./AnalyticsDashboard.css";

const API_URL = "http://localhost:5000/api/tickets/analytics";
const TRENDS_URL = "http://localhost:5000/api/tickets/analytics/trends";

const COLORS = {
  blue: "#6366f1",
  green: "#22c55e",
  orange: "#f59e0b",
  red: "#ef4444",
  purple: "#8b5cf6",
  gray: "#94a3b8"
};

function AnalyticsDashboard() {
  // State management
  const [analytics, setAnalytics] = useState(null);
  const [trends, setTrends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch ticket creation trends
  const fetchTrends = useCallback(async () => {
    try {
      const response = await fetch(TRENDS_URL);
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to load ticket trends."
        );
      }

      setTrends(result.trends || []);
    } catch (err) {
      console.error("Ticket trends error:", err);
    }
  }, []);

  // Fetch analytics and trends
  const fetchAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to load analytics."
        );
      }

      setAnalytics(result.analytics);

      // Refresh trends along with analytics
      await fetchTrends();

    } catch (err) {
      setError(
        err.message || "Unable to connect to the backend."
      );
    } finally {
      setLoading(false);
    }
  }, [fetchTrends]);

  // Initial dashboard loading
  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  if (loading) {
    return (
      <div className="analytics-message">
        Loading analytics...
      </div>
    );
  }

  if (error) {
    return (
      <div className="analytics-message">
        <p>{error}</p>
        <button onClick={fetchAnalytics}>
          Retry
        </button>
      </div>
    );
  }

  // Ticket status data
  const statusData = [
    {
      name: "Open",
      value: analytics.tickets_open,
      color: COLORS.blue
    },
    {
      name: "In Progress",
      value: analytics.tickets_in_progress,
      color: COLORS.orange
    },
    {
      name: "Resolved",
      value: analytics.tickets_resolved,
      color: COLORS.green
    },
    {
      name: "Escalated",
      value: analytics.tickets_escalated,
      color: COLORS.red
    }
  ];

  // Priority data
  const priorityData = [
    {
      name: "Low",
      tickets: analytics.tickets_priority_low
    },
    {
      name: "Medium",
      tickets: analytics.tickets_priority_medium
    },
    {
      name: "High",
      tickets: analytics.tickets_priority_high
    },
    {
      name: "Urgent",
      tickets: analytics.tickets_priority_urgent
    }
  ];

  // Sentiment data
  const sentimentData = [
    {
      name: "Positive",
      value: analytics.sentiment_positive,
      color: COLORS.green
    },
    {
      name: "Neutral",
      value: analytics.sentiment_neutral,
      color: COLORS.gray
    },
    {
      name: "Negative",
      value: analytics.sentiment_negative,
      color: COLORS.red
    }
  ];

  // AI analysis data
  const analysisData = [
    {
      name: "Gemini AI",
      tickets: analytics.gemini_tickets
    },
    {
      name: "Rule-based",
      tickets: analytics.rule_based_tickets
    }
  ];

  const totalTickets = analytics.total_tickets;

  const resolutionRate = totalTickets
    ? (
        (analytics.tickets_resolved / totalTickets) * 100
      ).toFixed(1)
    : "0.0";

  // Reusable chart card
  function ChartCard({ title, children }) {
    return (
      <section className="analytics-card chart-card">
        <h3>{title}</h3>
        {children}
      </section>
    );
  }

  // Reusable donut chart
  function DonutChart({ data }) {
    const total = data.reduce(
      (sum, item) => sum + item.value,
      0
    );

    if (total === 0) {
      return (
        <p className="chart-empty">
          No data available yet.
        </p>
      );
    }

    const renderPercentageLabel = ({
      cx,
      cy,
      midAngle,
      outerRadius,
      percent
    }) => {
      if (percent < 0.05) return null;

      const RADIAN = Math.PI / 180;
      const radius = outerRadius + 20;

      const x =
        cx + radius * Math.cos(-midAngle * RADIAN);

      const y =
        cy + radius * Math.sin(-midAngle * RADIAN);

      return (
        <text
          x={x}
          y={y}
          fill="#475569"
          textAnchor={x > cx ? "start" : "end"}
          dominantBaseline="central"
          fontSize={12}
          fontWeight={600}
        >
          {(percent * 100).toFixed(0)}%
        </text>
      );
    };

    return (
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="46%"
            innerRadius={68}
            outerRadius={95}
            paddingAngle={3}
            label={renderPercentageLabel}
            labelLine={false}
          >
            {data.map((item) => (
              <Cell
                key={item.name}
                fill={item.color}
              />
            ))}
          </Pie>

          <text
            x="50%"
            y="44%"
            textAnchor="middle"
            dominantBaseline="central"
            fill="#64748b"
            fontSize="12"
          >
            Total
          </text>

          <text
            x="50%"
            y="54%"
            textAnchor="middle"
            dominantBaseline="central"
            fill="#0f172a"
            fontSize="25"
            fontWeight="700"
          >
            {total}
          </text>

          <Tooltip
            formatter={(value, name) => [
              `${value} tickets`,
              name
            ]}
          />

          <Legend verticalAlign="bottom" />
        </PieChart>
      </ResponsiveContainer>
    );
  }

  // Priority bar chart
  function PriorityChart({ data }) {
    return (
      <ResponsiveContainer width="100%" height={280}>
        <BarChart
          data={data}
          margin={{
            top: 15,
            right: 15,
            left: -15,
            bottom: 5
          }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
          />

          <XAxis dataKey="name" />
          <YAxis allowDecimals={false} />

          <Tooltip
            formatter={(value) => [
              `${value} tickets`,
              "Total"
            ]}
          />

          <Bar
            dataKey="tickets"
            name="Tickets"
            fill={COLORS.blue}
            radius={[6, 6, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    );
  }

  // AI analysis comparison chart
  function AnalysisChart({ data }) {
    return (
      <ResponsiveContainer width="100%" height={280}>
        <BarChart
          data={data}
          margin={{
            top: 15,
            right: 15,
            left: -15,
            bottom: 5
          }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
          />

          <XAxis dataKey="name" />
          <YAxis allowDecimals={false} />

          <Tooltip
            formatter={(value) => [
              `${value} tickets`,
              "Total"
            ]}
          />

          <Bar
            dataKey="tickets"
            name="Tickets"
            fill={COLORS.purple}
            radius={[6, 6, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    );
  }

  // Ticket creation trends line chart
  function TrendsChart({ data }) {
    if (!data || data.length === 0) {
      return (
        <p className="chart-empty">
          No ticket trend data available.
        </p>
      );
    }

    return (
      <ResponsiveContainer width="100%" height={300}>
        <LineChart
          data={data}
          margin={{
            top: 15,
            right: 20,
            left: 0,
            bottom: 5
          }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
          />

          <XAxis
            dataKey="date"
            tickFormatter={(date) => {
              const parts = date.split("-");
              return `${parts[2]}/${parts[1]}`;
            }}
          />

          <YAxis allowDecimals={false} />

          <Tooltip
            labelFormatter={(date) => `Date: ${date}`}
            formatter={(value) => [
              `${value} tickets`,
              "Created"
            ]}
          />

          <Line
            type="monotone"
            dataKey="total_tickets"
            name="Tickets Created"
            stroke={COLORS.blue}
            strokeWidth={3}
            activeDot={{ r: 7 }}
            dot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    );
  }

  return (
    <div className="analytics-dashboard">

      {/* Dashboard header */}
      <div className="analytics-header">
        <div>
          <h2>Analytics Overview</h2>
          <p>
            Monitor support performance and AI insights.
          </p>
        </div>

        <button
          onClick={fetchAnalytics}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "Refresh Analytics"}
        </button>
      </div>

      {/* Summary cards */}
      <section className="analytics-summary">

        <div className="summary-card">
          <span>Total Tickets</span>
          <h2>{totalTickets}</h2>
        </div>

        <div className="summary-card">
          <span>Open Tickets</span>
          <h2>{analytics.tickets_open}</h2>
        </div>

        <div className="summary-card">
          <span>In Progress</span>
          <h2>{analytics.tickets_in_progress}</h2>
        </div>

        <div className="summary-card">
          <span>Resolved Tickets</span>
          <h2>{analytics.tickets_resolved}</h2>
        </div>

        <div className="summary-card">
          <span>Resolution Rate</span>
          <h2>{resolutionRate}%</h2>
        </div>

      </section>

      {/* Analytics charts */}
      <div className="analytics-grid">

        <ChartCard title="Ticket Status Distribution">
          <DonutChart data={statusData} />
        </ChartCard>

        <ChartCard title="Priority Distribution">
          <PriorityChart data={priorityData} />
        </ChartCard>

        <ChartCard title="Customer Sentiment Analysis">
          <DonutChart data={sentimentData} />
        </ChartCard>

        <ChartCard title="AI Analysis Comparison">
          <AnalysisChart data={analysisData} />
        </ChartCard>

        <ChartCard title="Ticket Creation Trends (Last 7 Days)">
          <TrendsChart data={trends} />
        </ChartCard>

      </div>
    </div>
  );
}

export default AnalyticsDashboard;
