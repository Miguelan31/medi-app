import { render } from 'preact';
import './styles/tokens.css';
import './styles/base.css';
import './styles/vidrio.css';
import './styles/movimiento.css';
import './styles/transiciones.css';
import { aplicarVidrio } from './data/vidrio.ts';
import { vigilarBarra } from './ui/barra.ts';
import { aplicarApariencia, vigilarSistema } from './ui/tema.ts';
import { App } from './app.tsx';
import { iniciarNavegacion } from './navegacion.ts';
// Al final: en papel manda sobre los estilos de cada pantalla.
import './styles/imprimir.css';

const raiz = document.getElementById('app');
void aplicarVidrio();
void aplicarApariencia();
vigilarSistema();
vigilarBarra();
// En iPhone, el estado presionado de CSS solo funciona si la página escucha los toques.
addEventListener('touchstart', () => undefined, { passive: true });
// `render` dibuja en el momento: la transición necesita la pantalla nueva ya lista.
if (raiz) iniciarNavegacion((ruta) => render(<App ruta={ruta} />, raiz));
