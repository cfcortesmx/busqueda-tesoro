// Lo que comparten las tres páginas: llamar a la API y pintar cosas chicas.
window.preguntar = async function (params) {
  if (!window.API_URL || window.API_URL.includes('PEGAR')) throw new Error('Falta conectar la API');
  const url = window.API_URL + '?' + new URLSearchParams(params);
  const r = await fetch(url, { redirect: 'follow' });
  return r.json();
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
