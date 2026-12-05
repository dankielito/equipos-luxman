import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import './01_Infraestructura_Integrada/styles/index.css';
import App from './01_Infraestructura_Integrada/routing/App.jsx';
import './01_Infraestructura_Integrada/styles/responsive/desktop.css';
import './01_Infraestructura_Integrada/styles/responsive/tablet.css';
import './01_Infraestructura_Integrada/styles/responsive/mobile.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
