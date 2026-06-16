import { useState } from 'react';
import { scoreAssessment } from '../data/assessments';

const COLOR_MAP = {
  green: 'text-green-400 border-green-500 bg-green-950',
  yellow: 'text-yellow-400 border-yellow-500 bg-yellow-950',
  orange: 'text-orange-400 border-orange-500 bg-orange-950',
  red: 'text-red-400 border-red-500 bg-red-950',
};

export default function AssessmentQuiz({ assessment, onComplete }) {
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
    const colorClass = COLOR_MAP[result.band.color] || COLOR_MAP.green;
    return (
      <div className="max-w-2xl mx-auto">
        <div className={`border rounded-xl p-6 mb-6 ${colorClass}`}>
          <div className="text-3xl font-bold mb-1">{result.total} / {assessment.options.at(-1).value * assessment.questions.length}</div>
          <div className="text-xl font-semibold mb-3">{result.band.label}</div>
          <p className="text-sm opacity-90">{result.band.description}</p>
          <p className="mt-4 text-xs opacity-70">
            ⚠️ This is a screening tool, not a clinical diagnosis. Please consult a healthcare professional if you have concerns.
          </p>
        </div>
        <button
          onClick={() => onComplete(result)}
          className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 rounded-xl transition"
        >
          Continue to Anxiety Assessment →
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <p className="text-gray-400 mb-8 text-center">{assessment.instructions}</p>
      <div className="space-y-6">
        {assessment.questions.map((q, i) => (
          <div key={i} className="bg-gray-900 rounded-xl p-5">
            <p className="font-medium mb-4 text-gray-200 leading-relaxed">{i + 1}. {q}</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {assessment.options.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setAnswer(i, opt.value)}
                  className={`text-sm py-2 px-3 rounded-lg border transition font-medium
                    ${answers[i] === opt.value
                      ? 'bg-indigo-600 border-indigo-500 text-white'
                      : 'bg-gray-800 border-gray-700 text-gray-300 hover:border-indigo-500 hover:text-white'
                    }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <button
        disabled={!allAnswered}
        onClick={() => setSubmitted(true)}
        className="mt-8 w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition"
      >
        {allAnswered ? 'See Results' : `Answer all questions (${answers.filter(a => a !== null).length}/${assessment.questions.length} done)`}
      </button>
    </div>
  );
}
