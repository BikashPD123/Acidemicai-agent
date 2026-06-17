import { useState, useEffect } from 'react';
import { BookOpen, FileText, MessageSquare, Plus, ChevronRight, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import GlassCard from '../components/ui/GlassCard';
import ProgressBar from '../components/ui/ProgressBar';
import { subjectsApi } from '../services/api';
import type { Subject } from '../types';

export default function Subjects() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      const res = await subjectsApi.list();
      setSubjects(res.data);
    } catch (err) {
      console.error('Failed to fetch subjects', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSubject = async () => {
    const name = prompt('Enter subject name:');
    if (!name) return;
    
    const description = prompt('Enter subject description:') || 'New subject';
    
    try {
      setIsAdding(true);
      await subjectsApi.create(name, description);
      await fetchSubjects();
    } catch (err) {
      console.error('Failed to add subject', err);
    } finally {
      setIsAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-lumina-primary-container" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-geist text-headline-lg text-lumina-on-surface">Subjects</h1>
          <p className="text-body-md text-lumina-on-surface-variant mt-1">Manage your learning areas</p>
        </div>
        <button 
          className="btn-primary flex items-center gap-2 text-body-sm" 
          id="add-subject-btn"
          onClick={handleAddSubject}
          disabled={isAdding}
        >
          {isAdding ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />} 
          Add Subject
        </button>
      </div>

      {/* Subjects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {subjects.length === 0 ? (
          <div className="col-span-full p-8 text-center text-lumina-on-surface-variant glass-panel">
            No subjects found. Click "Add Subject" to get started.
          </div>
        ) : (
          subjects.map((subject) => (
            <GlassCard key={subject.id} className="p-6 group" id={`subject-${subject.id}`}>
              <div className="flex items-start justify-between mb-4">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ background: `${subject.color}15` }}
                >
                  <BookOpen size={24} style={{ color: subject.color }} />
                </div>
                <Link
                  to="/chat"
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-lumina-on-surface-variant hover:text-lumina-primary-container"
                >
                  <ChevronRight size={20} />
                </Link>
              </div>

              <h3 className="font-geist text-headline-sm text-lumina-on-surface mb-1">{subject.name}</h3>
              <p className="text-body-sm text-lumina-on-surface-variant mb-4">{subject.description}</p>

              {/* Stats */}
              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center gap-1.5 text-label-sm text-lumina-on-surface-variant">
                  <FileText size={12} />
                  <span>{subject.document_count || 0} docs</span>
                </div>
                <div className="flex items-center gap-1.5 text-label-sm text-lumina-on-surface-variant">
                  <MessageSquare size={12} />
                  <span>{subject.topics?.length || 0} topics</span>
                </div>
              </div>

              {/* Progress */}
              <div className="mb-3">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-label-sm text-lumina-on-surface-variant">Progress</span>
                  <span className="text-label-sm font-geist text-lumina-primary-container">{subject.progress || 0}%</span>
                </div>
                <ProgressBar value={subject.progress || 0} size="md" />
              </div>

              {/* Topics */}
              <div className="flex flex-wrap gap-1.5 mt-4">
                {(subject.topics || []).slice(0, 3).map((topic) => (
                  <span key={topic} className="tag text-[10px]">{topic}</span>
                ))}
                {(subject.topics || []).length > 3 && (
                  <span className="tag text-[10px] bg-lumina-surface-container">+{(subject.topics?.length || 0) - 3}</span>
                )}
              </div>
            </GlassCard>
          ))
        )}
      </div>
    </div>
  );
}
