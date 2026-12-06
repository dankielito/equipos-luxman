/**
 * Hook personalizado y lógica de envío HTTP para el formulario de contacto.
 * Administra captura de campos, estados de carga/éxito/error y comunicación con el API.
 */
import { useState } from 'react';
import {
  URL_API,
  FORMULARIO_VACIO,
  TEXTOS_CONTACTO,
} from '../parametros/parametrosContacto';

export function useFormularioContacto() {
  const [datos, setDatos] = useState(FORMULARIO_VACIO);
  const [estado, setEstado] = useState('inicial'); // inicial | enviando | exito | error
  const [mensajeError, setMensajeError] = useState('');

  const manejarCambio = (evento) => {
    const { name, value } = evento.target;
    setDatos((anterior) => ({ ...anterior, [name]: value }));
  };

  const manejarEnvio = async (evento) => {
    evento.preventDefault();
    setEstado('enviando');
    setMensajeError('');

    try {
      const respuesta = await fetch(URL_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos),
      });

      if (!respuesta.ok) {
        const texto = await respuesta.text();
        throw new Error(texto || TEXTOS_CONTACTO.errorGenerico);
      }

      setEstado('exito');
      setDatos(FORMULARIO_VACIO);
    } catch (error) {
      setMensajeError(
        error instanceof TypeError ? TEXTOS_CONTACTO.errorConexion : error.message
      );
      setEstado('error');
    }
  };

  const reiniciarFormulario = () => {
    setEstado('inicial');
  };

  return {
    datos,
    estado,
    mensajeError,
    manejarCambio,
    manejarEnvio,
    reiniciarFormulario,
  };
}
