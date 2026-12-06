// Marco técnico ISO, definiciones SVG (flechas y patrón de piso) y cuadrícula perimetral CAD.
import {
  COLUMNAS_CUADRICULA_CAD,
  FILAS_CUADRICULA_CAD,
} from "../parametros/parametrosPlanosTanque";

export default function MarcoIsoPlanoSvg() {
  return (
    <>
      <defs>
        <marker
          id="flecha-ini"
          viewBox="0 0 10 10"
          refX="2"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto"
        >
          <path d="M 10 1 L 1 5 L 10 9 z" fill="#1d4ed8" />
        </marker>
        <marker
          id="flecha-fin"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto"
        >
          <path d="M 0 1 L 9 5 L 0 9 z" fill="#1d4ed8" />
        </marker>
        <pattern
          id="patron-piso"
          width="10"
          height="10"
          patternTransform="rotate(45 0 0)"
          patternUnits="userSpaceOnUse"
        >
          <line x1="0" y1="0" x2="0" y2="10" stroke="#94a3b8" strokeWidth="1.2" />
        </pattern>
      </defs>

      <rect x="0" y="0" width="1100" height="760" fill="#ffffff" />
      <rect x="14" y="14" width="1072" height="732" fill="none" stroke="#0f172a" strokeWidth="1.2" />
      <rect x="24" y="24" width="1052" height="712" fill="none" stroke="#0f172a" strokeWidth="2.2" />

      {COLUMNAS_CUADRICULA_CAD.map((num, idx) => {
        const posX = 24 + (idx + 0.5) * (1052 / 6);
        return (
          <g key={`col-${num}`}>
            <text x={posX} y="21" fontSize="9" textAnchor="middle" fill="#475569" fontWeight="bold">
              {num}
            </text>
            <text x={posX} y="745" fontSize="9" textAnchor="middle" fill="#475569" fontWeight="bold">
              {num}
            </text>
          </g>
        );
      })}
      {FILAS_CUADRICULA_CAD.map((letra, idx) => {
        const posY = 24 + (idx + 0.5) * (712 / 4);
        return (
          <g key={`fila-${letra}`}>
            <text x="19" y={posY + 3} fontSize="9" textAnchor="middle" fill="#475569" fontWeight="bold">
              {letra}
            </text>
            <text x="1081" y={posY + 3} fontSize="9" textAnchor="middle" fill="#475569" fontWeight="bold">
              {letra}
            </text>
          </g>
        );
      })}

      <line x1="565" y1="36" x2="565" y2="575" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="4,4" />
    </>
  );
}
