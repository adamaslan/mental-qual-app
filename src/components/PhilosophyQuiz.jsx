import { useState } from 'react';
import { SITUATIONAL_QUESTIONS, AGREEMENT_QUESTIONS, SYSTEMS } from '../data/philosophy';

function computeScores(sitAnswers, agreeAnswers) {
  const scores = {};
  SYSTEMS.forEach(s => { scores[s.id] = 0; });

  sitAnswers.forEach((systemId) => {
    if (systemId && scores[systemId] !== undefined) scores[systemId] += 2;
  });

  AGREEMENT_QUESTIONS.forEach((q, i) => {
    const rating = agreeAnswers[i];
    if (rating !== null && rating !== undefined) {
      scores[q.system] += (rating - 1) * 0.5;
    }
  });

  return scores;
}

export default function PhilosophyQuiz({ onComplete }) {
  const [step, setStep] = useState(0); // 0 = situational, 1 = agreement
  const [sitAnswers, setSitAnswers] = useState(Array(SITUATIONAL_QUESTIONS.length).fill(null));
  const [agreeAnswers, setAgreeAnswers] = useState(Array(AGREEMENT_QUESTIONS.length).fill(null));

  const sitDone = sitAnswers.every(a => a !== null);
  const agreeDone = agreeAnswers.every(a => a !== null);

  function setSit(i, systemId) {
    const next = [...sitAnswers];
    next[i] = systemId;
    setSitAnswers(next);
  }

  function setAgree(i, val) {
    const next = [...agreeAnswers];
    next[i] = val;
    setAgreeAnswers(next);
  }

  function finish() {
    const scores = computeScores(sitAnswers, agreeAnswers);
    const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);
    const top = sorted[0][0];
    const system = SYSTEMS.find(s => s.id === top);
    onComplete({ scores, sorted, topSystem: system });
  }

  if (step === 0) {
    return (
      <div className="max-w-3xl mx-auto">
        <p className="text-gray-400 text-center mb-8">For each scenario, pick the response that most honestly reflects your first instinct.</p>
        <div className="space-y-10">
          {SITUATIONAL_QUESTIONS.map((q, qi) => (
            <div key={q.id} className="bg-gray-900 rounded-xl p-6">
              <p className="font-semibold text-lg mb-5 text-gray-100 leading-relaxed">{qi + 1}. {q.question}</p>
              <div className="space-y-2">
                {q.answers.map((ans) => {
                  const sys = SYSTEMS.find(s => s.id === ans.system);
                  return (
                    <button
                      key={ans.system}
                      onClick={() => setSit(qi, ans.system)}
                      className={`w-full text-left text-sm p-4 rounded-lg border transition leading-relaxed
                        ${sitAnswers[qi] === ans.system
                          ? 'border-2 text-white'
                          : 'bg-gray-800 border-gray-700 text-gray-300 hover:border-gray-500 hover:bg-gray-750'
                        }`}
                      style={sitAnswers[qi] === ans.system ? { borderColor: sys?.color, backgroundColor: sys?.color + '22' } : {}}
                    >
                      {ans.text}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <button
          disabled={!sitDone}
          onClick={() => setStep(1)}
          className="mt-8 w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition"
        >
          {sitDone ? 'Continue to Part 2 →' : `Answer all scenarios (${sitAnswers.filter(a => a !== null).length}/10 done)`}
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <p className="text-gray-400 text-center mb-8">Rate how strongly you agree with each statement (1 = strongly disagree, 5 = strongly agree).</p>
      <div className="space-y-6">
        {AGREEMENT_QUESTIONS.map((q, i) => (
          <div key={q.id} className="bg-gray-900 rounded-xl p-5">
            <p className="font-medium mb-4 text-gray-200 leading-relaxed">{i + 1}. {q.statement}</p>
            <div className="flex gap-2 justify-between">
              {[1, 2, 3, 4, 5].map(v => (
                <button
                  key={v}
                  onClick={() => setAgree(i, v)}
                  className={`flex-1 py-3 rounded-lg border font-bold text-lg transition
                    ${agreeAnswers[i] === v
                      ? 'bg-indigo-600 border-indigo-500 text-white'
                      : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-indigo-400 hover:text-white'
                    }`}
                >
                  {v}
                </button>
              ))}
            </div>
            <div className="flex justify-between text-xs text-gray-500 mt-1 px-1">
              <span>Strongly disagree</span>
              <span>Strongly agree</span>
            </div>
          </div>
        ))}
      </div>
      <button
        disabled={!agreeDone}
        onClick={finish}
        className="mt-8 w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition"
      >
        {agreeDone ? 'See My Philosophical Profile →' : `Rate all statements (${agreeAnswers.filter(a => a !== null).length}/10 done)`}
      </button>
    </div>
  );
}
