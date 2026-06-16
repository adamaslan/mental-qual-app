import { useState } from 'react';
import AssessmentQuiz from './components/AssessmentQuiz';
import PhilosophyQuiz from './components/PhilosophyQuiz';
import Results from './components/Results';
import IdeaGraph from './components/IdeaGraph';
import { PHQ9, GAD7 } from './data/assessments';

const STEPS = ['welcome', 'phq9', 'gad7', 'philosophy', 'results', 'graph'];

export default function App() {
  const [step, setStep] = useState('welcome');
  const [phq9Result, setPhq9Result] = useState(null);
  const [gad7Result, setGad7Result] = useState(null);
  const [philResult, setPhilResult] = useState(null);

  if (step === 'graph') {
    return (
      <div className="w-full h-screen">
        <IdeaGraph highlightSystem={philResult?.topSystem?.id} />
        <button
          className="absolute bottom-4 right-4 bg-gray-800 hover:bg-gray-700 text-white text-sm px-4 py-2 rounded-lg border border-gray-600 z-30"
          onClick={() => setStep('results')}
        >
          ← Back to Results
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      {/* Progress bar */}
      {step !== 'welcome' && step !== 'graph' && (
        <div className="h-1 bg-gray-800">
          <div
            className="h-1 bg-indigo-500 transition-all"
            style={{ width: `${(STEPS.indexOf(step) / (STEPS.length - 2)) * 100}%` }}
          />
        </div>
      )}

      <div className="max-w-4xl mx-auto px-4 py-10">
        {step === 'welcome' && <Welcome onStart={() => setStep('phq9')} />}

        {step === 'phq9' && (
          <>
            <StepHeader title="PHQ-9 Depression Screening" step="1 of 3" />
            <AssessmentQuiz
              assessment={PHQ9}
              onComplete={(r) => { setPhq9Result(r); setStep('gad7'); }}
            />
          </>
        )}

        {step === 'gad7' && (
          <>
            <StepHeader title="GAD-7 Anxiety Screening" step="2 of 3" />
            <AssessmentQuiz
              assessment={GAD7}
              onComplete={(r) => { setGad7Result(r); setStep('philosophy'); }}
            />
          </>
        )}

        {step === 'philosophy' && (
          <>
            <StepHeader title="Philosophical Classifier" step="3 of 3" subtitle="20 questions · Part 1 of 2 is situational scenarios" />
            <PhilosophyQuiz onComplete={(r) => { setPhilResult(r); setStep('results'); }} />
          </>
        )}

        {step === 'results' && phq9Result && gad7Result && philResult && (
          <>
            <StepHeader title="Your Results" />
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

function StepHeader({ title, step, subtitle }) {
  return (
    <div className="text-center mb-10">
      {step && <div className="text-xs text-indigo-400 uppercase tracking-widest mb-2 font-medium">{step}</div>}
      <h1 className="text-3xl font-bold text-white">{title}</h1>
      {subtitle && <p className="text-gray-500 mt-2 text-sm">{subtitle}</p>}
    </div>
  );
}

function Welcome({ onStart }) {
  return (
    <div className="text-center max-w-2xl mx-auto py-16">
      <div className="text-6xl mb-6">🧠</div>
      <h1 className="text-4xl font-bold text-white mb-4">Mental Qualities Explorer</h1>
      <p className="text-gray-400 text-lg mb-8 leading-relaxed">
        Three assessments in one. Screen for depression and anxiety using validated clinical tools,
        then discover which philosophical or psychological framework best matches how you think — across
        9 systems including Buddhist, Jungian, Kantian, Lacanian, Nietzschean, and more.
      </p>
      <p className="text-gray-500 text-sm mb-8">
        Finally, explore a living graph of 52 conceptual bridges connecting all 9 systems.
      </p>
      <div className="grid grid-cols-3 gap-4 mb-10 text-sm">
        <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
          <div className="text-2xl mb-2">📋</div>
          <div className="font-semibold text-white">PHQ-9 + GAD-7</div>
          <div className="text-gray-500">Clinical screening tools</div>
        </div>
        <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
          <div className="text-2xl mb-2">⚖️</div>
          <div className="font-semibold text-white">20-Q Classifier</div>
          <div className="text-gray-500">9 belief systems</div>
        </div>
        <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
          <div className="text-2xl mb-2">🕸️</div>
          <div className="font-semibold text-white">Idea Graph</div>
          <div className="text-gray-500">52 cross-system bridges</div>
        </div>
      </div>
      <p className="text-xs text-gray-600 mb-8">
        ⚠️ The PHQ-9 and GAD-7 are screening tools only and do not constitute clinical diagnosis.
        If you are in distress, please contact a healthcare provider or call 988 (US crisis line).
      </p>
      <button
        onClick={onStart}
        className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-4 px-12 rounded-xl text-lg transition"
      >
        Begin →
      </button>
    </div>
  );
}
