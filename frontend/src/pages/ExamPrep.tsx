import { useState, useEffect } from 'react';
import { GraduationCap, CheckCircle, XCircle, ArrowRight, RotateCcw, Sparkles, Trophy, Loader2 } from 'lucide-react';
import GlassCard from '../components/ui/GlassCard';
import ProgressBar from '../components/ui/ProgressBar';
import { examApi, subjectsApi } from '../services/api';

const difficulties = ['Easy', 'Medium', 'Hard'];

export default function ExamPrep() {
  const [started, setStarted] = useState(false);
  const [currentQ, setCurrentQ] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState('All Subjects');
  const [selectedDifficulty, setSelectedDifficulty] = useState('Medium');
  
  const [questions, setQuestions] = useState<any[]>([]);
  const [sessionId, setSessionId] = useState<string>('');
  const [history, setHistory] = useState<any[]>([]);
  const [subjectsList, setSubjectsList] = useState<string[]>(['All Subjects']);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [explanation, setExplanation] = useState('');
  const [correctAnswerIndex, setCorrectAnswerIndex] = useState<number | null>(null);

  useEffect(() => {
    fetchHistory();
    fetchSubjects();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await examApi.getHistory();
      setHistory(res.data);
    } catch (err) {
      console.error('Failed to fetch exam history', err);
    }
  };

  const fetchSubjects = async () => {
    try {
      const res = await subjectsApi.list();
      const subs = ['All Subjects', ...res.data.map((s: any) => s.name)];
      setSubjectsList(subs);
    } catch (err) {
      console.error('Failed to fetch subjects', err);
    }
  };

  const startQuiz = async () => {
    setIsGenerating(true);
    try {
      const res = await examApi.generateQuiz(
        selectedSubject === 'All Subjects' ? 'General' : selectedSubject,
        5,
        selectedDifficulty.toLowerCase()
      );
      setSessionId(res.data.id);
      setQuestions(res.data.questions);
      setStarted(true);
    } catch (err) {
      console.error('Failed to generate exam', err);
      alert('Failed to generate exam');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAnswer = async (index: number) => {
    if (selectedAnswer !== null || isChecking) return;
    
    setSelectedAnswer(index);
    setIsChecking(true);
    
    try {
      const q = questions[currentQ];
      const res = await examApi.submitAnswer(sessionId, q.id, index);
      
      if (res.data.correct) {
        setScore((s) => s + 1);
      }
      setCorrectAnswerIndex(res.data.correct_answer);
      setExplanation(res.data.explanation);
      setShowExplanation(true);
    } catch (err) {
      console.error('Failed to submit answer', err);
    } finally {
      setIsChecking(false);
    }
  };

  const nextQuestion = () => {
    if (currentQ < questions.length - 1) {
      setCurrentQ((q) => q + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
      setCorrectAnswerIndex(null);
      setExplanation('');
    } else {
      setFinished(true);
      fetchHistory(); // refresh history after finish
    }
  };

  const restart = () => {
    setStarted(false);
    setCurrentQ(0);
    setSelectedAnswer(null);
    setShowExplanation(false);
    setScore(0);
    setFinished(false);
    setQuestions([]);
    setSessionId('');
    setCorrectAnswerIndex(null);
    setExplanation('');
  };

  if (!started) {
    return (
      <div className="space-y-8 animate-fade-in">
        <div>
          <h1 className="font-geist text-headline-lg text-lumina-on-surface">Exam Preparation</h1>
          <p className="text-body-md text-lumina-on-surface-variant mt-1">AI-generated quizzes from your study materials</p>
        </div>

        <GlassCard className="p-8 max-w-2xl mx-auto" id="quiz-setup">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-xl bg-lumina-secondary-container/30 flex items-center justify-center">
              <GraduationCap size={24} className="text-lumina-primary-container" />
            </div>
            <div>
              <h2 className="font-geist text-headline-sm text-lumina-on-surface">Start a Quiz</h2>
              <p className="text-body-sm text-lumina-on-surface-variant">Generated from your uploaded notes</p>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <label className="text-label-sm font-geist text-lumina-on-surface-variant uppercase tracking-wider mb-2 block">Subject</label>
              <div className="flex flex-wrap gap-2">
                {subjectsList.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSelectedSubject(s)}
                    className={`tag transition-all ${selectedSubject === s ? 'bg-lumina-primary-container text-lumina-background' : ''}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-label-sm font-geist text-lumina-on-surface-variant uppercase tracking-wider mb-2 block">Difficulty</label>
              <div className="flex gap-2">
                {difficulties.map((d) => (
                  <button
                    key={d}
                    onClick={() => setSelectedDifficulty(d)}
                    className={`tag transition-all ${selectedDifficulty === d ? 'bg-lumina-primary-container text-lumina-background' : ''}`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-label-sm font-geist text-lumina-on-surface-variant uppercase tracking-wider mb-2 block">Questions</label>
              <p className="text-body-md text-lumina-on-surface">5 questions per quiz</p>
            </div>

            <button 
              onClick={startQuiz} 
              disabled={isGenerating}
              className="btn-primary w-full py-3 flex items-center justify-center gap-2 disabled:opacity-50" 
              id="start-quiz-btn"
            >
              {isGenerating ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />} 
              {isGenerating ? 'Generating Quiz...' : 'Start Quiz'}
            </button>
          </div>
        </GlassCard>

        {/* Past Results */}
        <div>
          <h2 className="font-geist text-headline-sm text-lumina-on-surface mb-4">Recent Results</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {history.length === 0 ? (
              <div className="col-span-full p-6 text-center text-lumina-on-surface-variant glass-panel">
                No past exams found.
              </div>
            ) : (
              history.slice(0, 3).map((r, i) => (
                <GlassCard key={i} className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="tag text-[10px]">{r.subject || 'General'}</span>
                    <span className="text-label-sm text-lumina-outline">{new Date(r.timestamp).toLocaleDateString()}</span>
                  </div>
                  <p className="text-headline-md font-geist text-lumina-on-surface">{Math.round((r.score / r.total_questions) * 100)}%</p>
                  <p className="text-label-sm text-lumina-on-surface-variant mt-1">{r.total_questions} questions</p>
                  <ProgressBar value={Math.round((r.score / r.total_questions) * 100)} size="md" className="mt-3" />
                </GlassCard>
              ))
            )}
          </div>
        </div>
      </div>
    );
  }

  if (finished) {
    const percentage = Math.round((score / questions.length) * 100) || 0;
    return (
      <div className="max-w-2xl mx-auto space-y-8 animate-fade-in">
        <GlassCard className="p-10 text-center" id="quiz-results">
          <Trophy size={48} className="text-lumina-primary-container mx-auto mb-6" />
          <h2 className="font-geist text-headline-lg text-lumina-on-surface mb-2">Quiz Complete!</h2>
          <p className="text-body-lg text-lumina-on-surface-variant mb-6">Here are your results</p>

          <div className="text-display-lg font-geist text-lumina-primary-container mb-4">{percentage}%</div>
          <p className="text-body-md text-lumina-on-surface-variant mb-8">
            {score} out of {questions.length} correct
          </p>

          <ProgressBar value={percentage} size="lg" className="mb-8" />

          <div className="flex gap-4 justify-center">
            <button onClick={restart} className="btn-secondary flex items-center gap-2">
              <RotateCcw size={16} /> Try Again
            </button>
            <button onClick={restart} className="btn-primary flex items-center gap-2">
              New Quiz <ArrowRight size={16} />
            </button>
          </div>
        </GlassCard>
      </div>
    );
  }

  const question = questions[currentQ];

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      {/* Progress */}
      <div className="flex items-center justify-between">
        <span className="text-label-sm font-geist text-lumina-on-surface-variant">
          Question {currentQ + 1} of {questions.length}
        </span>
        <span className="text-label-sm font-geist text-lumina-primary-container">Score: {score}</span>
      </div>
      <ProgressBar value={currentQ + 1} max={questions.length} size="md" />

      {/* Question */}
      <GlassCard className="p-8" id={`question-${currentQ}`}>
        <h2 className="font-geist text-headline-sm text-lumina-on-surface mb-8">{question.question}</h2>

        <div className="space-y-3">
          {question.options.map((opt: string, i: number) => {
            let optClass = 'border-lumina-outline-variant/30 hover:border-lumina-primary-container/50 hover:bg-white/[0.03]';
            if (selectedAnswer !== null) {
              if (i === correctAnswerIndex) optClass = 'border-green-400 bg-green-400/10';
              else if (i === selectedAnswer) optClass = 'border-red-400 bg-red-400/10';
              else optClass = 'border-lumina-outline-variant/20 opacity-50';
            }

            return (
              <button
                key={i}
                onClick={() => handleAnswer(i)}
                disabled={selectedAnswer !== null || isChecking}
                className={`w-full text-left p-4 rounded-xl border transition-all flex items-center gap-4 ${optClass}`}
              >
                <span className="w-8 h-8 rounded-full border border-current flex items-center justify-center text-label-sm font-geist flex-shrink-0">
                  {String.fromCharCode(65 + i)}
                </span>
                <span className="text-body-md text-lumina-on-surface">{opt}</span>
                {isChecking && selectedAnswer === i && <Loader2 size={20} className="animate-spin ml-auto" />}
                {selectedAnswer !== null && i === correctAnswerIndex && <CheckCircle size={20} className="text-green-400 ml-auto" />}
                {selectedAnswer === i && i !== correctAnswerIndex && !isChecking && <XCircle size={20} className="text-red-400 ml-auto" />}
              </button>
            );
          })}
        </div>

        {/* Explanation */}
        {showExplanation && (
          <div className="mt-6 p-4 rounded-xl bg-lumina-surface-container-low border border-white/[0.06] animate-slide-up">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles size={14} className="text-lumina-primary-container" />
              <span className="text-label-sm font-geist text-lumina-primary-container uppercase">Explanation</span>
            </div>
            <p className="text-body-sm text-lumina-on-surface-variant">{explanation}</p>
          </div>
        )}
      </GlassCard>

      {/* Navigation */}
      {selectedAnswer !== null && (
        <div className="flex justify-end">
          <button onClick={nextQuestion} className="btn-primary flex items-center gap-2">
            {currentQ < questions.length - 1 ? (
              <>Next Question <ArrowRight size={16} /></>
            ) : (
              <>See Results <Trophy size={16} /></>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
