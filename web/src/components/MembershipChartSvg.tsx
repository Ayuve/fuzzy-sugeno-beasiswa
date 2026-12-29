"use client";

import React from "react";
import {
  hitungKeanggotaan,
  type KategoriFuzzy,
  type ParameterInput,
  RULE_BASE,
} from "@/lib/fuzzySugeno";

interface MfChartProps {
  param: ParameterInput;
  xMin: number;
  xMax: number;
  xLabel: string;
  markerX?: number | null;
  height?: number;
}

const CATS: KategoriFuzzy[] = ["Rendah", "Sedang", "Tinggi"];
const COLORS: Record<KategoriFuzzy, string> = {
  Rendah: "#e07a67",
  Sedang: "#e4b472",
  Tinggi: "#5ec2a6",
};

/** Grafik fungsi keanggotaan input (Rendah / Sedang / Tinggi) bergaya dark editorial. */
export function InputMembershipChart({
  param,
  xMin,
  xMax,
  xLabel,
  markerX = null,
  height = 230,
}: MfChartProps) {
  const W = 460;
  const H = height;
  const padL = 44;
  const padR = 16;
  const padT = 26;
  const padB = 38;
  const cw = W - padL - padR;
  const ch = H - padT - padB;

  const mapX = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * cw;
  const mapY = (y: number) => padT + (1 - y) * ch;

  const yTicks = [0, 0.25, 0.5, 0.75, 1];
  const xTicks = [0, 1, 2, 3, 4].map((i) => xMin + (i / 4) * (xMax - xMin));

  const polylines = CATS.map((cat) => {
    const pts: string[] = [];
    const n = 150;
    for (let i = 0; i <= n; i++) {
      const x = xMin + (i / n) * (xMax - xMin);
      const mu = hitungKeanggotaan(x, param)[cat];
      pts.push(`${mapX(x).toFixed(1)},${mapY(mu).toFixed(1)}`);
    }
    return { cat, pts: pts.join(" "), color: COLORS[cat] };
  });

  const clampedMarker =
    markerX !== null ? Math.max(xMin, Math.min(xMax, markerX)) : null;
  const markerMus = clampedMarker !== null ? hitungKeanggotaan(clampedMarker, param) : null;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={xLabel}>
      {yTicks.map((yv) => {
        const py = mapY(yv);
        return (
          <g key={yv}>
            <line
              x1={padL}
              y1={py}
              x2={W - padR}
              y2={py}
              stroke="rgba(255,255,255,0.08)"
              strokeDasharray="3 3"
            />
            {(yv === 0 || yv === 0.5 || yv === 1) && (
              <text
                x={padL - 8}
                y={py + 3.5}
                textAnchor="end"
                fontSize="10"
                fill="#8e9bb0"
                className="font-mono"
              >
                {yv.toFixed(1)}
              </text>
            )}
          </g>
        );
      })}

      {xTicks.map((xv, i) => {
        const px = mapX(xv);
        return (
          <g key={i}>
            <line
              x1={px}
              y1={padT}
              x2={px}
              y2={H - padB}
              stroke="rgba(255,255,255,0.05)"
            />
            <text
              x={px}
              y={H - padB + 15}
              textAnchor="middle"
              fontSize="10"
              fill="#8e9bb0"
              className="font-mono"
            >
              {xv.toFixed(1)}
            </text>
          </g>
        );
      })}

      <line
        x1={padL}
        y1={H - padB}
        x2={W - padR}
        y2={H - padB}
        stroke="rgba(255,255,255,0.22)"
      />
      <line
        x1={padL}
        y1={padT}
        x2={padL}
        y2={H - padB}
        stroke="rgba(255,255,255,0.22)"
      />

      {polylines.map((p) => (
        <polyline
          key={p.cat}
          fill="none"
          stroke={p.color}
          strokeWidth={2.5}
          points={p.pts}
        />
      ))}

      {clampedMarker !== null && markerMus && (
        <g>
          <line
            x1={mapX(clampedMarker)}
            y1={padT}
            x2={mapX(clampedMarker)}
            y2={H - padB}
            stroke="#f4f1ea"
            strokeWidth={1.6}
            strokeDasharray="4 3"
          />
          {CATS.map((cat) =>
            markerMus[cat] > 0 ? (
              <circle
                key={cat}
                cx={mapX(clampedMarker)}
                cy={mapY(markerMus[cat])}
                r={4.2}
                fill={COLORS[cat]}
                stroke="#0f1726"
                strokeWidth={1.5}
              />
            ) : null
          )}
        </g>
      )}

      {CATS.map((cat, idx) => {
        const lx = W - padR - 182 + idx * 60;
        return (
          <g key={cat}>
            <line
              x1={lx}
              y1={padT - 12}
              x2={lx + 12}
              y2={padT - 12}
              stroke={COLORS[cat]}
              strokeWidth={2.5}
            />
            <text x={lx + 16} y={padT - 8.5} fontSize="10" fill="#d5dce7" fontWeight={600}>
              {cat}
            </text>
          </g>
        );
      })}

      <text
        x={padL + cw / 2}
        y={H - 7}
        textAnchor="middle"
        fontSize="10.5"
        fill="#9aa7bc"
      >
        {xLabel}
      </text>
    </svg>
  );
}

/** Grafik output singleton Sugeno Orde-0 (z = 10..95). */
export function SingletonOutputChart({ height = 230 }: { height?: number }) {
  const W = 460;
  const H = height;
  const padL = 40;
  const padR = 16;
  const padT = 28;
  const padB = 38;
  const cw = W - padL - padR;
  const ch = H - padT - padB;

  const mapX = (x: number) => padL + (x / 105) * cw;
  const mapY = (y: number) => padT + (1 - y) * ch;

  const nilaiZ = Array.from(new Set(RULE_BASE.map((r) => r[3]))).sort((a, b) => a - b);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full"
      role="img"
      aria-label="Fungsi Keanggotaan Output Singleton Sugeno"
    >
      {[0, 0.5, 1].map((yv) => (
        <g key={yv}>
          <line
            x1={padL}
            y1={mapY(yv)}
            x2={W - padR}
            y2={mapY(yv)}
            stroke="rgba(255,255,255,0.08)"
            strokeDasharray="3 3"
          />
          <text
            x={padL - 8}
            y={mapY(yv) + 3.5}
            textAnchor="end"
            fontSize="10"
            fill="#8e9bb0"
            className="font-mono"
          >
            {yv.toFixed(1)}
          </text>
        </g>
      ))}

      <line
        x1={padL}
        y1={H - padB}
        x2={W - padR}
        y2={H - padB}
        stroke="rgba(255,255,255,0.22)"
      />
      <line
        x1={padL}
        y1={padT}
        x2={padL}
        y2={H - padB}
        stroke="rgba(255,255,255,0.22)"
      />

      {nilaiZ.map((z) => {
        const px = mapX(z);
        return (
          <g key={z}>
            <line
              x1={px}
              y1={mapY(0)}
              x2={px}
              y2={mapY(1)}
              stroke="#e4b472"
              strokeWidth={3}
            />
            <circle cx={px} cy={mapY(1)} r={4.2} fill="#e4b472" />
            <text
              x={px}
              y={mapY(1) - 9}
              textAnchor="middle"
              fontSize="10"
              fontWeight={700}
              fill="#f4f1ea"
              className="font-mono"
            >
              {z}
            </text>
          </g>
        );
      })}

      {[0, 25, 50, 75, 100].map((xv) => (
        <text
          key={xv}
          x={mapX(xv)}
          y={H - padB + 15}
          textAnchor="middle"
          fontSize="10"
          fill="#8e9bb0"
          className="font-mono"
        >
          {xv}
        </text>
      ))}

      <text
        x={padL + cw / 2}
        y={H - 7}
        textAnchor="middle"
        fontSize="10.5"
        fill="#9aa7bc"
      >
        Skor Kelayakan (z)
      </text>
    </svg>
  );
}
