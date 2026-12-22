(() => {
  if (window.__arsenalSettingsLoaded) return;
  window.__arsenalSettingsLoaded = true;

  const KEY = "arsenalStrikeConfig";
  const DEF = { geral: 50, mira: 50, camX: 50, camY: 50, invY: 0, graf: "Médio", sombra: 1, filtro: "Clássico", brilho: 100, vol: 80, sfx: 80, mus: 40, amb: 70 };
  const ABAS = {
    sens: ["SENSIBILIDADE", ["geral", "mira", "camX", "camY", "invY"]],
    graf: ["GRÁFICO", ["graf", "sombra", "filtro", "brilho"]],
    som: ["SOM", ["vol", "sfx", "mus", "amb"]]
  };
  const FILTROS = { "Clássico": "", "Brilho": "brightness(1.12) contrast(1.05)", "Vívido": "saturate(1.45) contrast(1.08)", "Água": "saturate(.9) hue-rotate(14deg)" };
  let c = { ...DEF }, aba = "sens";
  try { c = { ...DEF, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch {} };

  /* ---------- Áudio: um canal para cada tipo de som ---------- */
  let bus, canal = "sfx", nota = 0, prox = 0;
  function volumes() {
    if (!bus) return;
    bus.master.gain.value = c.vol / 100;
    for (const k of ["sfx", "mus", "amb"]) bus[k].gain.value = c[k] / 100;
  }
  function audio() {
    if (!AC) AC = new AudioContext();
    if (!bus) {
      const saida = AC.destination;
      const ganho = para => { const g = AC.createGain(); g.connect(para); return g; };
      const master = ganho(saida);
      bus = { master, sfx: ganho(master), amb: ganho(master), mus: ganho(master) };
      Object.defineProperty(AC, "destination", { configurable: true, get: () => bus[canal] });
      volumes();
      setInterval(musica, 200);
    }
    AC.resume();
  }
  for (const [nome, tipo] of [["bang", "sfx"], ["ligarSom", "amb"]]) {
    const original = window[nome];
    if (typeof original !== "function") continue;
    window[nome] = (...args) => {
      audio(); canal = tipo;
      try { return original(...args); } finally { canal = "sfx"; }
    };
  }
  /* Música original sintetizada (não precisa de arquivo) */
  const ACORDES = [[220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7], [164.8, 207.7, 246.9]];
  function tom(freq, t, dur, tipo, v) {
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = tipo; o.frequency.value = freq;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + .03);
    g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g).connect(bus.mus);
    o.start(t); o.stop(t + dur);
  }
  function musica() {
    if (!c.mus || !c.vol || AC.state !== "running" || document.hidden) return;
    if (prox < AC.currentTime) prox = AC.currentTime + .05;
    while (prox < AC.currentTime + .5) {
      const acorde = ACORDES[(nota >> 3) % 4], passo = nota % 8;
      if (!passo) tom(acorde[0] / 2, prox, 2.3, "triangle", .12);
      tom(acorde[[0, 1, 2, 1][passo % 4]] * (passo > 3 ? 2 : 1), prox, .35, "sine", .05);
      nota++; prox += .3;
    }
  }
  addEventListener("pointerdown", audio, true);

  /* ---------- Gráficos ---------- */
  let versao = 0;
  const render = R.render.bind(R);
  R.render = (cena, camera) => {
    if ((cena.userData.cfg || 0) !== versao) {
      cena.userData.cfg = versao;
      cena.traverse(o => o.material && [].concat(o.material).forEach(m => m.needsUpdate = true));
    }
    render(cena, camera);
  };
  function aplicar() {
    const res = { "Baixo": .6, "Médio": 1, "Alto": Math.min(devicePixelRatio || 1, 2) }[c.graf];
    if (R.getPixelRatio() !== res) { R.setPixelRatio(res); R.setSize(innerWidth, innerHeight); }
    if (R.shadowMap.enabled !== !!c.sombra) { R.shadowMap.enabled = !!c.sombra; versao++; }
    R.domElement.style.filter = `${FILTROS[c.filtro]} brightness(${c.brilho}%)`;
    volumes();
  }

  /* ---------- Menu ---------- */
  const fonte = document.createElement("link");
  fonte.rel = "stylesheet";
  fonte.href = "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;700&display=swap";
  const css = document.createElement("style");
  css.textContent = `
#cfg{position:fixed;inset:0;z-index:100000;display:flex;background:#171019f5;color:#fff;font:500 19px 'Barlow Condensed','Arial Narrow',sans-serif}
#cfg[hidden]{display:none}
#cfg *{box-sizing:border-box}
#cfg button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}
#cfg aside{width:clamp(130px,22vw,220px);background:#0b090d;display:flex;flex-direction:column;overflow:auto}
#cfg h2{margin:0;padding:22px 16px;font-size:21px;background:#1b191d}
#cfg aside button{text-align:left;padding:20px 22px;font-weight:700}
#cfg aside button.on{background:#fdb924;color:#151008}
#cfg main{flex:1;padding:64px 3vw 18px;display:flex;flex-direction:column;min-width:0;overflow:auto}
#cfg h3{margin:0 0 8px;padding-left:10px;border-left:5px solid #fdb924;font-size:22px;line-height:1}
#cfg .r{display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px;padding:11px 14px;margin-bottom:5px;background:#ffffff0d}
#cfg .r>span{min-width:150px;margin-right:auto}
#cfg b{width:34px;text-align:right}
#cfg input{appearance:none;flex:1 1 180px;max-width:62%;height:4px;background:linear-gradient(90deg,#fdb924 var(--p),#000 var(--p))}
#cfg input::-webkit-slider-thumb{appearance:none;width:9px;height:18px;background:#fff;border:2px solid #999;cursor:pointer}
#cfg input::-moz-range-thumb{width:7px;height:16px;background:#fff;border-radius:0;cursor:pointer}
#cfg .seg{display:flex;flex-wrap:wrap;border:2px solid #aaa}
#cfg .seg button{min-width:88px;padding:5px 12px}
#cfg .seg button.on{background:#fff;color:#111}
#cfg .seg i{display:block;width:70px;height:54px;margin:auto;background:linear-gradient(#73b6e8 45%,#d9e9ef 55%,#4d7a2c 60%,#7c8c3a)}
#cfg .rei{align-self:flex-end;margin-top:auto;background:#fff;color:#111;padding:8px 40px;font-weight:700}
#cfg .x{position:absolute;right:14px;top:10px;font-size:30px}
#cfg-abrir{position:fixed;right:10px;top:50%;z-index:99999;width:44px;height:44px;border:0;border-radius:6px;background:#fdb924;color:#111;font-size:24px;cursor:pointer}`;
  document.head.append(fonte, css);

  const root = document.createElement("div");
  root.id = "cfg"; root.hidden = true;
  root.innerHTML = `<aside><h2>CONFIGURAÇÃO</h2>${Object.entries(ABAS).map(([id, [t]]) => `<button data-aba="${id}">${t}</button>`).join("")}</aside><main><h3></h3><div></div><button class="rei">REINICIAR</button></main><button class="x" aria-label="Fechar">✕</button>`;
  const corpo = root.querySelector("main div");

  const barra = (k, nome, min = 0, max = 100) => `<label class="r"><span>${nome}</span><b>${c[k]}</b><input type="range" data-k="${k}" min="${min}" max="${max}" value="${c[k]}" style="--p:${(c[k] - min) / (max - min) * 100}%"></label>`;
  const opcoes = (k, nome, lista) => `<div class="r"><span>${nome}</span><div class="seg">${lista.map(([v, t]) => `<button data-k="${k}" data-v="${v}" class="${c[k] == v ? "on" : ""}">${t}</button>`).join("")}</div></div>`;
  const simNao = [[0, "Desligado"], [1, "Ligado"]];

  function desenhar() {
    root.querySelector("h3").textContent = ABAS[aba][0];
    root.querySelectorAll("[data-aba]").forEach(b => b.classList.toggle("on", b.dataset.aba === aba));
    corpo.innerHTML = {
      sens: () => barra("geral", "Geral", 1) + barra("mira", "Ponto vermelho (mirando)", 1) + barra("camX", "Velocidade da câmera horizontal", 1) + barra("camY", "Velocidade da câmera vertical", 1) + opcoes("invY", "Inverter eixo vertical", simNao),
      graf: () => opcoes("graf", "Gráficos", ["Baixo", "Médio", "Alto"].map(v => [v, v])) + opcoes("sombra", "Sombras (Battle Royale)", simNao) + opcoes("filtro", "Filtros", Object.keys(FILTROS).map(v => [v, `<i style="filter:${FILTROS[v]}"></i>${v}`])) + barra("brilho", "Brilho", 50, 150),
      som: () => barra("vol", "Volume geral") + barra("sfx", "Sons do jogo (tiros e explosões)") + barra("mus", "Música") + barra("amb", "Ambiente (vento e avião)")
    }[aba]();
  }

  const abrir = () => { document.exitPointerLock(); root.hidden = false; desenhar(); };
  const fechar = () => { root.hidden = true; };

  root.addEventListener("input", e => {
    const el = e.target, k = el.dataset.k;
    c[k] = +el.value;
    el.previousElementSibling.textContent = el.value;
    el.style.setProperty("--p", (el.value - el.min) / (el.max - el.min) * 100 + "%");
    save(); aplicar();
  });
  root.addEventListener("change", e => { if (e.target.dataset.k === "sfx") bang(.3, .15); });
  root.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.classList.contains("x")) return fechar();
    if (b.dataset.aba) aba = b.dataset.aba;
    else if (b.classList.contains("rei")) ABAS[aba][1].forEach(k => c[k] = DEF[k]);
    else {
      const k = b.dataset.k;
      c[k] = typeof DEF[k] === "number" ? +b.dataset.v : b.dataset.v;
      if (k === "graf") c.sombra = c.graf === "Baixo" ? 0 : 1;
    }
    save(); aplicar(); desenhar();
  });
  /* mexer no menu não pode girar a câmera nem atirar */
  for (const ev of ["mousemove", "mousedown"]) root.addEventListener(ev, e => e.stopPropagation());

  const botao = document.createElement("button");
  botao.id = "cfg-abrir"; botao.textContent = "⚙"; botao.title = "Configurações (P)";
  botao.onclick = abrir;
  /* fora do <body>: o lobby esconde tudo que está dentro dele */
  document.documentElement.append(botao, root);
  document.addEventListener("pointerlockchange", () => botao.hidden = !!document.pointerLockElement);

  /* ---------- Controles ---------- */
  addEventListener("mousemove", e => {
    if (!root.hidden) return;
    const base = (e.buttons & 2 ? c.mira : c.geral) / 50;
    Object.defineProperties(e, {
      movementX: { value: e.movementX * base * c.camX / 50 },
      movementY: { value: e.movementY * base * c.camY / 50 * (c.invY ? -1 : 1) }
    });
  }, true);
  addEventListener("keydown", e => {
    if (e.code === "Escape" || (e.code === "KeyP" && !e.repeat && e.target.tagName !== "INPUT")) {
      e.preventDefault(); e.stopImmediatePropagation();
      root.hidden ? abrir() : fechar();
    } else if (!root.hidden) e.stopImmediatePropagation();
  }, true);

  aplicar();
  window.arsenalSettings = { open: abrir, close: fechar, get: () => ({ ...c }) };
})();
