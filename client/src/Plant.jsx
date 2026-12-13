const THRESHOLDS = [0, 1, 5, 15, 30];

function stageFor(total) {
  let stage = 0;
  for (let i = 0; i < THRESHOLDS.length; i += 1) {
    if (total >= THRESHOLDS[i]) {
      stage = i;
    }
  }
  return stage;
}

export default function Plant({ total }) {
  const stage = stageFor(total);
  const trunkHeight = 12 + stage * 22;
  const trunkTop = 155 - trunkHeight;
  const canopy = stage * 11;

  return (
    <svg viewBox="0 0 140 170" width="180" height="220">
      <ellipse cx="70" cy="155" rx="38" ry="9" fill="#d8c9b0" />

      {stage === 0 && <circle cx="70" cy="150" r="4" fill="#7a5c3e" />}

      {stage > 0 && (
        <>
          <rect x="66" y={trunkTop} width="8" height={trunkHeight} rx="4" fill="#7a5c3e" />
          <circle cx={70 - canopy / 2} cy={trunkTop + 8} r={canopy} fill="#6f9350" />
          <circle cx={70 + canopy / 2} cy={trunkTop + 4} r={canopy} fill="#88ad66" />
          <circle cx="70" cy={trunkTop - canopy / 3} r={canopy * 0.85} fill="#9cc07a" />
        </>
      )}

      {stage === 4 && (
        <>
          <circle cx="56" cy={trunkTop + 6} r="4" fill="#4a3b6b" />
          <circle cx="86" cy={trunkTop - 4} r="4" fill="#4a3b6b" />
          <circle cx="70" cy={trunkTop - 20} r="4" fill="#4a3b6b" />
        </>
      )}
    </svg>
  );
}