import React, { useMemo } from "react";



function polarToCartesian(cx, cy, r, angleDeg) {
  const angleRad = (angleDeg - 90) * (Math.PI / 180);
  return {
    x: cx + r * Math.cos(angleRad),
    y: cy + r * Math.sin(angleRad),
  };
}

function describeArc(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
  return [
    `M ${cx} ${cy}`,
    `L ${start.x} ${start.y}`,
    `A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`,
    "Z",
  ].join(" ");
}

export default function PieStatusChart({ done, undone, labels }) {
  const total = Math.max(0, (done ?? 0) + (undone ?? 0));

  const slices = useMemo(() => {
    if (total === 0) {
      return [];
    }
    const doneAngle = (done / total) * 360;
    return [
      { key: "done", value: done, start: 0, end: doneAngle, className: "slice slice-done" },
      { key: "undone", value: undone, start: doneAngle, end: 360, className: "slice slice-undone" },
    ];
  }, [done, undone, total]);

  return (
    <div className="chart-card">
      <div className="chart-title">{labels?.title}</div>
      <div className="pie-layout">
        <svg className="pie" viewBox="0 0 100 100" role="img" aria-label={labels?.title}>
          {total === 0 ? (
            <circle className="pie-empty" cx="50" cy="50" r="40" />
          ) : (
            slices.map((s) => (
              <path
                key={s.key}
                className={s.className}
                d={describeArc(50, 50, 40, s.start, s.end)}
              />
            ))
          )}


          <circle className="pie-hole" cx="50" cy="50" r="22" />
          <text x="50" y="52" textAnchor="middle" className="pie-center-text">
            {total}
          </text>
        </svg>

        <div className="legend">
          <div className="legend-row">
            <span className="legend-dot dot-done" />
            <span>
              {labels?.done}: <strong>{done}</strong>
            </span>
          </div>
          <div className="legend-row">
            <span className="legend-dot dot-undone" />
            <span>
              {labels?.undone}: <strong>{undone}</strong>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
