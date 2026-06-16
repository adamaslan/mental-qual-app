import { useState } from 'react';
import AssessmentQuiz from './components/AssessmentQuiz';
import PhilosophyQuiz from './components/PhilosophyQuiz';
import Results from './components/Results';
import IdeaGraph from './components/IdeaGraph';
import { PHQ9, GAD7 } from './data/assessments';

export default function App() {
  const [step, setStep] = useState('welcome');
  // which quizzes the user opted into
  const [quizPlan, setQuizPlan] = useState({ phq9: false, gad7: false, philosophy: false });
  const [phq9Result, setPhq9Result] = useState(null);
  const [gad7Result, setGad7Result] = useState(null);
  const [philResult, setPhilResult] = useState(null);
  // graph overlay on welcome vs full-screen
  const [graphFullScreen, setGraphFullScreen] = useState(false);

  // Determine next step after a quiz finishes
  function nextAfter(finished) {
    if (finished === 'phq9') {
      if (quizPlan.gad7) return 'gad7';
      if (quizPlan.philosophy) return 'philosophy';
      return 'results';
    }
    if (finished === 'gad7') {
      if (quizPlan.philosophy) return 'philosophy';
      return 'results';
    }
    return 'results';
  }

  // Full-screen graph
  if (step === 'graph' || graphFullScreen) {
    return (
      <div className="w-full h-screen relative">
        <IdeaGraph highlightSystem={philResult?.topSystem?.id} />
        <button
          className="absolute bottom-5 right-5 text-xs px-4 py-2 rounded-lg border border-white/20 bg-black/70 text-white/70 hover:text-white hover:border-white/50 z-30 transition"
          onClick={() => { setGraphFullScreen(false); if (step === 'graph') setStep('results'); }}
        >
          ← Back
        </button>
      </div>
    );
  }

  // Welcome — graph lives behind UI
  if (step === 'welcome') {
    return (
      <div className="relative min-h-screen overflow-hidden">
        {/* Graph as background */}
        <div className="absolute inset-0 z-0 opacity-40 pointer-events-none">
          <IdeaGraph background />
        </div>
        {/* Dark gradient overlay so text is readable */}
        <div className="absolute inset-0 z-10 bg-gradient-to-b from-black/80 via-black/60 to-black/90 pointer-events-none" />
        {/* Content */}
        <div className="relative z-20 flex flex-col items-center justify-center min-h-screen px-4 py-16">
          <Welcome
            onStart={(plan) => { setQuizPlan(plan); setStep(plan.phq9 ? 'phq9' : plan.gad7 ? 'gad7' : 'philosophy'); }}
            onGraphFull={() => setGraphFullScreen(true)}
          />
        </div>
      </div>
    );
  }

  // Quiz steps — minimal chrome, white/neon theme
  return (
    <div className="min-h-screen bg-black text-gray-100">
      {/* Top bar */}
      <div className="border-b border-white/10 px-6 py-3 flex items-center justify-between">
        <button
          onClick={() => setStep('welcome')}
          className="text-sm text-white/40 hover:text-white/80 transition"
        >
          ← Home
        </button>
        <span className="text-xs text-white/30 uppercase tracking-widest">Mental Qualities Explorer</span>
        <button
          onClick={() => setGraphFullScreen(true)}
          className="text-xs border border-white/20 px-3 py-1.5 rounded-lg text-white/40 hover:text-[#00e5ff] hover:border-[#00e5ff44] transition"
        >
          Graph ↗
        </button>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-10">
        {step === 'phq9' && (
          <>
            <StepHeader title="PHQ-9 · Depression Screening" tag="Clinical Assessment" />
            <AssessmentQuiz
              assessment={PHQ9}
              nextLabel={quizPlan.gad7 ? 'Continue to Anxiety Assessment →' : quizPlan.philosophy ? 'Continue to Philosophy Quiz →' : 'See Results →'}
              onComplete={(r) => { setPhq9Result(r); setStep(nextAfter('phq9')); }}
            />
          </>
        )}

        {step === 'gad7' && (
          <>
            <StepHeader title="GAD-7 · Anxiety Screening" tag="Clinical Assessment" />
            <AssessmentQuiz
              assessment={GAD7}
              nextLabel={quizPlan.philosophy ? 'Continue to Philosophy Quiz →' : 'See Results →'}
              onComplete={(r) => { setGad7Result(r); setStep(nextAfter('gad7')); }}
            />
          </>
        )}

        {step === 'philosophy' && (
          <>
            <StepHeader title="Philosophical Classifier" tag="20 Questions · 9 Systems" />
            <PhilosophyQuiz onComplete={(r) => { setPhilResult(r); setStep('results'); }} />
          </>
        )}

        {step === 'results' && (
          <>
            <StepHeader title="Your Profile" tag="Results" />
            <Results
              phq9Result={phq9Result}
              gad7Result={gad7Result}
              philResult={philResult}
              onGraph={() => setStep('graph')}
            />
          </>
        )}
      </div>
    </div>
  );
}

function StepHeader({ title, tag }) {
  return (
    <div className="text-center mb-10">
      {tag && <div className="text-xs uppercase tracking-widest mb-2 font-medium" style={{ color: '#00e5ff' }}>{tag}</div>}
      <h1 className="text-3xl font-bold text-white">{title}</h1>
    </div>
  );
}

const QUIZ_OPTIONS = [
  {
    key: 'phq9',
    icon: '📉',
    title: 'PHQ-9',
    sub: 'Depression Screening',
    desc: '9 questions · validated clinical tool',
  },
  {
    key: 'gad7',
    icon: '⚡',
    title: 'GAD-7',
    sub: 'Anxiety Screening',
    desc: '7 questions · validated clinical tool',
  },
  {
    key: 'philosophy',
    icon: '⚖️',
    title: 'Philosophy Classifier',
    sub: '9 Belief Systems',
    desc: '20 questions · Buddhist, Jungian, Kantian, Lacanian, Nietzschean + more',
  },
];

function Welcome({ onStart, onGraphFull }) {
  const [selected, setSelected] = useState({ phq9: false, gad7: false, philosophy: false });

  function toggle(key) {
    setSelected(s => ({ ...s, [key]: !s[key] }));
  }

  const anySelected = Object.values(selected).some(Boolean);

  function handleStart() {
    if (!anySelected) return;
    onStart(selected);
  }

  return (
    <div className="text-center max-w-2xl mx-auto w-full">
      {/* Title */}
      <div className="mb-2 text-xs uppercase tracking-[0.3em] font-medium" style={{ color: '#00e5ff88' }}>
        Explore Your Mind
      </div>
      <h1 className="text-5xl font-bold text-white mb-3 leading-tight">
        Mental Qualities
        <br />
        <span style={{ color: '#00e5ff', textShadow: '0 0 20px #00e5ff66' }}>Explorer</span>
      </h1>
      <p className="text-white/40 text-sm mb-10 max-w-md mx-auto leading-relaxed">
        Clinical mental health screening · philosophical self-discovery · an interactive map of 52 connections across 9 belief systems
      </p>

      {/* Quiz picker */}
      <div className="mb-4 text-left">
        <p className="text-xs text-white/30 uppercase tracking-widest mb-3 text-center">Choose what you want to take</p>
        <div className="grid gap-3">
          {QUIZ_OPTIONS.map(opt => {
            const on = selected[opt.key];
            return (
              <button
                key={opt.key}
                onClick={() => toggle(opt.key)}
                className="w-full text-left p-4 rounded-xl border transition-all"
                style={{
                  borderColor: on ? '#00e5ff' : '#ffffff18',
                  backgroundColor: on ? '#00e5ff0a' : '#ffffff05',
                  boxShadow: on ? '0 0 16px #00e5ff22' : 'none',
                }}
              >
                <div className="flex items-center gap-4">
                  <div
                    className="w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-all"
                    style={{
                      borderColor: on ? '#00e5ff' : '#ffffff30',
                      backgroundColor: on ? '#00e5ff' : 'transparent',
                    }}
                  >
                    {on && <span className="text-black text-xs font-bold leading-none">✓</span>}
                  </div>
                  <span className="text-xl">{opt.icon}</span>
                  <div className="flex-1">
                    <div className="font-semibold text-white text-sm">{opt.title} <span className="text-white/40 font-normal">· {opt.sub}</span></div>
                    <div className="text-xs text-white/30 mt-0.5">{opt.desc}</div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex gap-3 mt-6">
        <button
          disabled={!anySelected}
          onClick={handleStart}
          className="flex-1 py-4 rounded-xl font-bold text-base transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          style={{
            backgroundColor: anySelected ? '#00e5ff' : '#333',
            color: anySelected ? '#000' : '#666',
            boxShadow: anySelected ? '0 0 24px #00e5ff55' : 'none',
          }}
        >
          {anySelected ? 'Begin →' : 'Select at least one quiz'}
        </button>
        <button
          onClick={onGraphFull}
          className="px-5 py-4 rounded-xl font-semibold text-sm border transition-all"
          style={{
            borderColor: '#ff2d7844',
            color: '#ff2d78',
            backgroundColor: '#ff2d780a',
          }}
        >
          Graph ↗
        </button>
      </div>

      <p className="text-xs text-white/20 mt-6">
        PHQ-9 and GAD-7 are screening tools only · not clinical diagnoses · call 988 if in crisis (US)
      </p>
    </div>
  );
}
