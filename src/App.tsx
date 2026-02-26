import React, { useState, useEffect } from 'react';
import { 
  Timer, 
  Wind, 
  Brain, 
  Coffee, 
  BookOpen, 
  MessageSquare, 
  Volume2, 
  RefreshCw,
  Play,
  Pause,
  ExternalLink,
  Heart
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { getStudyAdvice } from './services/geminiService';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Components ---

const Card = ({ children, className, id }: { children: React.ReactNode, className?: string, id?: string }) => (
  <div id={id} className={cn("bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 overflow-hidden", className)}>
    {children}
  </div>
);

const Button = ({ 
  children, 
  onClick, 
  variant = 'primary', 
  className,
  id
}: { 
  children: React.ReactNode, 
  onClick?: () => void, 
  variant?: 'primary' | 'secondary' | 'ghost' | 'maroon',
  className?: string,
  id?: string
}) => {
  const variants = {
    primary: "bg-amber-400 text-maroon-900 hover:bg-amber-300",
    secondary: "bg-white/10 text-white hover:bg-white/20",
    ghost: "bg-transparent text-white/70 hover:text-white hover:bg-white/5",
    maroon: "bg-[#922724] text-white hover:bg-[#7a201d]"
  };
  
  return (
    <button 
      id={id}
      onClick={onClick}
      className={cn(
        "px-4 py-2 rounded-xl font-medium transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer",
        variants[variant],
        className
      )}
    >
      {children}
    </button>
  );
};

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState<'focus' | 'destress' | 'buddy'>('focus');
  const [timer, setTimer] = useState(25 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerMode, setTimerMode] = useState<'work' | 'break'>('work');
  
  const [isBreathing, setIsBreathing] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'In' | 'Hold' | 'Out' | 'Hold ' | null>(null);
  
  const [mood, setMood] = useState('');
  const [subject, setSubject] = useState('');
  const [advice, setAdvice] = useState<string | null>(null);
  const [isLoadingAdvice, setIsLoadingAdvice] = useState(false);

  // Timer Logic
  useEffect(() => {
    let interval: any;
    if (isTimerRunning && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else if (timer === 0) {
      setIsTimerRunning(false);
      if (timerMode === 'work') {
        setTimer(5 * 60);
        setTimerMode('break');
      } else {
        setTimer(25 * 60);
        setTimerMode('work');
      }
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timer, timerMode]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleTimer = () => setIsTimerRunning(!isTimerRunning);
  const resetTimer = () => {
    setIsTimerRunning(false);
    setTimer(timerMode === 'work' ? 25 * 60 : 5 * 60);
  };

  // Breathing Logic (Box Breathing: 4-4-4-4)
  useEffect(() => {
    if (!isBreathing) {
      setBreathPhase(null);
      return;
    }

    const phases: ('In' | 'Hold' | 'Out' | 'Hold ')[] = ['In', 'Hold', 'Out', 'Hold '];
    let currentPhaseIdx = 0;
    setBreathPhase(phases[0]);

    const interval = setInterval(() => {
      currentPhaseIdx = (currentPhaseIdx + 1) % phases.length;
      setBreathPhase(phases[currentPhaseIdx]);
    }, 4000);

    return () => clearInterval(interval);
  }, [isBreathing]);

  const handleGetAdvice = async () => {
    if (!mood || !subject) return;
    setIsLoadingAdvice(true);
    const result = await getStudyAdvice(mood, subject);
    setAdvice(result || null);
    setIsLoadingAdvice(false);
  };

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-white font-sans selection:bg-amber-400/30 pb-20 lg:pb-0">
      {/* Background Atmosphere */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#922724]/20 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-amber-500/10 blur-[120px] rounded-full" />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-white/10 backdrop-blur-md px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#922724] rounded-lg flex items-center justify-center shadow-lg shadow-maroon-900/20">
            <BookOpen className="text-amber-400 w-6 h-6" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight leading-none">Loyola Study Oasis</h1>
            <p className="text-xs text-white/50 font-medium uppercase tracking-widest mt-1">Cudahy Library • Study Room Companion</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2 text-xs font-mono text-white/40">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            SYSTEM ACTIVE
          </div>
          <Button variant="ghost" className="text-xs">
            <ExternalLink size={14} />
            Room Booking
          </Button>
        </div>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Navigation Sidebar (Desktop) / Top Bar (Mobile) */}
        <nav className="lg:col-span-3 flex lg:flex-col gap-2">
          <button 
            onClick={() => setActiveTab('focus')}
            className={cn(
              "flex-1 lg:flex-none flex items-center gap-3 p-4 rounded-2xl transition-all cursor-pointer",
              activeTab === 'focus' ? "bg-white/10 text-amber-400 border border-white/10" : "text-white/50 hover:text-white hover:bg-white/5"
            )}
          >
            <Timer size={20} />
            <span className="font-medium">Focus Timer</span>
          </button>
          <button 
            onClick={() => setActiveTab('destress')}
            className={cn(
              "flex-1 lg:flex-none flex items-center gap-3 p-4 rounded-2xl transition-all cursor-pointer",
              activeTab === 'destress' ? "bg-white/10 text-amber-400 border border-white/10" : "text-white/50 hover:text-white hover:bg-white/5"
            )}
          >
            <Wind size={20} />
            <span className="font-medium">De-stress Zone</span>
          </button>
          <button 
            onClick={() => setActiveTab('buddy')}
            className={cn(
              "flex-1 lg:flex-none flex items-center gap-3 p-4 rounded-2xl transition-all cursor-pointer",
              activeTab === 'buddy' ? "bg-white/10 text-amber-400 border border-white/10" : "text-white/50 hover:text-white hover:bg-white/5"
            )}
          >
            <Brain size={20} />
            <span className="font-medium">Study Buddy AI</span>
          </button>

          <div className="mt-auto hidden lg:block pt-6 border-t border-white/5">
            <div className="p-4 bg-[#922724]/10 rounded-2xl border border-[#922724]/20">
              <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-2">Library Tip</h3>
              <p className="text-sm text-white/70 leading-relaxed">
                Need a break? Cudahy's main reading room is just a few steps away for a change of scenery.
              </p>
            </div>
          </div>
        </nav>

        {/* Content Area */}
        <div className="lg:col-span-9">
          <AnimatePresence mode="wait">
            {activeTab === 'focus' && (
              <motion.div
                key="focus"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <Card className="flex flex-col items-center justify-center py-16 relative">
                  <div className="absolute top-6 left-6 flex items-center gap-2">
                    <div className={cn(
                      "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest",
                      timerMode === 'work' ? "bg-amber-400/10 text-amber-400" : "bg-emerald-400/10 text-emerald-400"
                    )}>
                      {timerMode === 'work' ? 'Focus Session' : 'Short Break'}
                    </div>
                  </div>
                  
                  <div className="text-[120px] md:text-[160px] font-light tracking-tighter tabular-nums leading-none">
                    {formatTime(timer)}
                  </div>
                  
                  <div className="flex items-center gap-4 mt-8">
                    <Button 
                      onClick={toggleTimer} 
                      className="w-40 h-14 text-lg rounded-2xl"
                      variant={isTimerRunning ? 'secondary' : 'primary'}
                    >
                      {isTimerRunning ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
                      {isTimerRunning ? 'Pause' : 'Start'}
                    </Button>
                    <Button onClick={resetTimer} variant="ghost" className="w-14 h-14 rounded-2xl">
                      <RefreshCw size={24} />
                    </Button>
                  </div>
                </Card>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center text-amber-400">
                      <Coffee size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold">Next Break</h4>
                      <p className="text-sm text-white/50">In {Math.floor(timer / 60)} minutes</p>
                    </div>
                  </Card>
                  <Card className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center text-amber-400">
                      <BookOpen size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold">Session Goal</h4>
                      <p className="text-sm text-white/50">Complete 2 study blocks</p>
                    </div>
                  </Card>
                </div>
              </motion.div>
            )}

            {activeTab === 'destress' && (
              <motion.div
                key="destress"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <Card className="flex flex-col items-center justify-center py-20 relative overflow-hidden">
                  {/* Animated Breathing Circle */}
                  <div className="relative flex items-center justify-center">
                    <motion.div 
                      animate={{ 
                        scale: isBreathing ? (breathPhase === 'In' ? 1.5 : breathPhase === 'Out' ? 1 : breathPhase === 'Hold' ? 1.5 : 1) : 1,
                        opacity: isBreathing ? 0.3 : 0.1
                      }}
                      transition={{ duration: 4, ease: "easeInOut" }}
                      className="absolute w-64 h-64 bg-amber-400 rounded-full blur-3xl"
                    />
                    <motion.div 
                      animate={{ 
                        scale: isBreathing ? (breathPhase === 'In' ? 1.2 : breathPhase === 'Out' ? 0.8 : breathPhase === 'Hold' ? 1.2 : 0.8) : 1,
                      }}
                      transition={{ duration: 4, ease: "easeInOut" }}
                      className="w-48 h-48 border-2 border-amber-400/30 rounded-full flex items-center justify-center"
                    >
                      <div className="text-center">
                        <h2 className="text-3xl font-light tracking-tight">
                          {isBreathing ? breathPhase : 'Ready?'}
                        </h2>
                        {isBreathing && <p className="text-[10px] uppercase tracking-widest text-white/40 mt-1">Box Breathing</p>}
                      </div>
                    </motion.div>
                  </div>

                  <div className="mt-12 flex flex-col items-center gap-4">
                    <Button 
                      onClick={() => setIsBreathing(!isBreathing)}
                      variant={isBreathing ? 'secondary' : 'primary'}
                      className="w-48 h-12 rounded-xl"
                    >
                      {isBreathing ? 'Stop Session' : 'Start Breathing'}
                    </Button>
                    <p className="text-sm text-white/50 text-center max-w-xs">
                      4s In • 4s Hold • 4s Out • 4s Hold
                    </p>
                  </div>
                </Card>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card className="p-4 flex flex-col items-center gap-3 text-center">
                    <Volume2 className="text-amber-400" />
                    <span className="text-sm font-medium">Rain Sounds</span>
                    <Button variant="ghost" className="w-full text-xs">Play</Button>
                  </Card>
                  <Card className="p-4 flex flex-col items-center gap-3 text-center">
                    <Volume2 className="text-amber-400" />
                    <span className="text-sm font-medium">Library Ambience</span>
                    <Button variant="ghost" className="w-full text-xs">Play</Button>
                  </Card>
                  <Card className="p-4 flex flex-col items-center gap-3 text-center">
                    <Volume2 className="text-amber-400" />
                    <span className="text-sm font-medium">Lo-fi Beats</span>
                    <Button variant="ghost" className="w-full text-xs">Play</Button>
                  </Card>
                </div>
              </motion.div>
            )}

            {activeTab === 'buddy' && (
              <motion.div
                key="buddy"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <Card className="space-y-6">
                  <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                    <div className="w-10 h-10 rounded-full bg-amber-400 flex items-center justify-center text-maroon-900">
                      <Brain size={20} />
                    </div>
                    <div>
                      <h3 className="font-bold">Study Buddy AI</h3>
                      <p className="text-xs text-white/50">Personalized exam support for Ramblers</p>
                    </div>
                  </div>

                  {!advice ? (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-wider text-white/40">How are you feeling?</label>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                          {['Overwhelmed', 'Anxious', 'Tired', 'Stuck'].map((m) => (
                            <button
                              key={m}
                              onClick={() => setMood(m)}
                              className={cn(
                                "px-3 py-2 rounded-xl text-sm border transition-all cursor-pointer",
                                mood === m ? "bg-amber-400 text-maroon-900 border-amber-400" : "bg-white/5 border-white/10 text-white/70 hover:bg-white/10"
                              )}
                            >
                              {m}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-wider text-white/40">What are you studying?</label>
                        <input 
                          type="text"
                          placeholder="e.g. Organic Chemistry, History 101..."
                          value={subject}
                          onChange={(e) => setSubject(e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-amber-400/50 transition-all text-white"
                        />
                      </div>

                      <Button 
                        onClick={handleGetAdvice} 
                        className="w-full h-12"
                        variant="primary"
                        id="get-advice-btn"
                      >
                        {isLoadingAdvice ? <RefreshCw className="animate-spin" size={18} /> : <MessageSquare size={18} />}
                        {isLoadingAdvice ? 'Thinking...' : 'Get Study Tips'}
                      </Button>
                    </div>
                  ) : (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="space-y-4"
                    >
                      <div className="prose prose-invert prose-sm max-w-none bg-white/5 p-6 rounded-2xl border border-white/10">
                        <Markdown>{advice}</Markdown>
                      </div>
                      <Button 
                        onClick={() => { setAdvice(null); setMood(''); setSubject(''); }}
                        variant="secondary"
                        className="w-full"
                      >
                        Ask Something Else
                      </Button>
                    </motion.div>
                  )}
                </Card>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="p-4 flex items-center gap-3">
                    <Heart className="text-rose-400" size={20} />
                    <div className="text-xs">
                      <span className="block font-bold">Wellness Center</span>
                      <span className="text-white/40">Open until 5:00 PM</span>
                    </div>
                  </Card>
                  <Card className="p-4 flex items-center gap-3">
                    <Coffee className="text-amber-400" size={20} />
                    <div className="text-xs">
                      <span className="block font-bold">Connections Cafe</span>
                      <span className="text-white/40">IC 1st Floor</span>
                    </div>
                  </Card>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Footer / Status Bar */}
      <footer className="fixed bottom-0 left-0 right-0 z-20 bg-[#1a1a1a]/80 backdrop-blur-xl border-t border-white/5 px-6 py-3 flex items-center justify-between text-[10px] font-mono text-white/30">
        <div className="flex items-center gap-4">
          <span>LUC.EDU/LIBRARY</span>
          <span>ROOM: CU-302</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <div className="w-1 h-1 bg-amber-400 rounded-full" />
            RAMBLER PRIDE
          </span>
          <span>© 2026 LOYOLA UNIVERSITY CHICAGO</span>
        </div>
      </footer>
    </div>
  );
}
