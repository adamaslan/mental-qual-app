import { useState } from 'react';
import { scoreAssessment } from '../data/assessments';

const BAND_STYLE = {
  green:  { color: '#00e5ff', bg: '#00e5ff08', border: '#00e5ff33' },
  yellow: { color: '#e5d400', bg: '#e5d40008', border: '#e5d40033' },
  orange: { color: '#ff7b00', bg: '#ff7b0008', border: '#ff7b0033' },
  red:    { color: '#ff2d78', bg: '#ff2d7808', border: '#ff2d7833' },
};

export default function AssessmentQuiz({ assessment, onComplete, nextLabel }) {
  const [answers, setAnswers] = useState(Array(assessment.questions.length).fill(null));
  const [submitted, setSubmitted] = useState(false);

  const allAnswered = answers.every(a => a !== null);
  const result = submitted ? scoreAssessment(answers, assessment) : null;

  function setAnswer(i, val) {
    const next = [...answers];
    next[i] = val;
    setAnswers(next);
  }

  if (submitted && result) {
    const style = BAND_STYLE[result.band.color] || BAND_STYLE.green;
    return (
      <div className="max-w-2xl mx-auto">
        <div
          className="rounded-xl p-6 mb-6 border"
          style={{ backgroundColor: style.bg, borderColor: style.border }}
        >
          <div className="text-4xl font-bold mb-1" style={{ color: style.color }}>
            {result.total}
            <span className="text-lg font-normal text-white/30"> / {assessment.options.at(-1).value * assessment.questions.length}</span>
          </div>
          <div className="text-lg font-semibold text-white mb-3">{result.band.label}</div>
          <p className="text-sm text-white/60 leading-relaxed">{result.band.description}</p>
          <p className="mt-4 text-xs text-white/30">
            ⚠️ Screening tool only · not a clinical diagnosis · consult a professional if concerned
          </p>
        </div>
        <button
          onClick={() => onComplete(result)}
          className="w-full py-3 rounded-xl font-semibold text-black transition-all"
          style={{ backgroundColor: '#00e5ff', boxShadow: '0 0 20px #00e5ff44' }}
        >
          {nextLabel || 'Continue →'}
        </button>
      </div>
    );
  }

  const answered = answers.filter(a => a !== null).length;

  return (
    <div className="max-w-2xl mx-auto">
      <p className="text-white/40 mb-8 text-center text-sm">{assessment.instructions}</p>

      {/* Progress */}
      <div className="h-px bg-white/10 mb-8 relative overflow-hidden rounded-full">
        <div
          className="absolute inset-y-0 left-0 rounded-full transition-all"
          style={{ width: `${(answered / assessment.questions.length) * 100}%`, backgroundColor: '#00e5ff', boxShadow: '0 0 8px #00e5ff' }}
        />
      </div>

      <div className="space-y-5">
        {assessment.questions.map((q, i) => (
          <div
            key={i}
            className="rounded-xl p-5 border transition-all"
            style={{
              borderColor: answers[i] !== null ? '#00e5ff22' : '#ffffff0f',
              backgroundColor: answers[i] !== null ? '#00e5ff04' : '#ffffff03',
            }}
          >
            <p className="font-medium mb-4 text-white/80 leading-relaxed text-sm">{i + 1}. {q}</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {assessment.options.map(opt => {
                const active = answers[i] === opt.value;
                return (
                  <button
                    key={opt.value}
                    onClick={() => setAnswer(i, opt.value)}
                    className="text-xs py-2.5 px-2 rounded-lg border transition-all font-medium"
                    style={{
                      borderColor: active ? '#00e5ff' : '#ffffff18',
                      backgroundColor: active ? '#00e5ff15' : 'transparent',
                      color: active ? '#00e5ff' : '#ffffff50',
                      boxShadow: active ? '0 0 8px #00e5ff33' : 'none',
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <button
        disabled={!allAnswered}
        onClick={() => setSubmitted(true)}
        className="mt-8 w-full py-3 rounded-xl font-semibold text-sm transition-all"
        style={{
          backgroundColor: allAnswered ? '#00e5ff' : '#ffffff0a',
          color: allAnswered ? '#000' : '#ffffff30',
          boxShadow: allAnswered ? '0 0 20px #00e5ff44' : 'none',
          cursor: allAnswered ? 'pointer' : 'not-allowed',
        }}
      >
        {allAnswered ? 'See Results' : `${answered} / ${assessment.questions.length} answered`}
      </button>
    </div>
  );
}
