import { render } from 'preact';
import './styles/tokens.css';
import './styles/base.css';
import './styles/vidrio.css';
import './styles/movimiento.css';
import { aplicarVidrio } from './data/vidrio.ts';
import { App } from './app.tsx';

const raiz = document.getElementById('app');
void aplicarVidrio();
if (raiz) render(<App />, raiz);
