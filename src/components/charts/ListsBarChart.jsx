import React, { useMemo } from "react";

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

export default function ListsBarChart({ data, title }) {
  const safeData = useMemo(() => (Array.isArray(data) ? data : []), [data]);

  const max = useMemo(() => {
    return safeData.reduce((m, d) => Math.max(m, d.value || 0), 0) || 1;
  }, [safeData]);

  const W = 520;
  const H = 220;
  const PAD_L = 28;
  const PAD_R = 14;
  const PAD_T = 16;
  const PAD_B = 50;

  const innerW = W - PAD_L - PAD_R;
  const innerH = H - PAD_T - PAD_B;

  const barW = safeData.length ? innerW / safeData.length : innerW;
  const gap = clamp(barW * 0.18, 4, 18);
  const realBarW = Math.max(6, barW - gap);

  return (
      <div className="chart-card">
        <div className="chart-title">{title}</div>
        <div className="bar-chart-wrap">
          <svg
              className="bar-chart"
              viewBox={`0 0 ${W} ${H}`}
              preserveAspectRatio="xMidYMid meet"
              role="img"
              aria-label={title}
          >
            <line
                className="axis"
                x1={PAD_L}
                y1={PAD_T + innerH}
                x2={PAD_L + innerW}
                y2={PAD_T + innerH}
            />

            {safeData.map((d, i) => {
              const v = d.value || 0;
              const h = (v / max) * innerH;
              const x = PAD_L + i * barW + gap / 2;
              const y = PAD_T + (innerH - h);

              return (
                  <g key={d.key ?? i}>
                    <title>
                      {d.label}: {v}
                    </title>

                    <rect
                        className="bar"
                        x={x}
                        y={y}
                        width={realBarW}
                        height={h}
                        rx={6}
                    />

                    <text
                        className="bar-value"
                        x={x + realBarW / 2}
                        y={y - 4}
                        textAnchor="middle"
                    >
                      {v}
                    </text>

                    <text
                        className="bar-label"
                        x={x + realBarW / 2}
                        y={PAD_T + innerH + 18}
                        textAnchor="middle"
                    >
                      {String(d.label).length > 12
                          ? String(d.label).slice(0, 12) + "…"
                          : d.label}
                    </text>
                  </g>
              );
            })}
          </svg>
        </div>
      </div>
  );
}
