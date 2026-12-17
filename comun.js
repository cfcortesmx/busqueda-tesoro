// Lo que comparten las tres páginas: llamar a la API y pintar cosas chicas.
window.preguntar = async function (params) {
  if (!window.API_URL || window.API_URL.includes('PEGAR')) throw new Error('Falta conectar la API');
  // Sin campos vacíos: Google contesta 400 a algunos (por ejemplo «c=»).
  const limpios = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null));
  const url = window.API_URL + '?' + new URLSearchParams(limpios);
  const r = await fetch(url, { redirect: 'follow' });
  const texto = await r.text();
  try { return JSON.parse(texto); }
  catch (e) { return { ok: false, error: 'Google respondió con un error (' + r.status + '). Intenta otra vez.' }; }
};

window.$ = (s) => document.querySelector(s);
window.esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Reloj del servidor: la diferencia se calcula una vez por respuesta.
let desfase = 0;
window.sincronizar = (ahoraServidor) => { if (ahoraServidor) desfase = ahoraServidor - Date.now(); };
window.faltan = (fin) => Math.max(0, fin - (Date.now() + desfase));
window.mmss = (ms) => { const s = Math.ceil(ms / 1000); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };

// Guardar en el navegador; si Gather no lo deja, se queda en memoria.
const memoria = {};
window.guardado = {
  get: (k) => { try { return localStorage.getItem(k); } catch (e) { return memoria[k] ?? null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { memoria[k] = v; } },
  del: (k) => { try { localStorage.removeItem(k); } catch (e) { delete memoria[k]; } },
};

// Ayuda: botón «?» flotante con los atajos de Gather, en todas las páginas.
(function () {
  const filas = (xs) => xs.map(([k, t]) => `<div class="ay-fila"><span class="ay-k">${k}</span><span>${t}</span></div>`).join('');
  const html = `<div class="ay-caja" role="dialog" aria-label="Atajos de Gather">
    <div class="fila" style="justify-content:space-between;margin-bottom:8px"><h2 style="margin:0">Atajos de Gather</h2><button class="sec ay-cerrar" aria-label="Cerrar">✕</button></div>
    <a class="ay-guia" href="instrucciones.html">📖 ¿Dudas? Ve cómo se juega la búsqueda</a>
    <p class="tenue ay-nota">Mientras esta ventana está abierta, las teclas escriben aquí. Ciérrala con <b>Esc</b> para moverte.</p>
    <h3>Moverte</h3>${filas([
      ['← ↑ → ↓ &nbsp;o&nbsp; W A S D', 'Caminar'],
      ['Doble clic', 'Caminar hasta ese punto'],
      ['G (mantener)', 'Modo fantasma: atraviesas a la gente'],
    ])}
    <h3>Objetos</h3>${filas([
      ['X', 'Abrir el objeto que tienes cerca'],
      ['Esc', 'Cerrarlo'],
    ])}
    <h3>Reacciones</h3>${filas([
      ['1', '👋 Saludar'], ['2', '❤️ Corazón'], ['3', '🎉 Fiesta'], ['4', '👍 Pulgar arriba'],
      ['Z', '💃 Bailar'], ['F', '🎊 Confeti'],
    ])}
    <h3>Micrófono y cámara</h3>${filas([
      ['Ctrl/⌘ + Shift + A', 'Prender o apagar micrófono'],
      ['Ctrl/⌘ + Shift + V', 'Prender o apagar cámara'],
    ])}
    <p class="tenue ay-nota" style="margin-top:12px">Más reacciones en la barra de abajo de Gather.</p>
  </div>`;
  function montar() {
    const b = document.createElement('button');
    b.className = 'ay-boton'; b.textContent = '?'; b.title = 'Atajos de Gather'; b.setAttribute('aria-label', 'Atajos de Gather');
    const fondo = document.createElement('div');
    fondo.className = 'ay-fondo'; fondo.hidden = true; fondo.innerHTML = html;
    const cerrar = () => { fondo.hidden = true; };
    b.onclick = () => { fondo.hidden = false; };
    fondo.onclick = (e) => { if (e.target === fondo || e.target.closest('.ay-cerrar')) cerrar(); };
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !fondo.hidden) cerrar(); });
    document.body.append(b, fondo);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar); else montar();
})();
