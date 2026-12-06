# Arquitectura Técnica y Trazabilidad de Flujo — Equipos Inoxidables Luxman

Documento maestro de ingeniería, arquitectura modular y mantenimiento del ecosistema **Full-Stack ERP + Portal Corporativo** de **Equipos Inoxidables Luxman**. Describe la organización real del repositorio tras su refactorización integral, la separación de capas de infraestructura frente al dominio propio, el ciclo completo de datos y la guía rápida de localización de parámetros.

---

## 1. Visión General de la Arquitectura (Capas y Separación de Responsabilidades)

El sistema está diseñado bajo un modelo de **separación explícita entre Infraestructura Integrada y Desarrollo Propio** tanto en el cliente web (`luxman-frontend/`) como en el servidor API (`LuxmanBackend/`), acompañado de una carpeta única de recursos estáticos compartidos en la raíz (`assets/`).

### 1.1 Separación Estructural: `01_Infraestructura_Integrada/` vs. `02_Desarrollo_Propio/`

| Capa | Ubicación en Repositorio | Responsabilidad Técnica | Tecnologías / Paquetes Adaptados |
| :--- | :--- | :--- | :--- |
| **Infraestructura Integrada (Frontend)** | `luxman-frontend/src/01_Infraestructura_Integrada/` | Enrutamiento raíz (`routing/App.jsx`), cliente base HTTP y gestión de tokens (`api/api.js`), pantallas de autenticación (`auth/`) y hojas globales responsivas (`styles/`). | React 19, Vite 8, Fetch API, Session/Local Storage, CSS Media Queries. |
| **Desarrollo Propio (Frontend)** | `luxman-frontend/src/02_Desarrollo_Propio/` | Módulos funcionales propios del negocio de Luxman: `landing/`, `directivo/`, `ingenieria/`, `logistica/` y `admin/`. | Componentes React, Framer Motion, Lucide Icons, SVG CAD 1:1, HTML5 `<canvas>`. |
| **Infraestructura Integrada (Backend)** | `LuxmanBackend/01_Infraestructura_Integrada/` | Capa adaptadora de librerías externas, generación documental PDF, correo transaccional, persistencia NoSQL/disco, semillas históricas, auditoría y monitoreo. | **QuestPDF** (maquetación PDF), **PdfPig** + **iText 9** (campos AcroForm editables), **MongoDB.Driver** (MongoDB 7), **Npgsql** (PostgreSQL 15), **SslStream / SmtpClient** (SMTP 465/587). |
| **Desarrollo Propio (Backend)** | `LuxmanBackend/02_Desarrollo_Propio/` | Reglas de negocio industriales, controladores REST (`Controllers/`), servicios transaccionales (`Services/`), modelos/DTOs (`Models/`) y parámetros comerciales (`Parametros/`). | ASP.NET Core Web API (.NET 8), C# 12 `partial class`, SQL parametrizado sobre PostgreSQL 15. |
| **Recursos Unificados** | `assets/` (raíz del proyecto) | Fuente única de verdad para logotipos (`assets/img/logo/`), fotografías semilla del catálogo (`assets/img/equipos/1.jpg`…`20.jpg`), íconos (`favicon.svg`, `icons.svg`) y membretes oficiales PDF (`assets/membretes/`). | Montado por Vite (`publicDir: '../assets'`) y copiado al build de .NET (`LuxmanBackend.csproj`). |

---

### 1.2 Patrón Estandarizado de Modularización

Para eliminar archivos monolíticos y garantizar mantenibilidad inmediata por cualquier integrante del equipo, todo el código propio sigue dos convenciones simétricas:

#### A. Patrón en Frontend (`luxman-frontend/src/02_Desarrollo_Propio/`)
Cada módulo o submódulo se organiza en un **componente orquestador corto (~80 a 180 líneas)** en la raíz de su carpeta acompañado únicamente de las subcarpetas necesarias:
1. **`Orquestador.jsx`**: coordina el estado principal y ensambla las secciones visuales manteniendo intacto su `export default`.
2. **`parametros/`**: concentra catálogos estáticos, opciones de selectores, límites de validación, estados iniciales, endpoints y textos base comentados en español.
3. **`funciones/`**: aloja custom hooks (`use*.js`), subcomponentes de interfaz (modales, tablas, pasos, visores SVG/Canvas) y utilidades puras (cálculo geométrico, exportador DXF, descargas).
4. **`css/`** *(solo cuando el módulo posee hoja de estilos propia)*: encapsula el archivo `.css` específico del módulo (`PanelSistemaAdmin.css`, `ChatMemebretes.css`, `LandingPage.css`), evitando carpetas vacías.

```text
luxman-frontend/src/02_Desarrollo_Propio/
├── admin/                        → PanelSistemaAdmin.jsx + css/ + parametros/ + funciones/
├── directivo/
│   ├── dashboard/                → DashboardEjecutivo.jsx + parametros/ + funciones/
│   ├── panel_raul/               → PanelRaul.jsx + parametros/ + funciones/
│   └── ventas_proyectos/         → VentasProyectos.jsx + parametros/ + funciones/
├── ingenieria/
│   ├── chat_membretes/           → ChatMemebretes.jsx + css/ + parametros/ + funciones/
│   ├── cotizacion/               → FormularioCotizacion.jsx + parametros/ + funciones/
│   └── planos/                   → Planos.jsx + parametros/ + funciones/
├── landing/
│   ├── pagina_principal/         → LandingPage.jsx + css/ + parametros/ + funciones/
│   └── contacto/                 → FormularioContacto.jsx + parametros/ + funciones/
└── logistica/                    → ActaEntregaLogistica.jsx + parametros/ + funciones/
```

#### B. Patrón en Backend (`LuxmanBackend/`)
Los controladores, servicios de dominio y adaptadores de infraestructura extensos utilizan **`partial class` nativa de C#** combinada con clases estáticas de parámetros:
1. **Archivo Principal (`<Clase>.cs`)**: declara atributos de ruta (`[ApiController]`, `[Route]`), campos `readonly`, constructor de inyección de dependencias y operaciones base (~85 a 170 líneas).
2. **Archivos por Responsabilidad (`<Clase>.<Bloque>.cs`)**: separan limpiamente cada dominio funcional (ej. `.Esquema.cs`, `.ConsultasYMapeo.cs`, `.Facturacion.cs`, `.Papelera.cs`, `.CorreoSmtp.cs`) manteniendo un único `namespace` (`LuxmanErp.Controllers` o `LuxmanErp.Services`) sin sobre-ingeniería de interfaces artificiales.
3. **Carpetas `Parametros/` centralizadas**:
   - `LuxmanBackend/02_Desarrollo_Propio/Parametros/` (`namespace LuxmanErp.Parametros`): reglas comerciales, tasas de IVA, etapas de fabricación, límites de campos, expresiones `Regex` de folios y consultas SQL base.
   - `LuxmanBackend/01_Infraestructura_Integrada/Parametros/` (`namespace LuxmanErp.Infraestructura.Parametros`): paleta hexadecimal de PDFs, datos fiscales del emisor, configuración SMTP, colecciones MongoDB, semillas y umbrales de salud.

---

## 2. Diagrama de Flujo Completo de la Arquitectura

```mermaid
flowchart TD
    Usuario(["Usuario / Cliente / Director / Admin TI"])

    subgraph FE["Frontend React 19 + Vite + Nginx"]
        Router["01_Infraestructura_Integrada (App.jsx, api.js, auth)"]
        Orq["02_Desarrollo_Propio (Componente Orquestador .jsx)"]
        ParamFE["parametros/ (Catálogos, reglas y estados iniciales)"]
        FuncFE["funciones/ (Hooks, Subvistas, CAD SVG/DXF y Canvas)"]

        Router --> Orq
        ParamFE -.-> Orq
        ParamFE -.-> FuncFE
        Orq <--> FuncFE
    end

    subgraph BE_PROPIO["Backend .NET 8 — 02_Desarrollo_Propio"]
        Ctrl["Controllers/ (partial class — Rutas REST y Tokens)"]
        ParamBE["Parametros/ (IVA, etapas, límites, Regex y SQL base)"]
        Svc["Services/ (partial class — Reglas ERP y Folios)"]

        Ctrl --> Svc
        ParamBE -.-> Ctrl
        ParamBE -.-> Svc
    end

    subgraph BE_INFRA["Backend .NET 8 — 01_Infraestructura_Integrada"]
        ParamInf["Parametros/ (Paleta PDF, SMTP, BSON y Semillas)"]
        Pdf["MotoresPdf/ (QuestPDF + PdfPig + iText 9)"]
        Pers["PersistenciaYCorreo/ (SMTP, MongoDB, Catálogo y Seeder)"]
        Parse["Parsers/TextoCotizacion/ (Intérprete y Corrector)"]
        Seg["SeguridadYAuditoria/ (Auth, Bitácora, Config y Salud)"]

        ParamInf -.-> Pdf
        ParamInf -.-> Pers
        ParamInf -.-> Parse
        ParamInf -.-> Seg
    end

    subgraph DATOS["Motores Externos y Almacenamiento Persistente"]
        PG[("PostgreSQL 15 (Tablas relacionales del ERP)")]
        MG[("MongoDB 7 (Colección MemebretesPDF)")]
        SMTP[["Servidor SMTP (SSL 465 / STARTTLS 587)"]]
        VOL[("Volumen Disco + assets/ (Catálogo y Membretes PNG)")]
    end

    Usuario -->|"Interacción Web"| Router
    FuncFE -->|"JSON / Multipart / Blob PDF"| Ctrl
    Svc --> Pdf
    Svc --> Pers
    Ctrl --> Pers
    Ctrl --> Parse
    Ctrl --> Seg
    Svc -->|"Npgsql SQL"| PG
    Pers -->|"MongoDB.Driver"| MG
    Pers -->|"SslStream / SmtpClient"| SMTP
    Pers -->|"Lectura / Escritura"| VOL
    Pdf -->|"Membretes PNG"| VOL
    Seg -->|"Diagnóstico y Auditoría"| PG
    Seg -->|"Ping BSON"| MG
    Ctrl -->|"Respuesta HTTP (JSON / PDF)"| FuncFE
    Orq -->|"UI Actualizada / Descarga PDF o DXF"| Usuario
```

---

## 3. Trazabilidad Paso a Paso de 4 Flujos Clave del Negocio

### Flujo A: Solicitud de cotización desde la Landing Page y envío de correo de confirmación

Permite a un prospecto industrial configurar su requerimiento en el asistente guiado de 4 pasos (o formulario rápido), asignarle un folio consecutivo global `LUX-YYYY-NNN`, sincronizarlo automáticamente en el directorio de clientes y despachar en segundo plano tanto la confirmación al cliente como el aviso ejecutivo interno.

| Paso | Capa | Archivo Exacto | Responsabilidad en el Flujo |
| :---: | :--- | :--- | :--- |
| **1** | Frontend (Orquestador) | `luxman-frontend/src/02_Desarrollo_Propio/landing/pagina_principal/LandingPage.jsx` | Monta la sección `#cotizar` y el widget flotante con `VentanaAsistenteBlanca`. |
| **2** | Frontend (Parámetros) | `luxman-frontend/src/02_Desarrollo_Propio/landing/pagina_principal/parametros/parametrosAsistenteCotizacion.js`<br>`.../parametros/parametrosCatalogoYSectores.js` | Define los 4 pasos del asistente, equipos sugeridos por sector, estado inicial `DATOS_CHAT_INICIALES` y el endpoint `POST /api/solicitudes`. |
| **3** | Frontend (Funciones) | `luxman-frontend/src/02_Desarrollo_Propio/landing/pagina_principal/funciones/VentanaAsistenteBlanca.jsx`<br>`.../funciones/PasosAsistenteCotizacion.jsx`<br>`.../funciones/useEstadoLandingPage.js` | Captura sector, equipo, capacidad y contacto; formatea especificaciones (`helpersLanding.js`) y ejecuta `enviarSolicitudChatbot()` vía `POST /api/solicitudes`. |
| **4** | Backend (Parámetros) | `LuxmanBackend/02_Desarrollo_Propio/Parametros/ParametrosSolicitudes.cs` | Provee límites (`MaxLongitudNombre`, `MaxLongitudCorreo`, `MinDigitosTelefono`), patrones `Regex` y el `SelectBaseSolicitudes`. |
| **5** | Backend (Controller) | `LuxmanBackend/02_Desarrollo_Propio/Controllers/SolicitudContacto/SolicitudContactoController.cs` | Método `[HttpPost] Crear`: valida el payload `SolicitudContactoDTO`, invoca el guardado y dispara de forma asíncrona no bloqueante (`Task.Run`) los dos correos SMTP. |
| **6** | Backend (Service) | `LuxmanBackend/02_Desarrollo_Propio/Services/SolicitudContacto/SolicitudContactoService.ConsultasYAlta.cs`<br>`.../SolicitudContactoService.SincronizacionClientes.cs`<br>`.../Services/ProyectoVenta/ProyectoVentaService.cs` | Calcula el folio único global (`ObtenerSiguienteFolioConsecutivoGlobal` con `pg_advisory_xact_lock`), inserta en `solicitudes_contacto` y da de alta/reactiva al cliente en `clientes`. |
| **7** | Backend (Infraestructura) | `LuxmanBackend/01_Infraestructura_Integrada/PersistenciaYCorreo/NotificacionCorreo/NotificacionCorreoService.cs`<br>`.../NotificacionCorreoService.PlantillasCliente.cs`<br>`.../NotificacionCorreoService.PlantillaInterna.cs`<br>`.../NotificacionCorreoService.TransporteSmtp.cs` | Renderiza las plantillas HTML (confirmación de folio al prospecto + alerta oscura al Director) y transmite por `SslStream` en puerto `465` o `SmtpClient` en `587` usando `ParametrosCorreo.cs`. |

---

### Flujo B: Cálculo geométrico de tanque, exportación de plano CAD y generación de PDF técnico

Permite a ingeniería dimensionar tanques cilíndricos (por medidas directas o despejando radio desde capacidad en litros), visualizar e imprimir planos técnicos 1:1 en SVG, exportar geometría vectorial `.dxf` para AutoCAD, guardar el costeo de insumos en PostgreSQL y descargar la ficha técnica con memoria de cálculo en PDF.

| Paso | Capa | Archivo Exacto | Responsabilidad en el Flujo |
| :---: | :--- | :--- | :--- |
| **1** | Frontend (Orquestador) | `luxman-frontend/src/02_Desarrollo_Propio/ingenieria/cotizacion/FormularioCotizacion.jsx`<br>`luxman-frontend/src/02_Desarrollo_Propio/ingenieria/planos/Planos.jsx` | Alterna entre la pestaña de **Cálculo y Materiales** y la pestaña de **Planos y Diseño CAD 1:1**. |
| **2** | Frontend (Parámetros) | `luxman-frontend/src/02_Desarrollo_Propio/ingenieria/cotizacion/parametros/parametrosCotizacion.js`<br>`luxman-frontend/src/02_Desarrollo_Propio/ingenieria/planos/parametros/parametrosPlanosTanque.js` | Define tipos de fondo (`Plano`, `Cónico`, `Toriesférico`), medidas comerciales de lámina (`1.22x2.44`, `1.22x3.05`, `1.52x3.05`), catálogo base de insumos y cotas ISO del cajetín CAD. |
| **3** | Frontend (Funciones) | `luxman-frontend/src/02_Desarrollo_Propio/ingenieria/planos/funciones/motorCalculoGeometrico.js`<br>`.../planos/funciones/VistaElevacionSvg.jsx`<br>`.../planos/funciones/exportadorPlanoDxf.js`<br>`.../cotizacion/funciones/useCalculadoraCotizacion.js` | Calcula en vivo volúmenes, área lateral y número de hojas; dibuja las vistas ortogonales SVG; genera el archivo CAD `.dxf`; y envía `POST /api/calculos_tanques` y `GET /api/calculos_tanques/{id}/pdf`. |
| **4** | Backend (Parámetros) | `LuxmanBackend/02_Desarrollo_Propio/Parametros/ParametrosCalculoTanque.cs` | Centraliza `AreasHojasComerciales`, coeficientes geométricos (`0.25` cono, `0.0847` toriesférico), claves de materiales y consulta SQL `SelectColumnasCalculos`. |
| **5** | Backend (Controller) | `LuxmanBackend/02_Desarrollo_Propio/Controllers/CalculoTanqueController.cs` | Expone `POST /api/calculos_tanques` (persistencia), `GET /api/calculos_tanques` (historial/papelera) y `GET /api/calculos_tanques/{id_calculo}/pdf` (descarga de ficha técnica). |
| **6** | Backend (Service) | `LuxmanBackend/02_Desarrollo_Propio/Services/CalculoTanque/CalculoTanqueService.cs`<br>`.../CalculoTanqueService.Guardar.cs`<br>`.../CalculoTanqueService.EsquemaYMapeo.cs` | Valida dimensiones, recalcula geometría e insumos en servidor, asigna el menor folio disponible y almacena el desglose en columna `JSONB` (`calculos_tanques`). |
| **7** | Backend (Infraestructura) | `LuxmanBackend/01_Infraestructura_Integrada/MotoresPdf/CalculoTanquePdf/CalculoTanquePdfService.cs`<br>`.../CalculoTanquePdfService.SeccionesGeometriaYFormulas.cs`<br>`.../CalculoTanquePdfService.MaterialesYFormato.cs` | Genera con QuestPDF y `ParametrosPdf.cs` la Ficha Técnica `CALC-NNNNN` con dimensiones en metros/milímetros, sustitución matemática de fórmulas y tabla costeada de materiales. |

---

### Flujo C: Aprobación comercial, cierre de venta y facturación CFDI en PDF

Conecta el embudo comercial desde que Dirección envía la cotización PDF al cliente, aprueba la solicitud convirtiéndola en proyecto activo de planta (conservando su folio `LUX-YYYY-NNN`), gestiona anticipos/etapas y emite la factura comercial con desglose de IVA (16%) en PDF.

| Paso | Capa | Archivo Exacto | Responsabilidad en el Flujo |
| :---: | :--- | :--- | :--- |
| **1** | Frontend (Orquestadores) | `luxman-frontend/src/02_Desarrollo_Propio/directivo/panel_raul/PanelRaul.jsx`<br>`luxman-frontend/src/02_Desarrollo_Propio/directivo/ventas_proyectos/VentasProyectos.jsx` | Gestiona la bandeja de prospectos en `SolicitudesClientes` y el tablero operativo de `Ventas y Proyectos`. |
| **2** | Frontend (Parámetros) | `luxman-frontend/src/02_Desarrollo_Propio/directivo/panel_raul/parametros/parametrosPanelRaul.js`<br>`.../ventas_proyectos/parametros/parametrosVentasProyectos.js` | Contiene catálogos SAT (`USOS_CFDI`, `REGIMENES_FISCALES`, `FORMAS_PAGO`, `METODOS_PAGO`), etapas del taller y textos base de correo/aprobación. |
| **3** | Frontend (Funciones) | `.../panel_raul/funciones/ModalRedactarCorreoSolicitud.jsx`<br>`.../panel_raul/funciones/ModalAprobarSolicitud.jsx`<br>`.../ventas_proyectos/funciones/ModalCerrarVenta.jsx`<br>`.../ventas_proyectos/funciones/ModalFacturacion.jsx` | Envía primero el PDF de cotización (`POST /api/solicitudes/{id}/enviar-correo`), aprueba la solicitud (`POST /api/solicitudes/{id}/aprobar`), registra cierre/anticipo (`PATCH cerrar-venta`) y timbra datos fiscales (`PATCH facturar` + `GET factura-pdf`). |
| **4** | Backend (Parámetros) | `LuxmanBackend/02_Desarrollo_Propio/Parametros/ParametrosProyectoVenta.cs`<br>`LuxmanBackend/02_Desarrollo_Propio/Parametros/ParametrosSolicitudes.cs` | Define `TasaIva = 0.16m`, etapas válidas de fabricación, valores CFDI por defecto, límites de RFC/Razón Social y acciones de auditoría (`ENVIO_COTIZACION`, `APROBACION_SOLICITUD`). |
| **5** | Backend (Controllers) | `LuxmanBackend/02_Desarrollo_Propio/Controllers/SolicitudContacto/SolicitudContactoController.CorreoSmtp.cs`<br>`.../SolicitudContactoController.GestionComercial.cs`<br>`.../Controllers/ProyectoVenta/ProyectoVentaController.FacturacionYPapelera.cs` | Exige que `correo_cotizacion_enviado` sea `TRUE` antes de aprobar, registra en bitácora y expone cierre comercial, facturación y descarga de `Factura_{folio}.pdf`. |
| **6** | Backend (Services) | `LuxmanBackend/02_Desarrollo_Propio/Services/SolicitudContacto/SolicitudContactoService.GestionComercial.cs`<br>`.../Services/ProyectoVenta/ProyectoVentaService.AprobacionSolicitud.cs`<br>`.../ProyectoVentaService.CierreYEtapas.cs`<br>`.../ProyectoVentaService.Facturacion.cs` | Vincula cliente, crea el proyecto aprobado heredando el folio `LUX-YYYY-NNN`, sincroniza el RFC hacia `clientes`, calcula `Subtotal + IVA (16%) = Total` y asigna folio anual `FAC-YYYY-NNN`. |
| **7** | Backend (Infraestructura) | `LuxmanBackend/01_Infraestructura_Integrada/MotoresPdf/FacturaPdf/FacturaPdfService.cs`<br>`.../FacturaPdfService.EmisorYConceptos.cs`<br>`.../FacturaPdfService.TotalesYSello.cs` | Maqueta en QuestPDF el comprobante fiscal con membrete corporativo, datos de Emisor/Receptor, claves SAT (`24111800` / `H87`), control de anticipo y cadena informativa del ERP. |

---

### Flujo D: Registro de Acta de Entrega con firma digital Base64 y cierre del proyecto

Garantiza que ningún proyecto pueda marcarse como `Entregado` sin contar con el respaldo firmado por el receptor en sitio, generando automáticamente el documento probatorio `ACT-YYYY-NNN` en PDF y cerrando el ciclo productivo en Paso 5.

| Paso | Capa | Archivo Exacto | Responsabilidad en el Flujo |
| :---: | :--- | :--- | :--- |
| **1** | Frontend (Orquestador) | `luxman-frontend/src/02_Desarrollo_Propio/logistica/ActaEntregaLogistica.jsx` | Coordina el formulario de recepción física, el banner de confirmación, la tabla histórica de actas y el modal de inspección. |
| **2** | Frontend (Parámetros) | `luxman-frontend/src/02_Desarrollo_Propio/logistica/parametros/parametrosActaLogistica.js` | Define `CONFIG_CANVAS_FIRMA` (`640×190`, grosor `3`, `#0f172a`, `image/png`), `ESTADO_INICIAL_ACTA`, endpoints y filtros de elegibilidad (`APROBADO` no entregados). |
| **3** | Frontend (Funciones) | `luxman-frontend/src/02_Desarrollo_Propio/logistica/funciones/useFirmaCanvas.js`<br>`.../funciones/FormularioNuevaActa.jsx`<br>`.../funciones/useActaEntregaLogistica.js`<br>`.../funciones/helpersActaLogistica.js` | Captura el trazo táctil/mouse sobre `<canvas>`, exporta `firma_base64` con `toDataURL("image/png")`, envía `POST /api/actas_entrega` y dispara la descarga inmediata de `GET /api/actas_entrega/{id}/pdf`. |
| **4** | Backend (Parámetros) | `LuxmanBackend/02_Desarrollo_Propio/Parametros/ParametrosActasEntrega.cs` | Establece el prefijo `ACT-`, validación de firma (`data:image/`, longitud mínima `80`), límites de receptor/puesto y `SelectBaseActasEntrega`. |
| **5** | Backend (Controller) | `LuxmanBackend/02_Desarrollo_Propio/Controllers/ActaEntregaController.cs`<br>*(y gestión de papelera exclusiva TI en `Controllers/Admin/AdminController.ActasEntrega.cs`)* | Recibe el alta del acta, registra el evento `REGISTRO_ACTA` en `BitacoraAuditoriaService` y sirve el archivo PDF oficial `Acta_Entrega_Luxman_ACT-YYYY-NNN.pdf`. |
| **6** | Backend (Service) | `LuxmanBackend/02_Desarrollo_Propio/Services/ActaEntrega/ActaEntregaService.cs`<br>`.../ActaEntregaService.Registro.cs`<br>`.../ActaEntregaService.ConsultasYMapeo.cs` | En una única transacción PostgreSQL: bloquea y verifica el proyecto (`FOR UPDATE`), inserta en `actas_entrega` con el menor folio libre y actualiza `proyectos_venta` (`acta_entrega_generada = TRUE`, `etapa_fabricacion = 'Entregado'`). |
| **7** | Backend (Infraestructura) | `LuxmanBackend/01_Infraestructura_Integrada/MotoresPdf/ActaEntregaPdf/ActaEntregaPdfService.cs`<br>`.../ActaEntregaPdfService.CuerpoYFirma.cs` | Decodifica los bytes PNG de `firma_base64` e incrusta la firma autógrafa del receptor junto a la firma de Dirección de Ingeniería en el PDF oficial membretado. |

---

## 4. Mapa Rápido de Mantenimiento ("¿Dónde modifico si...?")

Guía directa para localizar cualquier regla, constante, catálogo o plantilla sin recorrer múltiples archivos:

| Necesidad de Mantenimiento / Cambio | Archivo Exacto a Modificar |
| :--- | :--- |
| **Cambiar tasa de IVA (16%), porcentaje de anticipo sugerido o catálogos CFDI/SAT por defecto** | Backend: `LuxmanBackend/02_Desarrollo_Propio/Parametros/ParametrosProyectoVenta.cs` y `LuxmanBackend/01_Infraestructura_Integrada/Parametros/ParametrosPdf.cs`<br>Frontend: `luxman-frontend/src/02_Desarrollo_Propio/directivo/ventas_proyectos/parametros/parametrosVentasProyectos.js` |
| **Cambiar colores corporativos (`#1F5FA8`), márgenes, nombre del firmante, régimen o dirección en los 5 PDFs** | `LuxmanBackend/01_Infraestructura_Integrada/Parametros/ParametrosPdf.cs` (y reemplazo gráfico directo en `assets/membretes/header_luxman.png` y `footer_luxman.png`). |
| **Agregar o renombrar un sector industrial en el ERP** | Backend: `LuxmanBackend/02_Desarrollo_Propio/Parametros/ParametrosClientes.cs` (`SectoresValidos`) y `ParametrosDashboard.cs`<br>Frontend: `luxman-frontend/src/02_Desarrollo_Propio/directivo/panel_raul/parametros/parametrosPanelRaul.js` y `landing/pagina_principal/parametros/parametrosCatalogoYSectores.js` |
| **Modificar etapas del embudo de fabricación en taller** | Backend: `LuxmanBackend/02_Desarrollo_Propio/Parametros/ParametrosProyectoVenta.cs` (`EtapasValidas`) y `ParametrosDashboard.cs`<br>Frontend: `luxman-frontend/src/02_Desarrollo_Propio/directivo/ventas_proyectos/parametros/parametrosVentasProyectos.js` y `landing/pagina_principal/parametros/parametrosCatalogoYSectores.js` (`ETAPAS_RASTREO`) |
| **Ajustar medidas comerciales de lámina inoxidable, coeficientes de fondos o catálogo de insumos de tanques** | Backend: `LuxmanBackend/02_Desarrollo_Propio/Parametros/ParametrosCalculoTanque.cs`<br>Frontend: `luxman-frontend/src/02_Desarrollo_Propio/ingenieria/cotizacion/parametros/parametrosCotizacion.js` y `ingenieria/planos/parametros/parametrosPlanosTanque.js` |
| **Modificar host/puertos SMTP por defecto, remitente o plantillas HTML de correo** | Parámetros de red/identidad: `LuxmanBackend/01_Infraestructura_Integrada/Parametros/ParametrosCorreo.cs`<br>Plantillas HTML: `LuxmanBackend/01_Infraestructura_Integrada/PersistenciaYCorreo/NotificacionCorreo/NotificacionCorreoService.PlantillaInterna.cs` y `NotificacionCorreoService.PlantillasCliente.cs` |
| **Modificar preguntas, equipos sugeridos o validaciones del asistente de cotización en la Landing Page** | `luxman-frontend/src/02_Desarrollo_Propio/landing/pagina_principal/parametros/parametrosAsistenteCotizacion.js` y `landing/contacto/parametros/parametrosContacto.js` |
| **Cambiar límites de tamaño de PDFs adjuntos (12 MB) o validaciones de solicitudes** | `LuxmanBackend/02_Desarrollo_Propio/Parametros/ParametrosSolicitudes.cs` |
| **Cambiar reglas del PIN de 5 dígitos del Director, límite de bitácora o tamaño máximo de fotos del catálogo** | Backend: `LuxmanBackend/02_Desarrollo_Propio/Parametros/ParametrosAdmin.cs` y `LuxmanBackend/01_Infraestructura_Integrada/Parametros/ParametrosCatalogoImagen.cs`<br>Frontend: `luxman-frontend/src/02_Desarrollo_Propio/admin/parametros/parametrosAdmin.js` |
| **Ajustar expresiones regulares de interpretación/corrección de texto en el Chat de Membretes** | Backend: `LuxmanBackend/01_Infraestructura_Integrada/Parametros/ParametrosParserCotizacion.cs` y `LuxmanBackend/02_Desarrollo_Propio/Parametros/ParametrosMemebrete.cs`<br>Frontend: `luxman-frontend/src/02_Desarrollo_Propio/ingenieria/chat_membretes/parametros/parametrosMembretes.js` |
| **Cambiar dimensiones o color/grosor del trazo del `<canvas>` de firma logística** | Frontend: `luxman-frontend/src/02_Desarrollo_Propio/logistica/parametros/parametrosActaLogistica.js` (`CONFIG_CANVAS_FIRMA`)<br>Backend: `LuxmanBackend/02_Desarrollo_Propio/Parametros/ParametrosActasEntrega.cs` |
| **Ajustar timeouts de verificación en vivo (PostgreSQL, MongoDB, SMTP) o colección MongoDB** | `LuxmanBackend/01_Infraestructura_Integrada/Parametros/ParametrosSaludRespaldo.cs` y `ParametrosMemebreteRepo.cs` |
| **Modificar clientes o proyectos históricos precargados (semillas 2025–2026)** | `LuxmanBackend/01_Infraestructura_Integrada/Parametros/ParametrosSeeder.cs` y `PersistenciaYCorreo/HistoricoComercialSeeder/HistoricoComercialSeeder.Proyectos2025.cs` / `.Proyectos2026.cs` |
