import { SYSTEMS } from '../data/philosophy';

export default function Results({ phq9Result, gad7Result, philResult, onGraph }) {
  const maxScore = 20;

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <h2 className="text-2xl font-bold text-center text-white">Your Full Profile</h2>

      {/* Clinical results */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="bg-gray-900 rounded-xl p-5 border border-gray-700">
          <h3 className="font-semibold text-gray-400 text-sm uppercase tracking-wide mb-2">Depression (PHQ-9)</h3>
          <div className="text-2xl font-bold text-white mb-1">{phq9Result.total}/27</div>
          <div className={`text-sm font-medium ${severityColor(phq9Result.band.color)}`}>{phq9Result.band.label}</div>
          <p className="text-xs text-gray-500 mt-2">{phq9Result.band.description}</p>
        </div>
        <div className="bg-gray-900 rounded-xl p-5 border border-gray-700">
          <h3 className="font-semibold text-gray-400 text-sm uppercase tracking-wide mb-2">Anxiety (GAD-7)</h3>
          <div className="text-2xl font-bold text-white mb-1">{gad7Result.total}/21</div>
          <div className={`text-sm font-medium ${severityColor(gad7Result.band.color)}`}>{gad7Result.band.label}</div>
          <p className="text-xs text-gray-500 mt-2">{gad7Result.band.description}</p>
        </div>
      </div>

      <p className="text-center text-xs text-gray-600 -mt-4">⚠️ These scores are screening tools only, not clinical diagnoses.</p>

      {/* Philosophical profile */}
      <div className="bg-gray-900 rounded-xl p-6 border border-gray-700">
        <h3 className="font-semibold text-gray-400 text-sm uppercase tracking-wide mb-4">Philosophical Profile</h3>
        <div className="space-y-3">
          {philResult.sorted.map(([id, score]) => {
            const sys = SYSTEMS.find(s => s.id === id);
            const pct = Math.min(100, (score / maxScore) * 100);
            return (
              <div key={id}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium" style={{ color: sys?.color }}>{sys?.label}</span>
                  <span className="text-gray-400">{score.toFixed(1)}</span>
                </div>
                <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${pct}%`, backgroundColor: sys?.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 p-4 rounded-lg border" style={{ borderColor: philResult.topSystem?.color + '66', backgroundColor: philResult.topSystem?.color + '11' }}>
          <div className="text-sm font-medium mb-1" style={{ color: philResult.topSystem?.color }}>
            Your primary framework: {philResult.topSystem?.label}
          </div>
          <p className="text-sm text-gray-400">{philResult.topSystem?.description}</p>
        </div>
      </div>

      <button
        onClick={onGraph}
        className="w-full bg-purple-700 hover:bg-purple-600 text-white font-semibold py-4 rounded-xl transition text-lg"
      >
        Explore the Idea Graph →
      </button>
    </div>
  );
}

function severityColor(c) {
  if (c === 'green') return 'text-green-400';
  if (c === 'yellow') return 'text-yellow-400';
  if (c === 'orange') return 'text-orange-400';
  return 'text-red-400';
}
