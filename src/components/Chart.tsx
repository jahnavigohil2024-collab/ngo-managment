import React, { useState } from 'react';

// --- Donut Chart ---
interface DonutChartData {
  name: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  data: DonutChartData[];
}

export function DonutChart({ data }: DonutChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const radius = 35;
  const circumference = 2 * Math.PI * radius; // ~219.91
  
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap', justifyContent: 'center' }}>
      <div style={{ position: 'relative', width: '180px', height: '180px' }}>
        <svg viewBox="0 0 100 100" width="100%" height="100%">
          <circle cx="50" cy="50" r={radius} fill="transparent" stroke="#f1efe9" strokeWidth="10" />
          {data.map((item, idx) => {
            if (item.value === 0 || total === 0) return null;
            const percentage = item.value / total;
            const strokeLength = percentage * circumference;
            const previousPercentage = data.slice(0, idx).reduce((sum, d) => sum + (d.value / total), 0);
            const strokeOffset = circumference - (previousPercentage * circumference);

            const isHovered = hoveredIndex === idx;

            return (
              <circle
                key={idx}
                cx="50"
                cy="50"
                r={radius}
                fill="transparent"
                stroke={item.color}
                strokeWidth={isHovered ? 12 : 10}
                strokeDasharray={`${strokeLength} ${circumference}`}
                strokeDashoffset={strokeOffset}
                transform="rotate(-90 50 50)"
                style={{
                  transition: 'all 0.3s ease',
                  cursor: 'pointer',
                }}
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
              />
            );
          })}
        </svg>
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: '24px', fontWeight: 800, fontFamily: 'var(--font-heading)', color: 'var(--dark)' }}>
            {total}
          </div>
          <div style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--dark-lighter)', fontWeight: 600 }}>
            Students
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', minWidth: '160px' }}>
        {data.map((item, idx) => {
          const percent = total > 0 ? Math.round((item.value / total) * 100) : 0;
          const isHovered = hoveredIndex === idx;
          return (
            <div
              key={idx}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '6px 10px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: isHovered ? 'var(--light-bg)' : 'transparent',
                transition: 'background-color 0.2s',
                cursor: 'pointer'
              }}
              onMouseEnter={() => setHoveredIndex(idx)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <div style={{ width: '12px', height: '12px', borderRadius: '4px', backgroundColor: item.color }} />
              <div style={{ flex: 1, fontSize: '13px', fontWeight: 500, color: 'var(--dark-light)' }}>
                {item.name}
              </div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--dark)' }}>
                {item.value} ({percent}%)
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// --- Area/Line Chart ---
interface TrendChartData {
  label: string;
  value: number;
}

interface TrendChartProps {
  data: TrendChartData[];
  height?: number;
}

export function AreaChart({ data, height = 220 }: TrendChartProps) {
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null);

  if (data.length === 0) return null;

  // Chart boundaries
  const paddingX = 40;
  const paddingY = 30;
  const chartWidth = 500;
  const chartHeight = height;

  const minVal = 0;
  const maxVal = 100; // Attendance percentage max is 100

  // Calculate coordinates
  const points = data.map((d, index) => {
    const x = paddingX + (index * (chartWidth - paddingX * 2)) / (data.length - 1 || 1);
    // Y points downwards in SVG, so invert
    const y = chartHeight - paddingY - ((d.value - minVal) * (chartHeight - paddingY * 2)) / (maxVal - minVal);
    return { x, y, label: d.label, value: d.value };
  });

  // Create path points
  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = points.length > 0
    ? `${linePath} L ${points[points.length - 1].x} ${chartHeight - paddingY} L ${points[0].x} ${chartHeight - paddingY} Z`
    : '';

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} width="100%" height="100%" style={{ overflow: 'visible' }}>
        <defs>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.25" />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.00" />
          </linearGradient>
        </defs>

        {/* Grid Lines */}
        {[0, 25, 50, 75, 100].map((val) => {
          const y = chartHeight - paddingY - ((val - minVal) * (chartHeight - paddingY * 2)) / (maxVal - minVal);
          return (
            <g key={val}>
              <line
                x1={paddingX}
                y1={y}
                x2={chartWidth - paddingX}
                y2={y}
                stroke="#f1efe9"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
              <text
                x={paddingX - 10}
                y={y + 4}
                textAnchor="end"
                fontSize="10"
                fontWeight="600"
                fill="var(--dark-lighter)"
              >
                {val}%
              </text>
            </g>
          );
        })}

        {/* Area fill */}
        <path d={areaPath} fill="url(#areaGrad)" />

        {/* Line stroke */}
        <path d={linePath} fill="none" stroke="var(--primary)" strokeWidth="3" strokeLinecap="round" />

        {/* X Axis labels & hover trigger zones */}
        {points.map((p, idx) => (
          <g key={idx}>
            <text
              x={p.x}
              y={chartHeight - 8}
              textAnchor="middle"
              fontSize="10"
              fontWeight="600"
              fill="var(--dark-lighter)"
            >
              {p.label}
            </text>

            {/* Anchor circle */}
            <circle
              cx={p.x}
              cy={p.y}
              r={hoveredPoint === idx ? 6 : 4}
              fill={hoveredPoint === idx ? 'var(--primary)' : '#ffffff'}
              stroke="var(--primary)"
              strokeWidth="2"
              style={{ transition: 'all 0.15s ease' }}
            />

            {/* Invisible hover area */}
            <rect
              x={p.x - 20}
              y={paddingY}
              width="40"
              height={chartHeight - paddingY * 2}
              fill="transparent"
              style={{ cursor: 'pointer' }}
              onMouseEnter={() => setHoveredPoint(idx)}
              onMouseLeave={() => setHoveredPoint(null)}
            />
          </g>
        ))}
      </svg>

      {/* Tooltip Overlay */}
      {hoveredPoint !== null && (
        <div
          style={{
            position: 'absolute',
            top: points[hoveredPoint].y - 45 + 'px',
            left: points[hoveredPoint].x - 45 + 'px',
            backgroundColor: 'var(--dark)',
            color: '#fff',
            padding: '6px 10px',
            borderRadius: 'var(--radius-sm)',
            fontSize: '11px',
            fontFamily: 'var(--font-heading)',
            fontWeight: 600,
            boxShadow: 'var(--shadow-md)',
            pointerEvents: 'none',
            zIndex: 10,
            whiteSpace: 'nowrap'
          }}
        >
          {points[hoveredPoint].value}% Present
        </div>
      )}
    </div>
  );
}

// --- Bar Chart ---
interface BarChartData {
  label: string;
  value: number;
}

interface BarChartProps {
  data: BarChartData[];
  height?: number;
}

export function BarChart({ data, height = 220 }: BarChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (data.length === 0) return null;

  const paddingX = 40;
  const paddingY = 30;
  const chartWidth = 500;
  const chartHeight = height;

  const maxVal = Math.max(...data.map(d => d.value), 5); // Fallback max to prevent division by 0

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} width="100%" height="100%" style={{ overflow: 'visible' }}>
        {/* Grid lines */}
        {[0, Math.ceil(maxVal / 2), maxVal].map((val, idx) => {
          const y = chartHeight - paddingY - (val * (chartHeight - paddingY * 2)) / maxVal;
          return (
            <g key={idx}>
              <line
                x1={paddingX}
                y1={y}
                x2={chartWidth - paddingX}
                y2={y}
                stroke="#f1efe9"
                strokeWidth="1"
              />
              <text
                x={paddingX - 10}
                y={y + 4}
                textAnchor="end"
                fontSize="10"
                fontWeight="600"
                fill="var(--dark-lighter)"
              >
                {val}
              </text>
            </g>
          );
        })}

        {/* Bars */}
        {data.map((d, idx) => {
          const barWidth = Math.min(30, (chartWidth - paddingX * 2) / (data.length * 1.8));
          const gap = ((chartWidth - paddingX * 2) - (barWidth * data.length)) / (data.length - 1 || 1);
          
          const x = paddingX + idx * (barWidth + gap);
          const barHeight = (d.value * (chartHeight - paddingY * 2)) / maxVal;
          const y = chartHeight - paddingY - barHeight;

          const isHovered = hoveredIdx === idx;

          return (
            <g key={idx}>
              {/* Bar background */}
              <rect
                x={x}
                y={chartHeight - paddingY - (chartHeight - paddingY * 2)}
                width={barWidth}
                height={chartHeight - paddingY * 2}
                fill="transparent"
                style={{ cursor: 'pointer' }}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              />

              {/* Actual Bar */}
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx="4"
                fill={isHovered ? 'var(--primary)' : 'var(--secondary)'}
                style={{
                  transition: 'all 0.2s ease',
                  cursor: 'pointer'
                }}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              />

              {/* X Axis Label */}
              <text
                x={x + barWidth / 2}
                y={chartHeight - 8}
                textAnchor="middle"
                fontSize="10"
                fontWeight="600"
                fill="var(--dark-lighter)"
              >
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Tooltip Overlay */}
      {hoveredIdx !== null && (
        <div
          style={{
            position: 'absolute',
            top: (chartHeight - paddingY - (data[hoveredIdx].value * (chartHeight - paddingY * 2)) / maxVal) - 40 + 'px',
            left: (paddingX + hoveredIdx * (Math.min(30, (chartWidth - paddingX * 2) / (data.length * 1.8)) + ((chartWidth - paddingX * 2) - (Math.min(30, (chartWidth - paddingX * 2) / (data.length * 1.8)) * data.length)) / (data.length - 1 || 1))) - 20 + 'px',
            backgroundColor: 'var(--dark)',
            color: '#fff',
            padding: '4px 8px',
            borderRadius: 'var(--radius-sm)',
            fontSize: '11px',
            fontFamily: 'var(--font-heading)',
            fontWeight: 600,
            boxShadow: 'var(--shadow-md)',
            pointerEvents: 'none',
            zIndex: 10,
            whiteSpace: 'nowrap'
          }}
        >
          Count: {data[hoveredIdx].value}
        </div>
      )}
    </div>
  );
}
