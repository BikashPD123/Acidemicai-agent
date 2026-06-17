import GlassCard from '../components/ui/GlassCard';
import StatCard from '../components/ui/StatCard';
import ProgressBar from '../components/ui/ProgressBar';
import { FileText, Clock, BookOpen, Trophy, TrendingUp } from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend,
} from 'recharts';

const weeklyStudy = [
  { week: 'Week 1', hours: 18 }, { week: 'Week 2', hours: 22 }, { week: 'Week 3', hours: 15 },
  { week: 'Week 4', hours: 28 }, { week: 'Week 5', hours: 24 }, { week: 'Week 6', hours: 32 },
];

const subjectDist = [
  { name: 'Biology', value: 28, color: '#4ade80' },
  { name: 'Chemistry', value: 18, color: '#60a5fa' },
  { name: 'Physics', value: 22, color: '#f472b6' },
  { name: 'Math', value: 25, color: '#facc15' },
  { name: 'CS', value: 7, color: '#a78bfa' },
];

const examScores = [
  { subject: 'Bio', score: 92 }, { subject: 'Chem', score: 78 },
  { subject: 'Physics', score: 85 }, { subject: 'Math', score: 95 },
  { subject: 'CS', score: 88 },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-panel-solid px-4 py-3">
        <p className="text-label-sm font-geist text-lumina-on-surface-variant">{label}</p>
        <p className="text-body-md font-medium text-lumina-primary-container">{payload[0].value}{typeof payload[0].value === 'number' && payload[0].dataKey === 'hours' ? 'h' : '%'}</p>
      </div>
    );
  }
  return null;
};

export default function Analytics() {
  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="font-geist text-headline-lg text-lumina-on-surface">Analytics</h1>
        <p className="text-body-md text-lumina-on-surface-variant mt-1">Track your academic performance</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={FileText} label="Documents" value="42" trend={12} id="analytics-docs" />
        <StatCard icon={Clock} label="Study Hours" value="128h" trend={18} id="analytics-hours" />
        <StatCard icon={BookOpen} label="Topics Covered" value="34" trend={8} id="analytics-topics" />
        <StatCard icon={Trophy} label="Avg Score" value="88%" trend={5} id="analytics-score" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Study Hours Trend */}
        <GlassCard className="p-6" id="study-hours-chart">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-geist text-headline-sm text-lumina-on-surface">Study Hours Trend</h2>
            <TrendingUp size={18} className="text-green-400" />
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyStudy}>
                <defs>
                  <linearGradient id="colorStudy" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#cfbcff" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#cfbcff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(73,69,79,0.3)" />
                <XAxis dataKey="week" stroke="#948f9a" fontSize={12} fontFamily="Geist" tickLine={false} axisLine={false} />
                <YAxis stroke="#948f9a" fontSize={12} fontFamily="Geist" tickLine={false} axisLine={false} tickFormatter={(v) => `${v}h`} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="hours" stroke="#cfbcff" strokeWidth={2.5} fill="url(#colorStudy)"
                  dot={{ fill: '#cfbcff', stroke: '#141218', strokeWidth: 2, r: 4 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Subject Distribution */}
        <GlassCard className="p-6" id="subject-dist-chart">
          <h2 className="font-geist text-headline-sm text-lumina-on-surface mb-6">Subject Distribution</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={subjectDist} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" stroke="none">
                  {subjectDist.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  formatter={(value) => <span className="text-label-sm text-lumina-on-surface-variant">{value}</span>}
                  iconType="circle"
                  iconSize={8}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      {/* Exam Scores */}
      <GlassCard className="p-6" id="exam-scores-chart">
        <h2 className="font-geist text-headline-sm text-lumina-on-surface mb-6">Exam Scores by Subject</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={examScores}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(73,69,79,0.3)" />
              <XAxis dataKey="subject" stroke="#948f9a" fontSize={12} fontFamily="Geist" tickLine={false} axisLine={false} />
              <YAxis stroke="#948f9a" fontSize={12} fontFamily="Geist" tickLine={false} axisLine={false} domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="score" fill="#cfbcff" radius={[8, 8, 0, 0]} barSize={40}>
                {examScores.map((_, index) => (
                  <Cell key={index} fill={index % 2 === 0 ? '#cfbcff' : '#4f378a'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      {/* Subject Progress */}
      <GlassCard className="p-6" id="subject-progress">
        <h2 className="font-geist text-headline-sm text-lumina-on-surface mb-6">Subject Progress</h2>
        <div className="space-y-5">
          {subjectDist.map((s) => (
            <div key={s.name}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ background: s.color }} />
                  <span className="text-body-sm text-lumina-on-surface">{s.name}</span>
                </div>
                <span className="text-label-sm font-geist text-lumina-primary-container">{s.value + 50}%</span>
              </div>
              <ProgressBar value={s.value + 50} size="md" />
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
