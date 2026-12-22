import { startGame } from './game';
window.addEventListener('keydown', (e) => { if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault(); }, { passive: false });
const game = startGame('game-container');
if (import.meta.hot) import.meta.hot.dispose(() => game.destroy(true));
