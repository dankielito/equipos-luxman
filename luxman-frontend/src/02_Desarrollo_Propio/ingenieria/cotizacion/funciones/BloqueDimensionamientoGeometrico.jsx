// Bloque 1 de la Calculadora: Dimensionamiento geométrico, resultados en vivo y presets rápidos.
import { motion } from "framer-motion";
import { Calculator, Layers } from "lucide-react";
import { ESTILO_TARJETA } from "../parametros/parametrosCotizacion";
import { TIPOS_FONDO, MEDIDAS_REFERENCIA } from "../../planos/parametros/parametrosPlanosTanque";
import { bloquearTeclasInvalidas, formatearMedida } from "./helpersCotizacion";

export default function BloqueDimensionamientoGeometrico({
  modo_calculo,
  cambiarModoCalculo,
  radio_m,
  setRadioM,
  longitud_m,
  setLongitudM,
  litros_deseados,
  setLitrosDeseados,
  tipo_fondo,
  setTipoFondo,
  mostrarFormulas,
  setMostrarFormulas,
  manejarNumeroPositivo,
  aplicarMedidaReferencia,
  setPestanaActiva,
  geometria,
}) {
  const {
    hayMedidasValidas,
    radioCalculado,
    diametro_m,
    volumen_cilindro_m3,
    volumen_fondo_m3,
    volumen_total_m3,
    litros_tanque,
    perimetro_m,
    area_lamina_m2,
  } = geometria;

  return (
    <>
      <div className="p-4 mb-3" style={ESTILO_TARJETA}>
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <h5 className="fw-bold text-dark mb-0">
            Bloque 1 — Dimensionamiento Geométrico
          </h5>

          <div className="btn-group btn-group-sm" role="group" aria-label="Modo de cálculo">
            <button
              type="button"
              onClick={() => cambiarModoCalculo("por_medidas")}
              className={`btn fw-semibold ${
                modo_calculo === "por_medidas" ? "btn-primary" : "btn-outline-primary"
              }`}
            >
              Por medidas (r y L)
            </button>
            <button
              type="button"
              onClick={() => cambiarModoCalculo("por_capacidad")}
              className={`btn fw-semibold ${
                modo_calculo === "por_capacidad" ? "btn-primary" : "btn-outline-primary"
              }`}
            >
              Por capacidad deseada (Lts y L)
            </button>
          </div>
        </div>

        <div className="row g-3 mb-4">
          {modo_calculo === "por_medidas" ? (
            <div className="col-md-4">
              <label htmlFor="input-radio-m" className="form-label fw-semibold small text-dark mb-1">
                Radio del tanque (m) <span className="text-danger">*</span>
              </label>
              <div className="input-group">
                <input
                  id="input-radio-m"
                  name="radio_m"
                  type="number"
                  min="0.01"
                  step="any"
                  className="form-control"
                  value={radio_m}
                  onKeyDown={bloquearTeclasInvalidas}
                  onChange={manejarNumeroPositivo(setRadioM)}
                  placeholder="Ej. 0.51"
                />
                <span className="input-group-text">m</span>
              </div>
            </div>
          ) : (
            <div className="col-md-4">
              <label htmlFor="input-litros-deseados" className="form-label fw-semibold small text-dark mb-1">
                Capacidad deseada del cilindro (L) <span className="text-danger">*</span>
              </label>
              <div className="input-group">
                <input
                  id="input-litros-deseados"
                  name="litros_deseados"
                  type="number"
                  min="1"
                  step="any"
                  className="form-control"
                  value={litros_deseados}
                  onKeyDown={bloquearTeclasInvalidas}
                  onChange={manejarNumeroPositivo(setLitrosDeseados)}
                  placeholder="Ej. 1000"
                />
                <span className="input-group-text">Litros</span>
              </div>
            </div>
          )}

          <div className="col-md-4">
            <label htmlFor="input-longitud-m" className="form-label fw-semibold small text-dark mb-1">
              Longitud / Altura comercial (m) <span className="text-danger">*</span>
            </label>
            <div className="input-group">
              <input
                id="input-longitud-m"
                name="longitud_m"
                type="number"
                min="0.01"
                step="any"
                className="form-control"
                value={longitud_m}
                onKeyDown={bloquearTeclasInvalidas}
                onChange={manejarNumeroPositivo(setLongitudM)}
                placeholder="Ej. 1.22"
              />
              <span className="input-group-text">m</span>
            </div>
          </div>

          <div className="col-md-4">
            <label htmlFor="select-tipo-fondo" className="form-label fw-semibold small text-dark mb-1">
              Tipo de fondo <span className="text-danger">*</span>
            </label>
            <select
              id="select-tipo-fondo"
              name="tipo_fondo"
              className="form-select"
              value={tipo_fondo}
              onChange={(e) => setTipoFondo(e.target.value)}
            >
              {TIPOS_FONDO.map((fondo) => (
                <option key={fondo} value={fondo}>
                  {fondo}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div
          className="p-3 p-md-4 rounded-4"
          style={{ background: "#f8fafc", border: "1px solid #cbd5e1" }}
        >
          <div className="d-flex justify-content-between align-items-center gap-2 mb-3">
            <div className="d-flex align-items-center flex-wrap gap-2">
              <Calculator size={17} strokeWidth={2} className="text-primary" />
              <span className="fw-bold text-dark small text-uppercase">
                Resultados Geométricos en Tiempo Real
              </span>
              {modo_calculo === "por_capacidad" && hayMedidasValidas && (
                <span className="badge text-bg-primary">
                  Radio despejado: r = {formatearMedida(radioCalculado, 4)} m
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMostrarFormulas((prev) => !prev)}
              aria-expanded={mostrarFormulas}
              title={mostrarFormulas ? "Ocultar fórmulas matemáticas" : "Mostrar fórmulas matemáticas"}
              className={`btn btn-sm d-inline-flex align-items-center justify-content-center fw-bold ${
                mostrarFormulas ? "btn-primary" : "btn-outline-secondary"
              }`}
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "50%",
                padding: 0,
                fontStyle: "italic",
                fontSize: "0.82rem",
              }}
            >
              fx
            </button>
          </div>

          {mostrarFormulas && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border rounded-3 p-3 mb-3 small"
            >
              <div className="fw-semibold text-primary mb-2">
                Fórmulas matemáticas activas (Fondo: {tipo_fondo}):
              </div>
              <div className="row g-2 text-secondary">
                {modo_calculo === "por_capacidad" && (
                  <div className="col-12 text-dark bg-light p-2 rounded border-start border-3 border-primary">
                    <strong>Despeje de radio:</strong> r = √(V / (π · L)), donde V = litros_deseados / 1,000
                  </div>
                )}
                <div className="col-sm-6 col-md-4">
                  <strong className="text-dark">Diámetro:</strong> D = 2 · r
                </div>
                <div className="col-sm-6 col-md-4">
                  <strong className="text-dark">Vol. cilindro:</strong> V_cil = π · r² · L
                </div>
                <div className="col-sm-12 col-md-4">
                  <strong className="text-dark">Vol. fondo ({tipo_fondo}):</strong>{" "}
                  {tipo_fondo === "Plano" && "V_fondo = 0"}
                  {tipo_fondo === "Cónico" && "V_fondo = (1/3) · π · r² · h_c  (h_c = 0.25·D)"}
                  {tipo_fondo === "Toriesférico" && "V_fondo = 0.0847 · D³  (ASME F&D)"}
                </div>
                <div className="col-sm-6 col-md-4">
                  <strong className="text-dark">Vol. total:</strong> V_total = V_cil + V_fondo
                </div>
                <div className="col-sm-6 col-md-4">
                  <strong className="text-dark">Desarrollo:</strong> P = π · D
                </div>
                <div className="col-sm-6 col-md-4">
                  <strong className="text-dark">Área cuerpo:</strong> A = P · L
                </div>
              </div>
            </motion.div>
          )}

          <div className="row g-2 g-md-3">
            <div className="col-6 col-md-3">
              <div className="bg-white rounded-3 p-2 px-3 border h-100">
                <span className="text-secondary d-block" style={{ fontSize: "0.75rem" }}>
                  Diámetro
                </span>
                <strong className="text-dark fs-6">{formatearMedida(diametro_m, 4)} m</strong>
              </div>
            </div>

            <div className="col-6 col-md-3">
              <div className="bg-white rounded-3 p-2 px-3 border h-100">
                <span className="text-secondary d-block" style={{ fontSize: "0.75rem" }}>
                  Volumen cilindro
                </span>
                <strong className="text-dark fs-6">{formatearMedida(volumen_cilindro_m3, 4)} m³</strong>
              </div>
            </div>

            <div className="col-6 col-md-3">
              <div className="bg-white rounded-3 p-2 px-3 border h-100">
                <span className="text-secondary d-block" style={{ fontSize: "0.75rem" }}>
                  Volumen fondo ({tipo_fondo})
                </span>
                <strong className="text-dark fs-6">{formatearMedida(volumen_fondo_m3, 4)} m³</strong>
              </div>
            </div>

            <div className="col-6 col-md-3">
              <div className="bg-white rounded-3 p-2 px-3 border h-100">
                <span className="text-secondary d-block" style={{ fontSize: "0.75rem" }}>
                  Volumen total
                </span>
                <strong className="text-dark fs-6">{formatearMedida(volumen_total_m3, 4)} m³</strong>
              </div>
            </div>

            <div className="col-12 col-md-4">
              <div
                className="rounded-3 p-2 px-3 border h-100"
                style={{ background: "#eff6ff", borderColor: "#bfdbfe" }}
              >
                <span className="text-primary d-block fw-semibold" style={{ fontSize: "0.75rem" }}>
                  Capacidad total (litros_tanque)
                </span>
                <strong className="text-primary fs-5">{formatearMedida(litros_tanque, 2)} L</strong>
              </div>
            </div>

            <div className="col-6 col-md-4">
              <div className="bg-white rounded-3 p-2 px-3 border h-100">
                <span className="text-secondary d-block" style={{ fontSize: "0.75rem" }}>
                  Desarrollo de lámina
                </span>
                <strong className="text-dark fs-6">{formatearMedida(perimetro_m, 4)} m</strong>
              </div>
            </div>

            <div className="col-6 col-md-4">
              <div className="bg-white rounded-3 p-2 px-3 border h-100">
                <span className="text-secondary d-block" style={{ fontSize: "0.75rem" }}>
                  Área del cuerpo
                </span>
                <strong className="text-dark fs-6">{formatearMedida(area_lamina_m2, 4)} m²</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="p-3 p-md-4 mb-4" style={ESTILO_TARJETA}>
        <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-2">
          <div className="d-flex align-items-center gap-2">
            <h6 className="fw-bold text-dark mb-0">Medidas rápidas de referencia</h6>
            <span className="text-secondary small d-none d-sm-inline">
              (basadas en alturas comerciales de hoja)
            </span>
          </div>
          {hayMedidasValidas && (
            <button
              type="button"
              onClick={() => setPestanaActiva("planos")}
              className="btn btn-outline-primary btn-sm d-inline-flex align-items-center gap-1"
            >
              <Layers size={14} />
              <span>Ver Plano Técnico CAD</span>
            </button>
          )}
        </div>

        <div className="row g-2 mt-1">
          {MEDIDAS_REFERENCIA.map((preset) => {
            const activo =
              modo_calculo === "por_medidas" &&
              radio_m === preset.radio_m &&
              longitud_m === preset.longitud_m;
            return (
              <div className="col-6 col-md-4 col-lg-2" key={preset.capacidad}>
                <button
                  type="button"
                  onClick={() => aplicarMedidaReferencia(preset)}
                  className={`btn w-100 text-start p-2 rounded-3 border ${
                    activo ? "btn-primary text-white border-primary" : "btn-light text-dark"
                  }`}
                >
                  <div className="fw-bold small">{preset.capacidad}</div>
                  <div
                    style={{ fontSize: "0.75rem" }}
                    className={activo ? "text-white-50" : "text-secondary"}
                  >
                    r={preset.radio_m}, L={preset.longitud_m}
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
