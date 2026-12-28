import { render } from 'preact';
import './styles/tokens.css';
import './styles/base.css';
import './styles/movimiento.css';
import { App } from './app.tsx';

const raiz = document.getElementById('app');
if (raiz) render(<App />, raiz);
