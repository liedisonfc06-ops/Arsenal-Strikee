(() => {
  if (window.__arsenalSettingsLoaded) return;
  window.__arsenalSettingsLoaded = true;
  const defaults = { sensitivity: 50, brightness: 100, quality: "Alta", shadows: true, volume: 70 };
  let settings = { ...defaults };
  try { settings = { ...defaults, ...JSON.parse(localStorage.getItem("arsenalStrikeSettings") || "{}") }; } catch {}
  const style = document.createElement("style");
  style.textContent = `
    #as-settings{position:fixed;inset:0;z-index:99999;background:#080d0cf2;color:#eef5ef;display:none;align-items:center;justify-content:center;font:15px Arial,sans-serif}
    #as-settings .panel{width:min(560px,92vw);background:#111b18;border:1px solid #42634f;border-radius:14px;padding:22px;box-shadow:0 18px 70px #000}
    #as-settings h2{margin:0 0 5px;color:#c8f36b;letter-spacing:2px}
    #as-settings .sub{color:#9db0a3;margin-bottom:18px}
    #as-settings nav{display:flex;gap:8px;margin-bottom:18px;flex-wrap:wrap}
    #as-settings button,#as-settings select{background:#20352a;color:#f4fff5;border:1px solid #58745e;border-radius:7px;padding:9px 13px;cursor:pointer}
    #as-settings button.active{background:#a8d94e;color:#10180d}
    #as-settings .setting{display:flex;justify-content:space-between;gap:16px;align-items:center;margin:17px 0}
    #as-settings input[type=range]{width:48%;accent-color:#b5e65a}
    #as-settings .actions{display:flex;justify-content:flex-end;gap:10px;margin-top:22px}
    #as-settings .hint{color:#9aab9e;font-size:12px;margin-top:14px}
  `;
  document.head.appendChild(style);
  const root = document.createElement("div");
  root.id = "as-settings";
  root.innerHTML = `<section class="panel"><h2>ARSENAL STRIKE</h2><div class="sub">CONFIGURAÇÕES • ESC para fechar</div><nav><button data-tab="game" class="active">Jogabilidade</button><button data-tab="graphics">Gráficos</button><button data-tab="audio">Áudio</button></nav><div id="as-content"></div><div class="actions"><button id="as-reset">Padrão</button><button id="as-close">Voltar ao jogo</button></div><div class="hint">As preferências são salvas neste navegador.</div></section>`;
  document.body.appendChild(root);
  const content = root.querySelector("#as-content");
  const save = () => localStorage.setItem("arsenalStrikeSettings", JSON.stringify(settings));
  const row = (label, control) => `<div class="setting"><span>${label}</span>${control}</div>`;
  function render(tab) {
    root.querySelectorAll("nav button").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
    if (tab === "game") content.innerHTML = row("Sensibilidade", `<input id="as-sens" type="range" min="1" max="100" value="${settings.sensitivity}"><b>${settings.sensitivity}</b>`);
    if (tab === "graphics") content.innerHTML = row("Qualidade", `<select id="as-quality"><option ${settings.quality==="Baixa"?"selected":""}>Baixa</option><option ${settings.quality==="Média"?"selected":""}>Média</option><option ${settings.quality==="Alta"?"selected":""}>Alta</option></select>`) + row("Sombras", `<input id="as-shadows" type="checkbox" ${settings.shadows?"checked":""}>`) + row("Brilho", `<input id="as-bright" type="range" min="50" max="150" value="${settings.brightness}"><b>${settings.brightness}%</b>`);
    if (tab === "audio") content.innerHTML = row("Volume geral", `<input id="as-volume" type="range" min="0" max="100" value="${settings.volume}"><b>${settings.volume}%</b>`);
    content.querySelectorAll("input,select").forEach(el => el.addEventListener("input", () => {
      if (el.id === "as-sens") settings.sensitivity = +el.value;
      if (el.id === "as-quality") settings.quality = el.value;
      if (el.id === "as-shadows") settings.shadows = el.checked;
      if (el.id === "as-bright") settings.brightness = +el.value;
      if (el.id === "as-volume") settings.volume = +el.value;
      save(); render(tab);
    }));
  }
  function open() { root.style.display = "flex"; render("game"); }
  function close() { root.style.display = "none"; }
  root.querySelectorAll("nav button").forEach(b => b.addEventListener("click", () => render(b.dataset.tab)));
  root.querySelector("#as-close").addEventListener("click", close);
  root.querySelector("#as-reset").addEventListener("click", () => { settings = { ...defaults }; save(); render(root.querySelector("nav button.active").dataset.tab); });
  const launcher = document.createElement("button");
  launcher.type = "button";
  launcher.textContent = "⚙ Configurações";
  launcher.style.cssText = "position:fixed;right:16px;bottom:16px;z-index:99998;background:#a8d94e !important;background-color:#a8d94e !important;color:#10180d !important;border:2px solid #20352a;border-radius:9px;padding:12px 16px;font:bold 14px Arial;cursor:pointer;box-shadow:0 3px 12px #0009";
  launcher.addEventListener("click", open);
  document.body.appendChild(launcher);
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopImmediatePropagation();
      root.style.display === "flex" ? close() : open();
    }
  }, true);
  window.arsenalSettings = { open, close, get: () => ({ ...settings }) };
})();