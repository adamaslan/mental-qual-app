import { SYSTEMS } from '../data/philosophy';

const BAND_COLOR = {
  green:  '#00e5ff',
  yellow: '#e5d400',
  orange: '#ff7b00',
  red:    '#ff2d78',
};

export default function Results({ phq9Result, gad7Result, philResult, onGraph }) {
  const maxScore = 20;

  return (
    <div className="max-w-3xl mx-auto space-y-6">

      {/* Clinical cards */}
      <div className="grid sm:grid-cols-2 gap-4">
        {phq9Result && (
          <ScoreCard
            label="Depression · PHQ-9"
            total={phq9Result.total}
            max={27}
            band={phq9Result.band}
          />
        )}
        {gad7Result && (
          <ScoreCard
            label="Anxiety · GAD-7"
            total={gad7Result.total}
            max={21}
            band={gad7Result.band}
          />
        )}
      </div>

      {(phq9Result || gad7Result) && (
        <p className="text-center text-xs text-white/20">⚠️ Screening tools only · not clinical diagnoses</p>
      )}

      {/* Philosophy profile */}
      {philResult && (
        <div
          className="rounded-xl p-6 border"
          style={{ borderColor: '#ffffff0f', backgroundColor: '#ffffff03' }}
        >
          <div className="text-xs uppercase tracking-widest text-white/30 mb-5">Philosophical Profile</div>
          <div className="space-y-3">
            {philResult.sorted.map(([id, score]) => {
              const sys = SYSTEMS.find(s => s.id === id);
              const pct = Math.min(100, (score / maxScore) * 100);
              const isTop = id === philResult.topSystem?.id;
              return (
                <div key={id}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium" style={{ color: isTop ? '#00e5ff' : '#ffffff60' }}>
                      {sys?.label}
                      {isTop && <span className="ml-2 text-[10px] tracking-wider" style={{ color: '#00e5ff88' }}>PRIMARY</span>}
                    </span>
                    <span style={{ color: isTop ? '#00e5ff88' : '#ffffff25' }}>{score.toFixed(1)}</span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: '#ffffff0a' }}>
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: isTop ? '#00e5ff' : '#ffffff20',
                        boxShadow: isTop ? '0 0 8px #00e5ff88' : 'none',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {philResult.topSystem && (
            <div
              className="mt-6 p-4 rounded-lg border"
              style={{ borderColor: '#00e5ff22', backgroundColor: '#00e5ff08' }}
            >
              <div className="text-xs font-semibold mb-1" style={{ color: '#00e5ff' }}>
                Primary framework · {philResult.topSystem.label}
              </div>
              <p className="text-xs text-white/45 leading-relaxed">{philResult.topSystem.description}</p>
            </div>
          )}
        </div>
      )}

      <button
        onClick={onGraph}
        className="w-full py-4 rounded-xl font-semibold text-base transition-all"
        style={{
          border: '1px solid #ff2d7844',
          backgroundColor: '#ff2d780a',
          color: '#ff2d78',
        }}
      >
        Explore the Idea Graph ↗
      </button>
    </div>
  );
}

function ScoreCard({ label, total, max, band }) {
  const c = BAND_COLOR[band.color] || '#00e5ff';
  return (
    <div
      className="rounded-xl p-5 border"
      style={{ borderColor: c + '33', backgroundColor: c + '06' }}
    >
      <div className="text-xs text-white/30 uppercase tracking-wide mb-3">{label}</div>
      <div className="text-3xl font-bold mb-1" style={{ color: c }}>
        {total}
        <span className="text-base font-normal text-white/20"> / {max}</span>
      </div>
      <div className="text-sm font-medium text-white/70 mb-2">{band.label}</div>
      <p className="text-xs text-white/40 leading-relaxed">{band.description}</p>
    </div>
  );
}
