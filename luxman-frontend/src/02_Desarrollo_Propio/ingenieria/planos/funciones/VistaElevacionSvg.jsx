// Subcomponente SVG de la Vista Frontal (Elevación) y líneas de cota en milímetros.

export default function VistaElevacionSvg({ dims, tipo_fondo }) {
  const {
    diametro_mm,
    longitud_mm,
    altura_fondo_mm,
    tiene_patas,
    tiene_manway,
    tiene_boquillas,
    tiene_valvula,
    cxElev,
    anchoCilSvg,
    altoCilSvg,
    altoFondoSvg,
    yTopCil,
    yBotCil,
    xIzqCil,
    xDerCil,
    yBaseFondo,
    yPiso,
  } = dims;

  return (
    <>
      <text
        x={cxElev}
        y="56"
        fontSize="13"
        fontWeight="bold"
        textAnchor="middle"
        fill="#0f172a"
        letterSpacing="0.8"
      >
        VISTA FRONTAL (ELEVACIÓN)
      </text>
      <text x={cxElev} y="71" fontSize="10" textAnchor="middle" fill="#64748b">
        Proporción dinámica • Acotación en milímetros (mm)
      </text>

      <line
        x1={cxElev}
        y1={yTopCil - 30}
        x2={cxElev}
        y2={yPiso + 22}
        stroke="#dc2626"
        strokeWidth="1"
        strokeDasharray="14,4,3,4"
      />

      {tiene_boquillas && (
        <g stroke="#0f172a" strokeWidth="1.5" fill="#f8fafc">
          <rect x={cxElev - anchoCilSvg * 0.28 - 5} y={yTopCil - 14} width="10" height="14" />
          <line
            x1={cxElev - anchoCilSvg * 0.28 - 9}
            y1={yTopCil - 14}
            x2={cxElev - anchoCilSvg * 0.28 + 9}
            y2={yTopCil - 14}
            strokeWidth="2.2"
          />
          <rect x={cxElev + anchoCilSvg * 0.28 - 5} y={yTopCil - 14} width="10" height="14" />
          <line
            x1={cxElev + anchoCilSvg * 0.28 - 9}
            y1={yTopCil - 14}
            x2={cxElev + anchoCilSvg * 0.28 + 9}
            y2={yTopCil - 14}
            strokeWidth="2.2"
          />
        </g>
      )}

      {tiene_patas && (
        <g>
          <line
            x1={xIzqCil - 35}
            y1={yPiso}
            x2={xDerCil + 35}
            y2={yPiso}
            stroke="#475569"
            strokeWidth="1.6"
          />
          <rect
            x={xIzqCil - 35}
            y={yPiso}
            width={anchoCilSvg + 70}
            height="8"
            fill="url(#patron-piso)"
          />

          <rect
            x={xIzqCil + anchoCilSvg * 0.08}
            y={yBotCil - 6}
            width="11"
            height={yPiso - (yBotCil - 6)}
            fill="#e2e8f0"
            stroke="#0f172a"
            strokeWidth="1.6"
          />
          <rect
            x={xIzqCil + anchoCilSvg * 0.08 - 6}
            y={yPiso - 5}
            width="23"
            height="5"
            fill="#94a3b8"
            stroke="#0f172a"
            strokeWidth="1.4"
          />

          <rect
            x={xDerCil - anchoCilSvg * 0.08 - 11}
            y={yBotCil - 6}
            width="11"
            height={yPiso - (yBotCil - 6)}
            fill="#e2e8f0"
            stroke="#0f172a"
            strokeWidth="1.6"
          />
          <rect
            x={xDerCil - anchoCilSvg * 0.08 - 17}
            y={yPiso - 5}
            width="23"
            height="5"
            fill="#94a3b8"
            stroke="#0f172a"
            strokeWidth="1.4"
          />
        </g>
      )}

      <rect
        x={xIzqCil}
        y={yTopCil}
        width={anchoCilSvg}
        height={altoCilSvg}
        fill="#f8fafc"
        stroke="#0f172a"
        strokeWidth="2.2"
      />

      <line
        x1={xIzqCil - 4}
        y1={yTopCil}
        x2={xDerCil + 4}
        y2={yTopCil}
        stroke="#0f172a"
        strokeWidth="2.8"
      />

      <line
        x1={xIzqCil}
        y1={yTopCil + altoCilSvg * 0.5}
        x2={xDerCil}
        y2={yTopCil + altoCilSvg * 0.5}
        stroke="#94a3b8"
        strokeWidth="0.9"
        strokeDasharray="5,4"
      />

      {tiene_manway && (
        <g>
          <circle
            cx={cxElev + anchoCilSvg * 0.18}
            cy={yTopCil + altoCilSvg * 0.34}
            r={Math.min(22, Math.max(12, anchoCilSvg * 0.1))}
            fill="#ffffff"
            stroke="#0f172a"
            strokeWidth="1.6"
          />
          <circle
            cx={cxElev + anchoCilSvg * 0.18}
            cy={yTopCil + altoCilSvg * 0.34}
            r={Math.min(17, Math.max(9, anchoCilSvg * 0.075))}
            fill="none"
            stroke="#64748b"
            strokeWidth="1"
            strokeDasharray="2,2"
          />
        </g>
      )}

      {tipo_fondo === "Plano" && (
        <line
          x1={xIzqCil - 3}
          y1={yBotCil}
          x2={xDerCil + 3}
          y2={yBotCil}
          stroke="#0f172a"
          strokeWidth="2.8"
        />
      )}

      {tipo_fondo === "Cónico" && (
        <g>
          <polygon
            points={`${xIzqCil},${yBotCil} ${xDerCil},${yBotCil} ${cxElev},${yBaseFondo}`}
            fill="#f1f5f9"
            stroke="#0f172a"
            strokeWidth="2.2"
          />
          <line
            x1={xIzqCil}
            y1={yBotCil}
            x2={xDerCil}
            y2={yBotCil}
            stroke="#64748b"
            strokeWidth="1"
            strokeDasharray="4,3"
          />
        </g>
      )}

      {tipo_fondo === "Toriesférico" && (
        <g>
          <path
            d={`M ${xIzqCil} ${yBotCil}
                C ${xIzqCil} ${yBotCil + altoFondoSvg * 0.65},
                  ${cxElev - anchoCilSvg * 0.28} ${yBaseFondo},
                  ${cxElev} ${yBaseFondo}
                C ${cxElev + anchoCilSvg * 0.28} ${yBaseFondo},
                  ${xDerCil} ${yBotCil + altoFondoSvg * 0.65},
                  ${xDerCil} ${yBotCil} Z`}
            fill="#f1f5f9"
            stroke="#0f172a"
            strokeWidth="2.2"
          />
          <line
            x1={xIzqCil}
            y1={yBotCil}
            x2={xDerCil}
            y2={yBotCil}
            stroke="#64748b"
            strokeWidth="1"
            strokeDasharray="4,3"
          />
        </g>
      )}

      {tiene_valvula && (
        <g stroke="#0f172a" strokeWidth="1.4" fill="#ffffff">
          <rect x={cxElev - 4} y={yBaseFondo} width="8" height="12" />
          <polygon
            points={`${cxElev - 9},${yBaseFondo + 12} ${cxElev + 9},${yBaseFondo + 12} ${cxElev},${yBaseFondo + 18}`}
          />
          <polygon
            points={`${cxElev - 9},${yBaseFondo + 24} ${cxElev + 9},${yBaseFondo + 24} ${cxElev},${yBaseFondo + 18}`}
          />
        </g>
      )}

      <g>
        <line x1={xIzqCil} y1={yTopCil - 6} x2={xIzqCil} y2={yTopCil - 44} stroke="#1d4ed8" strokeWidth="1" />
        <line x1={xDerCil} y1={yTopCil - 6} x2={xDerCil} y2={yTopCil - 44} stroke="#1d4ed8" strokeWidth="1" />
        <line
          x1={xIzqCil + 3}
          y1={yTopCil - 36}
          x2={xDerCil - 3}
          y2={yTopCil - 36}
          stroke="#1d4ed8"
          strokeWidth="1.4"
          markerStart="url(#flecha-ini)"
          markerEnd="url(#flecha-fin)"
        />
        <rect x={cxElev - 64} y={yTopCil - 52} width="128" height="15" fill="#ffffff" />
        <text
          x={cxElev}
          y={yTopCil - 41}
          fontSize="11"
          fontWeight="bold"
          textAnchor="middle"
          fill="#1d4ed8"
        >
          Ø A = {diametro_mm.toLocaleString("es-MX")} mm
        </text>
      </g>

      <g>
        <line x1={xIzqCil - 8} y1={yTopCil} x2={xIzqCil - 54} y2={yTopCil} stroke="#1d4ed8" strokeWidth="1" />
        <line x1={xIzqCil - 8} y1={yBotCil} x2={xIzqCil - 54} y2={yBotCil} stroke="#1d4ed8" strokeWidth="1" />
        <line
          x1={xIzqCil - 44}
          y1={yTopCil + 3}
          x2={xIzqCil - 44}
          y2={yBotCil - 3}
          stroke="#1d4ed8"
          strokeWidth="1.4"
          markerStart="url(#flecha-ini)"
          markerEnd="url(#flecha-fin)"
        />
        <text
          x={xIzqCil - 52}
          y={(yTopCil + yBotCil) / 2}
          fontSize="11"
          fontWeight="bold"
          textAnchor="middle"
          fill="#1d4ed8"
          transform={`rotate(-90, ${xIzqCil - 52}, ${(yTopCil + yBotCil) / 2})`}
        >
          B = {longitud_mm.toLocaleString("es-MX")} mm
        </text>
      </g>

      {altura_fondo_mm > 0 && (
        <g>
          <line x1={xDerCil + 8} y1={yBotCil} x2={xDerCil + 46} y2={yBotCil} stroke="#475569" strokeWidth="0.9" />
          <line x1={cxElev + 8} y1={yBaseFondo} x2={xDerCil + 46} y2={yBaseFondo} stroke="#475569" strokeWidth="0.9" />
          <line x1={xDerCil + 38} y1={yBotCil} x2={xDerCil + 38} y2={yBaseFondo} stroke="#475569" strokeWidth="1.1" />
          <text
            x={xDerCil + 44}
            y={(yBotCil + yBaseFondo) / 2 + 4}
            fontSize="9.5"
            fill="#334155"
            fontWeight="bold"
          >
            h_f = {altura_fondo_mm} mm
          </text>
        </g>
      )}
    </>
  );
}
