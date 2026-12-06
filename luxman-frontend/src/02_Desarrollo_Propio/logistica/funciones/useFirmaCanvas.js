/**
 * Hook personalizado para administrar el trazo de firma digital en <canvas>
 * mediante puntero (mouse o pantalla táctil), limpieza y exportación PNG.
 */
import { useState, useRef } from "react";
import { CONFIG_CANVAS_FIRMA } from "../parametros/parametrosActaLogistica";

export function useFirmaCanvas() {
  const lienzoRef = useRef(null);
  const [dibujando, setDibujando] = useState(false);
  const [hayFirma, setHayFirma] = useState(false);

  // Coordenadas escaladas del mouse o pantalla táctil sobre el canvas
  const obtenerPosicion = (evento) => {
    const lienzo = lienzoRef.current;
    const caja = lienzo.getBoundingClientRect();
    return {
      x: (evento.clientX - caja.left) * (lienzo.width / caja.width),
      y: (evento.clientY - caja.top) * (lienzo.height / caja.height),
    };
  };

  const empezarFirma = (evento) => {
    if (!lienzoRef.current) return;
    const contexto = lienzoRef.current.getContext("2d");
    const posicion = obtenerPosicion(evento);
    contexto.lineWidth = CONFIG_CANVAS_FIRMA.grosorTrazo;
    contexto.lineCap = CONFIG_CANVAS_FIRMA.estiloExtremo;
    contexto.strokeStyle = CONFIG_CANVAS_FIRMA.colorTrazo;
    contexto.beginPath();
    contexto.moveTo(posicion.x, posicion.y);
    setDibujando(true);
  };

  const dibujarFirma = (evento) => {
    if (!dibujando || !lienzoRef.current) return;
    const contexto = lienzoRef.current.getContext("2d");
    const posicion = obtenerPosicion(evento);
    contexto.lineTo(posicion.x, posicion.y);
    contexto.stroke();
    setHayFirma(true);
  };

  const terminarFirma = () => setDibujando(false);

  const limpiarFirma = () => {
    if (!lienzoRef.current) return;
    const lienzo = lienzoRef.current;
    lienzo.getContext("2d").clearRect(0, 0, lienzo.width, lienzo.height);
    setHayFirma(false);
  };

  return {
    lienzoRef,
    hayFirma,
    empezarFirma,
    dibujarFirma,
    terminarFirma,
    limpiarFirma,
  };
}
