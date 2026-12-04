import React from 'react';
import type { SkillRating } from '../types/pathpilot';

interface SkillRadarChartProps {
  skills: SkillRating[];
}

export const SkillRadarChart: React.FC<SkillRadarChartProps> = ({ skills }) => {
  if (skills.length < 3) {
    return (
      <div className="space-y-3">
        {skills.map((skill) => {
          const gap = Math.max(0, skill.targetLevel - skill.currentLevel);
          return (
            <div key={skill.skillName} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-800">{skill.skillName}</span>
                <span className="font-mono tabular-nums text-slate-500">
                  {skill.currentLevel}/5 · Target {skill.targetLevel}/5 (Gap {gap})
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-indigo-600 rounded-full transition-all duration-200"
                  style={{ width: `${(skill.currentLevel / 5) * 100}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  const size = 280;
  const center = size / 2;
  const maxRadius = 92;
  const levels = 5;
  const count = skills.length;

  const getPoint = (index: number, level: number) => {
    const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
    const r = (level / levels) * maxRadius;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle),
    };
  };

  const makePolygon = (values: number[]) =>
    values
      .map((val, idx) => {
        const pt = getPoint(idx, val);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      })
      .join(' ');

  const targetPoints = makePolygon(skills.map((s) => s.targetLevel));
  const currentPoints = makePolygon(skills.map((s) => s.currentLevel));

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="w-full max-w-[290px] h-auto"
        role="img"
        aria-label="Skill gap radar chart comparing current self-rating against career target"
      >
        {/* Concentric grid rings */}
        {[1, 2, 3, 4, 5].map((lvl) => (
          <polygon
            key={lvl}
            points={makePolygon(skills.map(() => lvl))}
            fill="none"
            stroke="#E2E8F0"
            strokeWidth={1}
          />
        ))}

        {/* Axis spokes */}
        {skills.map((_, idx) => {
          const outer = getPoint(idx, levels);
          return (
            <line
              key={idx}
              x1={center}
              y1={center}
              x2={outer.x}
              y2={outer.y}
              stroke="#E2E8F0"
              strokeWidth={1}
            />
          );
        })}

        {/* Target polygon */}
        <polygon
          points={targetPoints}
          fill="rgba(13, 148, 136, 0.12)"
          stroke="#0D9488"
          strokeWidth={1.75}
          strokeDasharray="4 3"
        />

        {/* Current level polygon */}
        <polygon
          points={currentPoints}
          fill="rgba(79, 70, 229, 0.18)"
          stroke="#4F46E5"
          strokeWidth={2}
        />

        {/* Current points */}
        {skills.map((s, idx) => {
          const pt = getPoint(idx, s.currentLevel);
          return (
            <circle
              key={s.skillName}
              cx={pt.x}
              cy={pt.y}
              r={3.5}
              fill="#4F46E5"
              stroke="#FFFFFF"
              strokeWidth={1.5}
            />
          );
        })}

        {/* Labels */}
        {skills.map((s, idx) => {
          const angle = (Math.PI * 2 * idx) / count - Math.PI / 2;
          const labelR = maxRadius + 24;
          const lx = center + labelR * Math.cos(angle);
          const ly = center + labelR * Math.sin(angle);
          const anchor =
            Math.abs(Math.cos(angle)) < 0.25
              ? 'middle'
              : Math.cos(angle) > 0
                ? 'start'
                : 'end';
          const shortName =
            s.skillName.length > 16 ? `${s.skillName.slice(0, 15)}…` : s.skillName;
          return (
            <text
              key={s.skillName}
              x={lx}
              y={ly}
              textAnchor={anchor}
              dominantBaseline="middle"
              className="fill-slate-600 text-[10px] font-medium"
            >
              {shortName}
            </text>
          );
        })}
      </svg>

      <div className="mt-2 flex items-center gap-5 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-indigo-600 inline-block" />
          Current level
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm border border-dashed border-teal-600 bg-teal-500/20 inline-block" />
          Career target
        </span>
      </div>
    </div>
  );
};
