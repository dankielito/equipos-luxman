// Subcomponente SVG de la Vista Superior (Planta) y Cajetín Técnico ISO Luxman.

export default function VistaPlantaYCajetinSvg({
  dims,
  clienteMostrar,
  fechaHoy,
  volumen_total_m3,
  litros_tanque,
  area_lamina_m2,
  medida_hoja,
  cantidad_hojas,
  tipo_fondo,
}) {
  const {
    diametro_mm,
    radio_mm,
    longitud_mm,
    perimetro_mm,
    altura_fondo_mm,
    tiene_manway,
    tiene_boquillas,
    cxPlanta,
    cyPlanta,
    rPlantaSvg,
    extEjePlanta,
  } = dims;

  return (
    <>
      <text
        x={cxPlanta}
        y="56"
        fontSize="13"
        fontWeight="bold"
        textAnchor="middle"
        fill="#0f172a"
        letterSpacing="0.8"
      >
        VISTA SUPERIOR (PLANTA)
      </text>
      <text x={cxPlanta} y="71" fontSize="10" textAnchor="middle" fill="#64748b">
        Orientación angular de ejes y conexiones superiores
      </text>

      <circle
        cx={cxPlanta}
        cy={cyPlanta}
        r={rPlantaSvg}
        fill="#f8fafc"
        stroke="#0f172a"
        strokeWidth="2.3"
      />
      <circle
        cx={cxPlanta}
        cy={cyPlanta}
        r={rPlantaSvg - 4}
        fill="none"
        stroke="#94a3b8"
        strokeWidth="0.9"
      />

      <line
        x1={cxPlanta - extEjePlanta}
        y1={cyPlanta}
        x2={cxPlanta + extEjePlanta}
        y2={cyPlanta}
        stroke="#dc2626"
        strokeWidth="1"
        strokeDasharray="12,4,3,4"
      />
      <line
        x1={cxPlanta}
        y1={cyPlanta - extEjePlanta}
        x2={cxPlanta}
        y2={cyPlanta + extEjePlanta}
        stroke="#dc2626"
        strokeWidth="1"
        strokeDasharray="12,4,3,4"
      />

      <text x={cxPlanta + extEjePlanta + 8} y={cyPlanta + 4} fontSize="11" fontWeight="bold" fill="#0f172a">
        0°
      </text>
      <text x={cxPlanta} y={cyPlanta - extEjePlanta - 8} fontSize="11" fontWeight="bold" textAnchor="middle" fill="#0f172a">
        90°
      </text>
      <text x={cxPlanta - extEjePlanta - 8} y={cyPlanta + 4} fontSize="11" fontWeight="bold" textAnchor="end" fill="#0f172a">
        180°
      </text>
      <text x={cxPlanta} y={cyPlanta + extEjePlanta + 16} fontSize="11" fontWeight="bold" textAnchor="middle" fill="#0f172a">
        270°
      </text>

      <g opacity={tiene_manway ? 1 : 0.45}>
        <circle
          cx={cxPlanta - rPlantaSvg * 0.38}
          cy={cyPlanta - rPlantaSvg * 0.36}
          r={rPlantaSvg * 0.24}
          fill="#ffffff"
          stroke="#0f172a"
          strokeWidth="1.8"
          strokeDasharray={tiene_manway ? "none" : "4,3"}
        />
        <circle
          cx={cxPlanta - rPlantaSvg * 0.38}
          cy={cyPlanta - rPlantaSvg * 0.36}
          r={rPlantaSvg * 0.19}
          fill="none"
          stroke="#64748b"
          strokeWidth="1"
        />
        <text
          x={cxPlanta - rPlantaSvg * 0.38}
          y={cyPlanta - rPlantaSvg * 0.36 + 3}
          fontSize="8.5"
          fontWeight="bold"
          textAnchor="middle"
          fill="#0f172a"
        >
          MW
        </text>
      </g>

      {[
        { etq: "N1", x: cxPlanta + rPlantaSvg * 0.62, y: cyPlanta },
        { etq: "N2", x: cxPlanta, y: cyPlanta - rPlantaSvg * 0.62 },
        { etq: "N3", x: cxPlanta + rPlantaSvg * 0.35, y: cyPlanta + rPlantaSvg * 0.52 },
      ].map((boq) => (
        <g key={boq.etq} opacity={tiene_boquillas ? 1 : 0.45}>
          <circle
            cx={boq.x}
            cy={boq.y}
            r="10"
            fill="#ffffff"
            stroke="#1d4ed8"
            strokeWidth="1.6"
            strokeDasharray={tiene_boquillas ? "none" : "3,2"}
          />
          <circle cx={boq.x} cy={boq.y} r="5" fill="none" stroke="#1d4ed8" strokeWidth="1" />
          <text x={boq.x + 13} y={boq.y + 3} fontSize="8.5" fontWeight="bold" fill="#1e293b">
            {boq.etq}
          </text>
        </g>
      ))}

      <g transform="translate(650, 485)">
        <rect x="0" y="0" width="330" height="44" rx="4" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
        <text x="12" y="17" fontSize="9" fontWeight="bold" fill="#0f172a">
          SIMBOLOGÍA PLANTA:
        </text>
        <text x="12" y="32" fontSize="8.5" fill="#475569">
          MW: Registro Hombre (Manway)  •  N1, N2, N3: Boquillas de Proceso / CIP
        </text>
      </g>

      <g transform="translate(24, 590)">
        <rect x="0" y="0" width="1052" height="146" fill="#f8fafc" stroke="#0f172a" strokeWidth="2" />

        <line x1="0" y1="42" x2="1052" y2="42" stroke="#0f172a" strokeWidth="1.4" />
        <line x1="0" y1="94" x2="1052" y2="94" stroke="#0f172a" strokeWidth="1.2" />
        <line x1="420" y1="0" x2="420" y2="146" stroke="#0f172a" strokeWidth="1.4" />
        <line x1="760" y1="42" x2="760" y2="146" stroke="#0f172a" strokeWidth="1.4" />

        <text x="16" y="20" fontSize="14" fontWeight="bold" fill="#1f5fa8" letterSpacing="0.6">
          EQUIPOS INOXIDABLES LUXMAN
        </text>
        <text x="16" y="34" fontSize="9" fill="#475569">
          DEPARTAMENTO DE INGENIERÍA Y DISEÑO MECÁNICO • ECATEPEC, EDO. MÉX.
        </text>

        <text x="436" y="16" fontSize="8.5" fontWeight="bold" fill="#64748b">
          CLIENTE / PROYECTO:
        </text>
        <text x="436" y="33" fontSize="12" fontWeight="bold" fill="#0f172a">
          {clienteMostrar.slice(0, 62)}
        </text>

        <text x="16" y="58" fontSize="8.5" fontWeight="bold" fill="#64748b">
          MEDIDAS NOMINALES DEL CUERPO (mm):
        </text>
        <text x="16" y="79" fontSize="12" fontWeight="bold" fill="#0f172a">
          Ø A = {diametro_mm.toLocaleString("es-MX")} mm  •  B = {longitud_mm.toLocaleString("es-MX")} mm  (r = {radio_mm.toLocaleString("es-MX")} mm)
        </text>

        <text x="436" y="58" fontSize="8.5" fontWeight="bold" fill="#64748b">
          VOLUMEN TOTAL NOMINAL:
        </text>
        <text x="436" y="79" fontSize="12" fontWeight="bold" fill="#1d4ed8">
          {Number(litros_tanque || 0).toLocaleString("es-MX", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}{" "}
          L  ({Number(volumen_total_m3 || 0).toFixed(4)} m³)
        </text>

        <text x="776" y="58" fontSize="8.5" fontWeight="bold" fill="#64748b">
          TIPO DE FONDO / CABEZAL:
        </text>
        <text x="776" y="79" fontSize="12" fontWeight="bold" fill="#0f172a">
          {tipo_fondo.toUpperCase()} {altura_fondo_mm > 0 ? `(h = ${altura_fondo_mm} mm)` : ""}
        </text>

        <text x="16" y="110" fontSize="8.5" fontWeight="bold" fill="#64748b">
          DESARROLLO DE LÁMINA DEL CUERPO (P × L):
        </text>
        <text x="16" y="131" fontSize="11.5" fontWeight="bold" fill="#0f172a">
          {perimetro_mm.toLocaleString("es-MX")} × {longitud_mm.toLocaleString("es-MX")} mm  ({Number(area_lamina_m2 || 0).toFixed(4)} m²)
        </text>

        <text x="436" y="110" fontSize="8.5" fontWeight="bold" fill="#64748b">
          CUANTIFICACIÓN DE HOJA COMERCIAL:
        </text>
        <text x="436" y="131" fontSize="11.5" fontWeight="bold" fill="#0f172a">
          {cantidad_hojas} {cantidad_hojas === 1 ? "hoja" : "hojas"} de {medida_hoja.replace("x", " × ")} m
        </text>

        <text x="776" y="110" fontSize="8.5" fontWeight="bold" fill="#64748b">
          APROBÓ / FECHA / UNIDADES:
        </text>
        <text x="776" y="131" fontSize="10.5" fontWeight="bold" fill="#0f172a">
          Ing. Raúl Romero • {fechaHoy} • [mm]
        </text>
      </g>
    </>
  );
}
