const KEY = 'roadblock-rush-progress-v1';
export const formatTime = seconds => `${Math.floor(seconds/60).toString().padStart(2,'0')}:${(seconds%60).toFixed(2).padStart(5,'0')}`;
export function readProgress() {
    try { const p=JSON.parse(localStorage.getItem(KEY)); return p && typeof p==='object' ? p : {}; } catch { return {}; }
}
export function saveResult(level,time,limit) {
    const p=readProgress();
    const old=p[level]?.best;
    const isBest= !Number.isFinite(old) || time<old;
    const medal=time<=limit*0.75?'Oro':time<=limit*0.9?'Plata':'Bronce';
    p[level]={best:isBest?time:old,medal:isBest?medal:p[level].medal,last:time,lastMedal:medal};
    try { localStorage.setItem(KEY,JSON.stringify(p)); } catch { /* La carrera sigue si no hay almacenamiento. */ }
    return {best:p[level].best,medal,isBest,summary:[1,2].map(n=>p[n]?`Nivel ${n}: ${formatTime(p[n].last)} · ${p[n].lastMedal}`:`Nivel ${n}: pendiente`).join(' | ')};
}