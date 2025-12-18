
import React, { useState, useEffect } from 'react';
import { View, Question, ExamResult } from './types';
import { GraduationCap, Shield, ArrowLeft, Trash, Plus } from './components/Icons';
import AIChat from './components/AIChat';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const App: React.FC = () => {
  const [view, setView] = useState<View>('HOME');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [results, setResults] = useState<ExamResult[]>([]);
  const [studentInfo, setStudentInfo] = useState({ name: '', subject: '' });
  const [currentExamQuestions, setCurrentExamQuestions] = useState<Question[]>([]);
  const [latestResult, setLatestResult] = useState<ExamResult | null>(null);

  // Persistence
  useEffect(() => {
    const savedQs = localStorage.getItem('ultra_questions');
    const savedRs = localStorage.getItem('ultra_results');
    if (savedQs) setQuestions(JSON.parse(savedQs));
    if (savedRs) setResults(JSON.parse(savedRs));
  }, []);

  useEffect(() => {
    localStorage.setItem('ultra_questions', JSON.stringify(questions));
    localStorage.setItem('ultra_results', JSON.stringify(results));
  }, [questions, results]);

  const handleAdminLogin = (key: string) => {
    if (key === 'admin') setView('ADMIN_DASHBOARD');
    else alert('Invalid Admin Key');
  };

  const handleStudentLogin = (passkey: string, name: string, subject: string) => {
    if (passkey !== '1234') return alert('Incorrect Passkey');
    if (!name || !subject) return alert('Please provide all details');
    
    const filtered = questions.filter(q => q.subject === subject);
    if (filtered.length === 0) return alert('No questions found for this subject');

    setStudentInfo({ name, subject });
    setCurrentExamQuestions(filtered);
    setView('EXAM_HALL');
  };

  const handleFinishExam = (score: number, total: number) => {
    const result: ExamResult = {
      id: Date.now().toString(),
      studentName: studentInfo.name,
      subject: studentInfo.subject,
      score,
      totalPoints: total,
      date: new Date().toLocaleDateString(),
      timestamp: Date.now()
    };
    setResults(prev => [result, ...prev]);
    setLatestResult(result);
    setView('RESULT_VIEW');
  };

  return (
    <div className="min-h-screen">
      {view === 'HOME' && <Home onSelectView={setView} />}
      {view === 'ADMIN_LOGIN' && <AuthView type="ADMIN" onBack={() => setView('HOME')} onLogin={handleAdminLogin} />}
      {view === 'STUDENT_LOGIN' && (
        <AuthView 
          type="STUDENT" 
          subjects={[...new Set(questions.map(q => q.subject))]} 
          onBack={() => setView('HOME')} 
          onLogin={handleStudentLogin} 
        />
      )}
      {view === 'ADMIN_DASHBOARD' && (
        <AdminDashboard 
          questions={questions} 
          setQuestions={setQuestions} 
          results={results} 
          onLogout={() => setView('HOME')} 
        />
      )}
      {view === 'EXAM_HALL' && (
        <ExamHall 
          questions={currentExamQuestions} 
          onFinish={handleFinishExam} 
          studentName={studentInfo.name}
        />
      )}
      {view === 'RESULT_VIEW' && latestResult && (
        <ResultView result={latestResult} onBack={() => setView('HOME')} />
      )}
      {view === 'DEV_INFO' && <DeveloperInfo onBack={() => setView('HOME')} />}
      
      <AIChat />
    </div>
  );
};

// --- View Components ---

const Home: React.FC<{ onSelectView: (v: View) => void }> = ({ onSelectView }) => (
  <div className="min-h-screen flex flex-col items-center justify-center px-6 relative overflow-hidden">
    <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-[120px] -z-10 animate-pulse"></div>
    <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-600/10 rounded-full blur-[120px] -z-10 animate-pulse delay-700"></div>

    <div className="text-center mb-16 max-w-2xl">
      <div className="inline-flex p-4 bg-indigo-600/20 rounded-3xl border border-indigo-500/20 mb-6 animate-bounce">
        <GraduationCap size={48} className="text-indigo-400" />
      </div>
      <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-4 bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-500">
        Ultra Pro <span className="text-indigo-500">Exam Portal</span>
      </h1>
      <p className="text-lg text-slate-400 font-medium">
        Experience the next generation of academic excellence with our advanced examination environment.
      </p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
      <button 
        onClick={() => onSelectView('ADMIN_LOGIN')}
        className="glass p-10 rounded-[2.5rem] border-white/5 hover:border-indigo-500/50 transition-all group hover:-translate-y-2"
      >
        <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-indigo-600/20 transition-colors">
          <Shield className="text-slate-400 group-hover:text-indigo-400" size={32} />
        </div>
        <h3 className="text-2xl font-bold mb-2">Admin Portal</h3>
        <p className="text-slate-500 text-sm">Manage question banks, track student performance, and monitor analytics.</p>
      </button>

      <button 
        onClick={() => onSelectView('STUDENT_LOGIN')}
        className="glass p-10 rounded-[2.5rem] border-white/5 hover:border-cyan-500/50 transition-all group hover:-translate-y-2"
      >
        <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-cyan-600/20 transition-colors">
          <GraduationCap className="text-slate-400 group-hover:text-cyan-400" size={32} />
        </div>
        <h3 className="text-2xl font-bold mb-2">Student Portal</h3>
        <p className="text-slate-500 text-sm">Access your assigned exams, view real-time results, and use the AI tutor.</p>
      </button>
    </div>

    <footer className="mt-20">
      <button onClick={() => onSelectView('DEV_INFO')} className="text-slate-500 hover:text-indigo-400 text-sm font-semibold tracking-wider flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-slate-900 border border-white/10 flex items-center justify-center overflow-hidden">
          <img src="https://i.ibb.co/7DPv5gW/image.png" alt="Dev" className="w-full h-full object-cover" />
        </div>
        DEVELOPED BY AHAMED RAHIM
      </button>
    </footer>
  </div>
);

const AuthView: React.FC<{ 
  type: 'ADMIN' | 'STUDENT'; 
  subjects?: string[];
  onBack: () => void;
  onLogin: (...args: any[]) => void;
}> = ({ type, subjects = [], onBack, onLogin }) => {
  const [pass, setPass] = useState('');
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md animate-in fade-in zoom-in duration-300">
        <button onClick={onBack} className="flex items-center gap-2 text-slate-400 hover:text-white mb-8 transition-colors">
          <ArrowLeft size={20} /> Back to Home
        </button>
        <div className="glass p-10 rounded-[3rem] border-white/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-[60px]"></div>
          
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold mb-2">{type === 'ADMIN' ? 'Administrator' : 'Student'} Login</h2>
            <p className="text-slate-500 text-sm">Enter credentials to proceed</p>
          </div>

          <div className="space-y-5">
            {type === 'STUDENT' && (
              <>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase ml-1">Your Full Name</label>
                  <input 
                    type="text" 
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Enter name"
                    className="w-full bg-slate-900/50 border border-white/10 p-4 rounded-2xl mt-1 outline-none focus:border-indigo-500 transition-colors" 
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase ml-1">Select Exam Subject</label>
                  <select 
                    value={subject}
                    onChange={e => setSubject(e.target.value)}
                    className="w-full bg-slate-900/50 border border-white/10 p-4 rounded-2xl mt-1 outline-none focus:border-indigo-500 transition-colors appearance-none"
                  >
                    <option value="">Choose Subject</option>
                    {subjects.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </>
            )}
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase ml-1">System Passkey</label>
              <input 
                type="password" 
                value={pass}
                onChange={e => setPass(e.target.value)}
                placeholder="••••••••" 
                className="w-full bg-slate-900/50 border border-white/10 p-4 rounded-2xl mt-1 outline-none focus:border-indigo-500 transition-colors" 
              />
            </div>
            <button 
              onClick={() => type === 'ADMIN' ? onLogin(pass) : onLogin(pass, name, subject)}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-4 rounded-2xl shadow-lg shadow-indigo-500/20 transition-all active:scale-[0.98]"
            >
              Access System
            </button>
          </div>
          <div className="mt-8 text-center">
            <p className="text-xs text-slate-600">Default Keys: Admin='admin', Student='1234'</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const AdminDashboard: React.FC<{ 
  questions: Question[]; 
  setQuestions: React.Dispatch<React.SetStateAction<Question[]>>;
  results: ExamResult[];
  onLogout: () => void;
}> = ({ questions, setQuestions, results, onLogout }) => {
  const [activeTab, setActiveTab] = useState<'stats' | 'bank' | 'results'>('stats');
  const [newQ, setNewQ] = useState({ subject: '', text: '', options: ['', '', '', ''], correct: '', points: 1 });

  const addQuestion = () => {
    if (!newQ.text || !newQ.correct || !newQ.subject) return alert('Please fill all fields');
    const q: Question = {
      id: Date.now().toString(),
      subject: newQ.subject,
      text: newQ.text,
      options: newQ.options.filter(o => o.trim() !== ''),
      correctAnswer: newQ.correct,
      points: Number(newQ.points)
    };
    setQuestions(prev => [...prev, q]);
    setNewQ({ subject: '', text: '', options: ['', '', '', ''], correct: '', points: 1 });
  };

  const deleteQuestion = (id: string) => {
    setQuestions(prev => prev.filter(q => q.id !== id));
  };

  const passCount = results.filter(r => (r.score / r.totalPoints) >= 0.4).length;
  const passRate = results.length > 0 ? Math.round((passCount / results.length) * 100) : 0;

  const chartData = [
    { name: 'Passed', value: passCount },
    { name: 'Failed', value: results.length - passCount }
  ];

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <div className="w-72 glass border-r border-white/10 flex flex-col p-8 hidden md:flex">
        <div className="flex items-center gap-3 mb-12">
          <Shield className="text-indigo-500" />
          <h2 className="font-bold text-xl">Admin Control</h2>
        </div>

        <nav className="flex-1 space-y-2">
          {[
            { id: 'stats', label: 'Dashboard Stats' },
            { id: 'bank', label: 'Question Bank' },
            { id: 'results', label: 'Student Results' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`w-full text-left p-4 rounded-2xl font-medium transition-all ${
                activeTab === tab.id ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:bg-white/5'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <button 
          onClick={onLogout}
          className="mt-auto flex items-center gap-2 text-red-400 hover:text-red-300 font-bold px-4 py-2 rounded-xl border border-red-500/20 hover:bg-red-500/10 transition-colors"
        >
          Logout Session
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 p-8 md:p-12 overflow-y-auto">
        {activeTab === 'stats' && (
          <div className="space-y-10 animate-in fade-in duration-500">
            <header>
              <h1 className="text-4xl font-bold mb-2">Performance Analytics</h1>
              <p className="text-slate-500">Real-time overview of the examination system health.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { label: 'Total Questions', val: questions.length, color: 'text-indigo-400' },
                { label: 'Total Exams Taken', val: results.length, color: 'text-cyan-400' },
                { label: 'Global Pass Rate', val: `${passRate}%`, color: 'text-emerald-400' }
              ].map(stat => (
                <div key={stat.label} className="glass p-8 rounded-[2rem] border-white/5">
                  <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-2">{stat.label}</p>
                  <p className={`text-4xl font-bold ${stat.color}`}>{stat.val}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="glass p-8 rounded-[2.5rem] flex flex-col items-center">
                <h3 className="font-bold text-lg mb-6 self-start">Success Distribution</h3>
                <div className="w-full h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={chartData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                        <Cell fill="#6366f1" />
                        <Cell fill="#1e293b" stroke="#334155" />
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex gap-4 mt-4">
                  <div className="flex items-center gap-2 text-sm"><div className="w-3 h-3 rounded-full bg-indigo-500"></div> Passed</div>
                  <div className="flex items-center gap-2 text-sm"><div className="w-3 h-3 rounded-full bg-slate-800"></div> Failed</div>
                </div>
              </div>

              <div className="glass p-8 rounded-[2.5rem]">
                <h3 className="font-bold text-lg mb-6">Recent Activity</h3>
                <div className="space-y-4">
                  {results.slice(0, 5).map(r => (
                    <div key={r.id} className="flex justify-between items-center p-4 bg-white/5 rounded-2xl border border-white/5">
                      <div>
                        <p className="font-bold text-sm">{r.studentName}</p>
                        <p className="text-xs text-slate-500">{r.subject} • {r.date}</p>
                      </div>
                      <span className={`text-xs font-bold px-3 py-1 rounded-full ${r.score / r.totalPoints >= 0.4 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                        {r.score}/{r.totalPoints}
                      </span>
                    </div>
                  ))}
                  {results.length === 0 && <p className="text-slate-500 text-center py-10">No activities recorded yet.</p>}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'bank' && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <header className="flex justify-between items-center">
              <div>
                <h1 className="text-4xl font-bold mb-2">Question Bank</h1>
                <p className="text-slate-500">Construct and manage your examination inventory.</p>
              </div>
            </header>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
              <div className="glass p-8 rounded-[2.5rem] border-indigo-500/20 h-fit sticky top-8">
                <h3 className="font-bold text-xl mb-6">New MCQ Question</h3>
                <div className="space-y-4">
                  <input 
                    placeholder="Subject Name" 
                    value={newQ.subject}
                    onChange={e => setNewQ({...newQ, subject: e.target.value})}
                    className="w-full bg-slate-900 p-4 rounded-2xl border border-white/5 outline-none focus:border-indigo-500 text-sm" 
                  />
                  <textarea 
                    placeholder="Enter question text..." 
                    rows={3}
                    value={newQ.text}
                    onChange={e => setNewQ({...newQ, text: e.target.value})}
                    className="w-full bg-slate-900 p-4 rounded-2xl border border-white/5 outline-none focus:border-indigo-500 text-sm"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    {newQ.options.map((opt, i) => (
                      <input 
                        key={i}
                        placeholder={`Option ${i+1}`} 
                        value={opt}
                        onChange={e => {
                          const updated = [...newQ.options];
                          updated[i] = e.target.value;
                          setNewQ({...newQ, options: updated});
                        }}
                        className="bg-slate-900 p-4 rounded-2xl border border-white/5 outline-none focus:border-indigo-500 text-xs"
                      />
                    ))}
                  </div>
                  <select 
                    value={newQ.correct}
                    onChange={e => setNewQ({...newQ, correct: e.target.value})}
                    className="w-full bg-slate-900 p-4 rounded-2xl border border-white/5 outline-none focus:border-indigo-500 text-sm appearance-none"
                  >
                    <option value="">Select Correct Answer</option>
                    {newQ.options.filter(o => o).map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                  <button 
                    onClick={addQuestion}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-4 rounded-2xl shadow-lg shadow-indigo-500/20 transition-all flex items-center justify-center gap-2"
                  >
                    <Plus size={20} /> Save Question
                  </button>
                </div>
              </div>

              <div className="xl:col-span-2 space-y-4">
                {questions.length === 0 && <div className="text-center py-20 opacity-30">The question bank is currently empty.</div>}
                {questions.map((q, idx) => (
                  <div key={q.id} className="glass p-6 rounded-[2rem] flex items-start gap-4 hover:border-white/20 transition-all">
                    <div className="w-10 h-10 bg-indigo-600/10 text-indigo-400 rounded-xl flex items-center justify-center font-bold text-xs shrink-0">{idx + 1}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 bg-indigo-600/20 text-indigo-400 rounded-md">{q.subject}</span>
                      </div>
                      <p className="font-semibold mb-3 leading-relaxed">{q.text}</p>
                      <div className="grid grid-cols-2 gap-2 mb-3">
                        {q.options.map(o => (
                          <div key={o} className={`text-xs p-3 rounded-xl border ${o === q.correctAnswer ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-white/5 border-white/5 text-slate-400'}`}>
                            {o} {o === q.correctAnswer && "✓"}
                          </div>
                        ))}
                      </div>
                    </div>
                    <button onClick={() => deleteQuestion(q.id)} className="text-red-500/50 hover:text-red-400 p-2 hover:bg-red-500/10 rounded-xl transition-all">
                      <Trash size={18} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'results' && (
          <div className="space-y-8 animate-in fade-in duration-500">
             <header>
              <h1 className="text-4xl font-bold mb-2">Master Results Ledger</h1>
              <p className="text-slate-500">Complete archive of all examinations processed by the system.</p>
            </header>

            <div className="glass rounded-[2.5rem] overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-white/5 border-b border-white/5">
                  <tr>
                    <th className="p-6 text-xs font-bold uppercase tracking-widest text-slate-500">Student Name</th>
                    <th className="p-6 text-xs font-bold uppercase tracking-widest text-slate-500">Subject</th>
                    <th className="p-6 text-xs font-bold uppercase tracking-widest text-slate-500">Performance</th>
                    <th className="p-6 text-xs font-bold uppercase tracking-widest text-slate-500">Status</th>
                    <th className="p-6 text-xs font-bold uppercase tracking-widest text-slate-500">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {results.map(r => {
                    const pass = r.score / r.totalPoints >= 0.4;
                    return (
                      <tr key={r.id} className="hover:bg-white/5 transition-colors">
                        <td className="p-6 font-bold">{r.studentName}</td>
                        <td className="p-6 text-slate-400">{r.subject}</td>
                        <td className="p-6 font-mono text-indigo-400">{r.score} / {r.totalPoints}</td>
                        <td className="p-6">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${pass ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                            {pass ? 'Qualified' : 'Failed'}
                          </span>
                        </td>
                        <td className="p-6 text-slate-500 text-sm">{r.date}</td>
                      </tr>
                    );
                  })}
                  {results.length === 0 && (
                    <tr><td colSpan={5} className="p-10 text-center text-slate-500">No records found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const ExamHall: React.FC<{ 
  questions: Question[]; 
  onFinish: (score: number, total: number) => void;
  studentName: string;
}> = ({ questions, onFinish, studentName }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState(questions.length * 60); // 1 min per question

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleSubmit = () => {
    let score = 0;
    questions.forEach(q => {
      if (answers[q.id] === q.correctAnswer) score += q.points;
    });
    const totalPossible = questions.reduce((sum, q) => sum + q.points, 0);
    onFinish(score, totalPossible);
  };

  const currentQ = questions[currentIdx];
  const progress = ((currentIdx + 1) / questions.length) * 100;
  
  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col p-6 md:p-12 items-center">
      <div className="w-full max-w-4xl flex justify-between items-center mb-10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white font-bold">
            {currentIdx + 1}
          </div>
          <div>
            <h2 className="text-xl font-bold">{currentQ.subject} Exam</h2>
            <p className="text-xs text-slate-500 uppercase font-bold tracking-widest">Question {currentIdx + 1} of {questions.length}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="text-right hidden sm:block">
            <p className="text-xs text-slate-500 uppercase font-bold mb-1">Session Timer</p>
            <p className={`text-2xl font-mono font-bold ${timeLeft < 60 ? 'text-red-500 animate-pulse' : 'text-indigo-400'}`}>
              {formatTime(timeLeft)}
            </p>
          </div>
          <button 
            onClick={() => {
              if (window.confirm("Submit exam now?")) handleSubmit();
            }}
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-8 py-3 rounded-2xl shadow-lg shadow-emerald-500/20 transition-all"
          >
            Submit
          </button>
        </div>
      </div>

      <div className="w-full max-w-4xl h-2 bg-white/5 rounded-full mb-10 overflow-hidden">
        <div className="h-full bg-indigo-500 transition-all duration-500" style={{ width: `${progress}%` }}></div>
      </div>

      <div className="w-full max-w-4xl glass p-10 md:p-16 rounded-[3rem] border-white/5 animate-in fade-in slide-in-from-bottom-5 duration-500">
        <h3 className="text-2xl md:text-4xl font-bold mb-12 leading-tight">
          {currentQ.text}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {currentQ.options.map((opt) => (
            <button 
              key={opt}
              onClick={() => setAnswers(prev => ({...prev, [currentQ.id]: opt}))}
              className={`p-6 text-left rounded-3xl border transition-all flex items-center gap-4 ${
                answers[currentQ.id] === opt 
                ? 'bg-indigo-600 border-indigo-400 text-white shadow-xl shadow-indigo-500/20 translate-x-1' 
                : 'bg-white/5 border-white/5 hover:border-indigo-500/30 text-slate-300'
              }`}
            >
              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-[10px] font-bold ${
                answers[currentQ.id] === opt ? 'bg-white border-white text-indigo-600' : 'border-white/20 text-white/20'
              }`}>
                {answers[currentQ.id] === opt ? "✓" : ""}
              </div>
              <span className="font-medium">{opt}</span>
            </button>
          ))}
        </div>

        <div className="flex justify-between mt-16 pt-10 border-t border-white/5">
          <button 
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx(prev => prev - 1)}
            className="flex items-center gap-2 text-slate-400 hover:text-white disabled:opacity-30 px-6 py-3 rounded-2xl transition-colors"
          >
            <ArrowLeft size={18} /> Previous Question
          </button>
          {currentIdx < questions.length - 1 ? (
             <button 
                onClick={() => setCurrentIdx(prev => prev + 1)}
                className="bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 hover:text-white px-10 py-4 rounded-2xl transition-all font-bold"
              >
                Next Step
              </button>
          ) : (
             <button 
                onClick={() => {
                   if (window.confirm("Finished all questions. Ready to submit?")) handleSubmit();
                }}
                className="bg-emerald-600 hover:bg-emerald-500 text-white px-10 py-4 rounded-2xl shadow-lg transition-all font-bold"
              >
                Finalize Exam
              </button>
          )}
        </div>
      </div>
    </div>
  );
};

const ResultView: React.FC<{ result: ExamResult; onBack: () => void }> = ({ result, onBack }) => {
  const isPassed = result.score / result.totalPoints >= 0.4;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-950">
      <div className="w-full max-w-4xl glass p-12 rounded-[4rem] text-center border-white/10 relative overflow-hidden animate-in zoom-in duration-500">
        <div className={`absolute top-0 left-0 w-full h-2 ${isPassed ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
        
        <div className={`w-24 h-24 mx-auto mb-8 rounded-full flex items-center justify-center ${isPassed ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
          {isPassed ? <GraduationCap size={48} /> : <Shield size={48} />}
        </div>

        <h1 className="text-5xl font-extrabold mb-4">{isPassed ? 'Congratulations!' : 'Hard Luck!'}</h1>
        <p className="text-slate-400 mb-12 text-lg">
          {isPassed 
            ? `Fantastic performance, ${result.studentName}! You've successfully qualified.` 
            : `Keep pushing, ${result.studentName}. Excellence is a journey, not a destination.`}
        </p>

        <div className="grid grid-cols-2 gap-8 mb-16 max-w-xl mx-auto">
          <div className="p-8 bg-white/5 rounded-3xl border border-white/5">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Final Score</p>
            <p className="text-4xl font-bold text-indigo-400">{result.score}</p>
          </div>
          <div className="p-8 bg-white/5 rounded-3xl border border-white/5">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Status</p>
            <p className={`text-4xl font-bold ${isPassed ? 'text-emerald-400' : 'text-red-400'}`}>
              {isPassed ? 'PASS' : 'FAIL'}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button 
            onClick={() => window.print()}
            className="bg-white text-slate-950 font-bold px-10 py-4 rounded-2xl hover:bg-slate-200 transition-all flex items-center justify-center gap-2 no-print"
          >
            Download Certificate
          </button>
          <button 
            onClick={onBack}
            className="bg-white/5 hover:bg-white/10 text-white font-bold px-10 py-4 rounded-2xl border border-white/10 transition-all no-print"
          >
            Back to Home
          </button>
        </div>

        {/* Certificate Section for Print */}
        <div className="hidden print:block fixed inset-0 bg-white text-slate-950 p-20 text-center flex flex-col items-center justify-center z-[9999]">
          <div className="border-[12px] border-double border-slate-900 p-10 w-full h-full flex flex-col items-center justify-center">
            <h1 className="text-6xl font-serif mb-10">CERTIFICATE OF ACHIEVEMENT</h1>
            <p className="text-xl mb-6">This is to certify that</p>
            <h2 className="text-5xl font-bold underline mb-8">{result.studentName}</h2>
            <p className="text-xl mb-12">has successfully completed the examination for</p>
            <h3 className="text-3xl font-bold text-indigo-800 mb-12 uppercase">{result.subject}</h3>
            <div className="flex justify-between w-full max-w-2xl mt-12 pt-12 border-t border-slate-300">
               <div className="text-center">
                  <p className="font-bold border-b border-slate-900 mb-2">{result.date}</p>
                  <p className="text-xs">DATE</p>
               </div>
               <div className="text-center">
                  <p className="font-bold border-b border-slate-900 mb-2 italic">Ahamed Rahim</p>
                  <p className="text-xs">SYSTEM DIRECTOR</p>
               </div>
            </div>
            <div className="mt-16 text-slate-400 text-sm italic">Ultra Pro Exam Portal Digital Credential - ID: {result.id}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

const DeveloperInfo: React.FC<{ onBack: () => void }> = ({ onBack }) => (
  <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-950 relative overflow-hidden">
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[150px] -z-10"></div>
    
    <button onClick={onBack} className="absolute top-10 left-10 flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
      <ArrowLeft /> Return Home
    </button>

    <div className="w-full max-w-4xl glass p-10 md:p-20 rounded-[4rem] border-white/10 flex flex-col md:flex-row items-center gap-16 animate-in slide-in-from-bottom-10 duration-700">
      <div className="w-64 h-64 rounded-[3rem] overflow-hidden border-2 border-white/20 shadow-2xl shadow-indigo-500/10 shrink-0">
        <img src="https://i.ibb.co/7DPv5gW/image.png" alt="Developer" className="w-full h-full object-cover" />
      </div>
      
      <div className="text-center md:text-left space-y-6">
        <div>
          <h2 className="text-sm font-bold text-indigo-500 uppercase tracking-widest mb-2">Lead Developer</h2>
          <h1 className="text-5xl font-extrabold text-white">Ahamed Rahim</h1>
          <p className="text-xl text-slate-400 mt-2">Full Stack Engineer</p>
        </div>
        
        <p className="text-slate-500 text-lg leading-relaxed">
          Passionate developer focusing on high-performance web architectures. Creator of the Ultra Pro Exam Portal, dedicated to streamlining academic assessment through modern technology.
        </p>

        <div className="flex flex-wrap gap-4 justify-center md:justify-start">
          <a href="https://ahamed-pages.dev/" target="_blank" className="bg-white/5 hover:bg-white/10 text-white px-6 py-3 rounded-2xl border border-white/10 transition-all flex items-center gap-2">
            Visit Portfolio ↗
          </a>
          <div className="px-6 py-3 bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 rounded-2xl font-bold">
            React Expert
          </div>
        </div>
      </div>
    </div>
  </div>
);

export default App;
