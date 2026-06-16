import { useState } from 'react';
import { SITUATIONAL_QUESTIONS, AGREEMENT_QUESTIONS, SYSTEMS } from '../data/philosophy';

function computeScores(sitAnswers, agreeAnswers) {
  const scores = {};
  SYSTEMS.forEach(s => { scores[s.id] = 0; });
  sitAnswers.forEach(systemId => {
    if (systemId && scores[systemId] !== undefined) scores[systemId] += 2;
  });
  AGREEMENT_QUESTIONS.forEach((q, i) => {
    const rating = agreeAnswers[i];
    if (rating !== null && rating !== undefined) scores[q.system] += (rating - 1) * 0.5;
  });
  return scores;
}

export default function PhilosophyQuiz({ onComplete }) {
  const [step, setStep] = useState(0);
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

  const sitAnswered = sitAnswers.filter(a => a !== null).length;
  const agreeAnswered = agreeAnswers.filter(a => a !== null).length;

  if (step === 0) {
    return (
      <div className="max-w-3xl mx-auto">
        <p className="text-white/40 text-center mb-6 text-sm">Pick the response that most honestly reflects your first instinct.</p>

        {/* Part progress */}
        <div className="flex gap-2 mb-8">
          <div className="flex-1 h-px rounded-full" style={{ backgroundColor: '#00e5ff', boxShadow: '0 0 6px #00e5ff' }} />
          <div className="flex-1 h-px rounded-full bg-white/10" />
        </div>

        <div className="space-y-8">
          {SITUATIONAL_QUESTIONS.map((q, qi) => (
            <div
              key={q.id}
              className="rounded-xl p-6 border transition-all"
              style={{
                borderColor: sitAnswers[qi] !== null ? '#00e5ff22' : '#ffffff0f',
                backgroundColor: sitAnswers[qi] !== null ? '#00e5ff04' : '#ffffff03',
              }}
            >
              <p className="font-semibold text-base mb-5 text-white/90 leading-relaxed">{qi + 1}. {q.question}</p>
              <div className="space-y-2">
                {q.answers.map((ans) => {
                  const sys = SYSTEMS.find(s => s.id === ans.system);
                  const active = sitAnswers[qi] === ans.system;
                  return (
                    <button
                      key={ans.system}
                      onClick={() => setSit(qi, ans.system)}
                      className="w-full text-left text-sm p-3.5 rounded-lg border transition-all leading-relaxed"
                      style={{
                        borderColor: active ? (sys?.color || '#00e5ff') : '#ffffff12',
                        backgroundColor: active ? (sys?.color || '#00e5ff') + '18' : 'transparent',
                        color: active ? '#fff' : '#ffffff55',
                        boxShadow: active ? `0 0 10px ${sys?.color || '#00e5ff'}33` : 'none',
                      }}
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
          className="mt-8 w-full py-3 rounded-xl font-semibold text-sm transition-all"
          style={{
            backgroundColor: sitDone ? '#00e5ff' : '#ffffff0a',
            color: sitDone ? '#000' : '#ffffff30',
            boxShadow: sitDone ? '0 0 20px #00e5ff44' : 'none',
            cursor: sitDone ? 'pointer' : 'not-allowed',
          }}
        >
          {sitDone ? 'Part 2: Agreement Statements →' : `${sitAnswered} / 10 answered`}
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <p className="text-white/40 text-center mb-6 text-sm">Rate how strongly you agree (1 = strongly disagree · 5 = strongly agree).</p>

      {/* Part progress */}
      <div className="flex gap-2 mb-8">
        <div className="flex-1 h-px rounded-full" style={{ backgroundColor: '#00e5ff55' }} />
        <div className="flex-1 h-px rounded-full" style={{ backgroundColor: '#00e5ff', boxShadow: '0 0 6px #00e5ff' }} />
      </div>

      <div className="space-y-5">
        {AGREEMENT_QUESTIONS.map((q, i) => (
          <div
            key={q.id}
            className="rounded-xl p-5 border transition-all"
            style={{
              borderColor: agreeAnswers[i] !== null ? '#ff2d7822' : '#ffffff0f',
              backgroundColor: agreeAnswers[i] !== null ? '#ff2d7806' : '#ffffff03',
            }}
          >
            <p className="font-medium mb-4 text-white/80 leading-relaxed text-sm">{i + 1}. {q.statement}</p>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map(v => {
                const active = agreeAnswers[i] === v;
                return (
                  <button
                    key={v}
                    onClick={() => setAgree(i, v)}
                    className="flex-1 py-3 rounded-lg border font-bold text-base transition-all"
                    style={{
                      borderColor: active ? '#ff2d78' : '#ffffff15',
                      backgroundColor: active ? '#ff2d7820' : 'transparent',
                      color: active ? '#ff2d78' : '#ffffff35',
                      boxShadow: active ? '0 0 8px #ff2d7844' : 'none',
                    }}
                  >
                    {v}
                  </button>
                );
              })}
            </div>
            <div className="flex justify-between text-xs text-white/20 mt-1.5 px-1">
              <span>Strongly disagree</span>
              <span>Strongly agree</span>
            </div>
          </div>
        ))}
      </div>

      <button
        disabled={!agreeDone}
        onClick={finish}
        className="mt-8 w-full py-3 rounded-xl font-semibold text-sm transition-all"
        style={{
          backgroundColor: agreeDone ? '#00e5ff' : '#ffffff0a',
          color: agreeDone ? '#000' : '#ffffff30',
          boxShadow: agreeDone ? '0 0 20px #00e5ff44' : 'none',
          cursor: agreeDone ? 'pointer' : 'not-allowed',
        }}
      >
        {agreeDone ? 'See My Philosophical Profile →' : `${agreeAnswered} / 10 rated`}
      </button>
    </div>
  );
}
