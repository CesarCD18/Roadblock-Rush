import { readProgress, formatTime } from '../core/Progress.js';
const progress=readProgress();
const selected=new URLSearchParams(location.search).get('level');
if (selected==='1' || (selected==='2' && progress[1])) {
    import('../main.js').catch(error=>{console.error(error);document.getElementById('loading').textContent='No se pudo iniciar el juego. Comprueba tu conexión y recarga.';});
} else {
    document.body.classList.add('menu-mode');
    const menu=document.createElement('main'); menu.id='main-menu';
    menu.innerHTML=`<header class="menu-top"><span>RR / MOTORSPORT</span><span>CONTRARRELOJ · BMW M4</span></header>
    <section class="menu-copy"><p class="eyebrow">DOS CIRCUITOS. UNA MEJOR MARCA.</p>
    <h1 class="menu-logo">
        <img
            src="./assets/images/roadblockrush_logo.png"
            alt="Roadblock Rush"
        >
    </h1>
    <p class="menu-description">Domina la ciudad. Desafía el desierto.<br>Cada segundo cuenta.</p>
    <div class="level-options"><a class="level-card level-card-image" href="?level=1"><span>01 / CIUDAD</span><strong>Asfalto urbano <b>↗</b></strong><small>${progress[1]?`Récord ${formatTime(progress[1].best)} · ${progress[1].medal}`:'60 segundos · Circuito disponible'}</small></a>
    ${progress[1]?`<a class="level-card level-card-image" href="?level=2"><span>02 / DESIERTO</span><strong>Ruta de arena <b>↗</b></strong><small>${progress[2]?`Récord ${formatTime(progress[2].best)} · ${progress[2].medal}`:'90 segundos · Circuito disponible'}</small></a>`:'<div class="level-card level-card-image locked"><span>02 / DESIERTO</span><strong>Ruta de arena</strong><small>Completa la ciudad para desbloquear</small></div>'}</div>
    <details><summary>CÓMO JUGAR</summary><p>W / ↑: acelerar · S / ↓: frenar o retroceder<br>A D / ← →: girar. Sigue los checkpoints en orden.<br>Los impactos frenan el BMW y lo hacen parpadear.<br>Oro: hasta el 75 % del tiempo límite; plata: hasta el 90 %; bronce: termina a tiempo.</p></details></section>
    <footer class="menu-footer"><span>SUPERA TU PROPIA MARCA</span><span>CIUDAD / DESIERTO</span></footer>`;
    document.body.append(menu);
}