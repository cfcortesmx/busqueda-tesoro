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
