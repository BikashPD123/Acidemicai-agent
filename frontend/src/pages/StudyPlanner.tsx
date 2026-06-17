import { useState, useEffect } from 'react';
import { CalendarDays, Plus, CheckCircle, Clock, AlertTriangle, Sparkles, Loader2 } from 'lucide-react';
import GlassCard from '../components/ui/GlassCard';
import ProgressBar from '../components/ui/ProgressBar';
import { plannerApi } from '../services/api';
import type { StudyTask } from '../types';

const priorityConfig: Record<string, { color: string; bg: string; icon: any }> = {
  high: { color: 'text-red-400', bg: 'bg-red-400/10', icon: AlertTriangle },
  medium: { color: 'text-yellow-400', bg: 'bg-yellow-400/10', icon: Clock },
  low: { color: 'text-green-400', bg: 'bg-green-400/10', icon: CheckCircle },
};

export default function StudyPlanner() {
  const [plans, setPlans] = useState<any[]>([]);
  const [tasks, setTasks] = useState<StudyTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Date logic
  const [selectedDateObj, setSelectedDateObj] = useState<Date>(new Date());
  
  const generateDateStrip = () => {
    return Array.from({ length: 7 }).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() + i);
      return d;
    });
  };
  const [dates] = useState<Date[]>(generateDateStrip());
  const selectedDateStr = selectedDateObj.toISOString().split('T')[0];

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const res = await plannerApi.getPlans();
      setPlans(res.data);
      // Flatten all tasks from all plans
      const allTasks: StudyTask[] = [];
      res.data.forEach((p: any) => {
        p.tasks.forEach((t: any) => {
          allTasks.push({ ...t, plan_id: p.id });
        });
      });
      setTasks(allTasks);
    } catch (err) {
      console.error('Failed to fetch study plans', err);
    } finally {
      setLoading(false);
    }
  };

  const handleGeneratePlan = async () => {
    const subjectsRaw = prompt('Enter subjects to study (comma-separated):');
    if (!subjectsRaw) return;
    const examDate = prompt('Enter exam date (YYYY-MM-DD):', dates[6].toISOString().split('T')[0]);
    if (!examDate) return;
    const hoursStr = prompt('Hours per day:', '3');
    
    try {
      setIsGenerating(true);
      await plannerApi.generatePlan(subjectsRaw.split(',').map(s => s.trim()), examDate, Number(hoursStr) || 3);
      await fetchPlans();
    } catch (err) {
      console.error('Failed to generate plan', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const toggleTask = async (taskId: string, planId: string, completed: boolean) => {
    // Optimistic update
    setTasks((prev) => prev.map((t) => t.id === taskId ? { ...t, completed: !completed } : t));
    
    try {
      await plannerApi.updateTask(planId, taskId, !completed);
    } catch (err) {
      console.error('Failed to update task', err);
      // Revert on error
      setTasks((prev) => prev.map((t) => t.id === taskId ? { ...t, completed: completed } : t));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-lumina-primary-container" />
      </div>
    );
  }

  const completedCount = tasks.filter((t) => t.completed).length;
  const totalHours = tasks.reduce((sum, t) => sum + (t.estimated_hours || 0), 0);
  const tasksForSelectedDate = tasks.filter((t) => t.due_date === selectedDateStr);

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-geist text-headline-lg text-lumina-on-surface">Study Planner</h1>
          <p className="text-body-md text-lumina-on-surface-variant mt-1">Organize your learning schedule</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleGeneratePlan}
            disabled={isGenerating}
            className="btn-secondary flex items-center gap-2 text-body-sm" 
            id="generate-plan-btn"
          >
            {isGenerating ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />} 
            AI Generate Plan
          </button>
          <button className="btn-primary flex items-center gap-2 text-body-sm" id="add-task-btn">
            <Plus size={16} /> Add Task
          </button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <GlassCard className="p-5">
          <p className="text-label-sm font-geist text-lumina-on-surface-variant uppercase tracking-wider mb-1">Progress</p>
          <p className="text-headline-md font-geist text-lumina-on-surface">{completedCount}/{tasks.length || 0}</p>
          <ProgressBar value={tasks.length ? (completedCount / tasks.length) * 100 : 0} size="md" className="mt-3" />
        </GlassCard>
        <GlassCard className="p-5">
          <p className="text-label-sm font-geist text-lumina-on-surface-variant uppercase tracking-wider mb-1">Total Hours</p>
          <p className="text-headline-md font-geist text-lumina-on-surface">{totalHours.toFixed(1)}h</p>
          <p className="text-label-sm text-lumina-outline mt-1">Planned this week</p>
        </GlassCard>
        <GlassCard className="p-5">
          <p className="text-label-sm font-geist text-lumina-on-surface-variant uppercase tracking-wider mb-1">Due Today</p>
          <p className="text-headline-md font-geist text-lumina-on-surface">
            {tasks.filter((t) => t.due_date === new Date().toISOString().split('T')[0] && !t.completed).length}
          </p>
          <p className="text-label-sm text-red-400 mt-1">Tasks remaining</p>
        </GlassCard>
      </div>

      {/* Calendar Strip */}
      <GlassCard className="p-6" id="calendar-strip">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-geist text-headline-sm text-lumina-on-surface">
            {selectedDateObj.toLocaleString('default', { month: 'long', year: 'numeric' })}
          </h2>
          <CalendarDays size={20} className="text-lumina-primary-container" />
        </div>
        <div className="grid grid-cols-7 gap-3">
          {dates.map((d, i) => {
            const dateStr = d.toISOString().split('T')[0];
            const isSelected = dateStr === selectedDateStr;
            const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
            
            return (
              <button
                key={dateStr}
                onClick={() => setSelectedDateObj(d)}
                className={`flex flex-col items-center py-3 px-2 rounded-xl transition-all ${
                  isSelected
                    ? 'bg-lumina-primary-container text-lumina-background'
                    : 'hover:bg-white/[0.05] text-lumina-on-surface-variant'
                }`}
              >
                <span className="text-label-sm font-geist">{dayName}</span>
                <span className="text-headline-sm font-geist mt-1">{d.getDate()}</span>
                {tasks.some((t) => t.due_date === dateStr) && !isSelected && (
                  <div className="w-1.5 h-1.5 rounded-full bg-lumina-primary-container mt-1.5" />
                )}
              </button>
            )
          })}
        </div>
      </GlassCard>

      {/* Task List */}
      <div className="space-y-3">
        <h2 className="font-geist text-headline-sm text-lumina-on-surface">
          Tasks for {selectedDateObj.toLocaleDateString('default', { month: 'long', day: 'numeric' })}
        </h2>
        {tasksForSelectedDate.map((task: any) => {
          const priority = priorityConfig[task.priority] || priorityConfig.medium;
          const PriorityIcon = priority.icon;
          return (
            <GlassCard key={task.id} className="p-5" id={`task-${task.id}`}>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => toggleTask(task.id, task.plan_id, task.completed)}
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all flex-shrink-0 ${
                    task.completed
                      ? 'bg-lumina-primary-container border-lumina-primary-container'
                      : 'border-lumina-outline-variant hover:border-lumina-primary-container'
                  }`}
                >
                  {task.completed && <CheckCircle size={14} className="text-lumina-background" />}
                </button>
                <div className="flex-1 min-w-0">
                  <p className={`text-body-md font-medium ${task.completed ? 'line-through text-lumina-outline' : 'text-lumina-on-surface'}`}>
                    {task.title}
                  </p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="tag text-[10px]">{task.subject}</span>
                    {task.estimated_hours && (
                      <span className="text-label-sm text-lumina-outline flex items-center gap-1">
                        <Clock size={10} /> {task.estimated_hours}h
                      </span>
                    )}
                  </div>
                </div>
                <span className={`inline-flex items-center gap-1 text-[10px] px-2.5 py-1 rounded-full ${priority.bg} ${priority.color}`}>
                  <PriorityIcon size={10} /> {task.priority}
                </span>
              </div>
            </GlassCard>
          );
        })}
        {tasksForSelectedDate.length === 0 && (
          <div className="glass-card p-10 text-center">
            <CalendarDays size={32} className="text-lumina-outline mx-auto mb-3" />
            <p className="text-body-md text-lumina-on-surface-variant">No tasks for this date. Generate an AI plan!</p>
          </div>
        )}
      </div>
    </div>
  );
}
