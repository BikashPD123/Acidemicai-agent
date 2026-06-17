import { useState, useEffect } from 'react';
import { FileText, Clock, BookOpen, Trophy, Play, TrendingUp, Sparkles, Loader2, MessageSquare, Upload } from 'lucide-react';
import { Link } from 'react-router-dom';
import StatCard from '../components/ui/StatCard';
import GlassCard from '../components/ui/GlassCard';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import { analyticsApi, settingsApi } from '../services/api';

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-panel-solid px-4 py-3">
        <p className="text-label-sm font-geist text-lumina-on-surface-variant">{label}</p>
        <p className="text-body-md font-medium text-lumina-primary-container">{payload[0].value}h studied</p>
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const [data, setData] = useState<any>(null);
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [dashboardRes, settingsRes] = await Promise.all([
          analyticsApi.getDashboard(),
          settingsApi.get()
        ]);
        setData(dashboardRes.data);
        setSettings(settingsRes.data);
      } catch (error) {
        console.error('Failed to fetch dashboard data', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-lumina-primary-container" />
      </div>
    );
  }

  if (!data) return <div className="text-lumina-on-surface">Failed to load dashboard.</div>;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Banner */}
      <div className="glass-panel p-8 relative overflow-hidden" id="welcome-banner">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-lumina-secondary-container/20 to-transparent rounded-full blur-3xl" />
        <div className="relative">
          <p className="text-label-sm font-geist text-lumina-primary-container uppercase tracking-wider mb-2">
            Welcome Back
          </p>
          <h1 className="font-geist text-headline-lg text-lumina-on-surface mb-2">
            Good morning, {settings?.name || 'Student'}! 👋
          </h1>
          <p className="text-body-md text-lumina-on-surface-variant">
            You've studied {data.total_study_hours} hours this week. Keep up the great work!
          </p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" id="stats-row">
        <StatCard icon={FileText} label="Total Documents" value={data.total_documents.toString()} trend={data.documents_trend} trendLabel="this month" id="stat-documents" />
        <StatCard icon={Clock} label="Study Hours" value={`${data.total_study_hours}h`} trend={data.hours_trend} trendLabel="this week" id="stat-hours" />
        <StatCard icon={BookOpen} label="Subjects" value={data.total_subjects.toString()} trend={0} trendLabel="active" id="stat-subjects" />
        <StatCard icon={Trophy} label="Avg Score" value={`${data.average_score}%`} trend={data.score_trend} trendLabel="improvement" id="stat-score" />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Learning Progress Chart */}
        <GlassCard className="lg:col-span-2 p-6" id="learning-progress">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-geist text-headline-sm text-lumina-on-surface">Learning Progress</h2>
              <p className="text-label-sm text-lumina-on-surface-variant mt-1">Study hours this week</p>
            </div>
            <div className="flex items-center gap-2">
              <TrendingUp size={16} className="text-green-400" />
              <span className="text-body-sm text-green-400">+{data.hours_trend}% vs last week</span>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.study_hours_weekly}>
                <defs>
                  <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#cfbcff" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#cfbcff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(73,69,79,0.3)" />
                <XAxis
                  dataKey="day"
                  stroke="#948f9a"
                  fontSize={12}
                  fontFamily="Geist"
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#948f9a"
                  fontSize={12}
                  fontFamily="Geist"
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `${v}h`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="hours"
                  stroke="#cfbcff"
                  strokeWidth={2.5}
                  fill="url(#colorHours)"
                  dot={{ fill: '#cfbcff', stroke: '#141218', strokeWidth: 2, r: 4 }}
                  activeDot={{ fill: '#e8ddff', stroke: '#cfbcff', strokeWidth: 2, r: 6 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Recent Activity */}
        <GlassCard className="p-6" id="recent-activity">
          <h2 className="font-geist text-headline-sm text-lumina-on-surface mb-4">Recent Activity</h2>
          <div className="space-y-1">
            {data.recent_activity && data.recent_activity.map((item: any) => (
              <div key={item.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-white/[0.03] transition-colors">
                <span className="text-lg flex-shrink-0 mt-0.5">{item.icon}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-body-sm text-lumina-on-surface truncate">
                    <span className="text-lumina-on-surface-variant">{item.action}:</span>{' '}
                    {item.detail}
                  </p>
                  <p className="text-label-sm text-lumina-outline mt-0.5">{item.time}</p>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Bottom Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* AI Recommendations */}
        <GlassCard className="lg:col-span-2 p-6" id="ai-recommendations">
          <div className="flex items-center gap-2 mb-6">
            <Sparkles size={20} className="text-lumina-primary-container" />
            <h2 className="font-geist text-headline-sm text-lumina-on-surface">AI Recommendations</h2>
            <span className="ai-pulse ml-1" />
          </div>
          <div className="space-y-4">
            {data.recommendations && data.recommendations.map((r: any) => (
              <div
                key={r.id}
                className="flex items-center gap-4 p-4 rounded-xl bg-lumina-surface-container-low/50 hover:bg-lumina-surface-container/50 transition-colors cursor-pointer group"
              >
                <div className="w-10 h-10 rounded-lg bg-lumina-secondary-container/30 flex items-center justify-center flex-shrink-0">
                  {r.type === 'review' ? '🔄' : r.type === 'reading' ? '📚' : '✏️'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-body-sm font-medium text-lumina-on-surface">{r.title}</p>
                  <p className="text-label-sm text-lumina-on-surface-variant mt-0.5">{r.desc}</p>
                </div>
                <span className="tag text-[10px]">{r.subject}</span>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Quick Actions */}
        <GlassCard className="p-6" id="quick-actions">
          <h2 className="font-geist text-headline-sm text-lumina-on-surface mb-6">Quick Actions</h2>
          <div className="space-y-3">
            <Link to="/chat" className="flex items-center gap-3 p-4 rounded-xl bg-lumina-secondary-container/20 hover:bg-lumina-secondary-container/30 transition-colors group">
              <MessageSquare size={20} className="text-lumina-primary-container" />
              <span className="text-body-sm text-lumina-on-surface">New AI Chat</span>
            </Link>
            <Link to="/upload" className="flex items-center gap-3 p-4 rounded-xl bg-lumina-secondary-container/20 hover:bg-lumina-secondary-container/30 transition-colors group">
              <Upload size={20} className="text-lumina-primary-container" />
              <span className="text-body-sm text-lumina-on-surface">Upload PDF</span>
            </Link>
            <Link to="/planner" className="flex items-center gap-3 p-4 rounded-xl bg-lumina-secondary-container/20 hover:bg-lumina-secondary-container/30 transition-colors group">
              <Play size={20} className="text-lumina-primary-container" />
              <span className="text-body-sm text-lumina-on-surface">Start Study Session</span>
            </Link>
            <Link to="/exam" className="flex items-center gap-3 p-4 rounded-xl bg-lumina-secondary-container/20 hover:bg-lumina-secondary-container/30 transition-colors group">
              <Trophy size={20} className="text-lumina-primary-container" />
              <span className="text-body-sm text-lumina-on-surface">Take Practice Quiz</span>
            </Link>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
