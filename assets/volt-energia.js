/* =====================================================================
   VOLT — CAMADA DE ENERGIA (animações e transições)
   ---------------------------------------------------------------------
   Este arquivo só cuida do MOVIMENTO do site. Textos ficam no index.html
   e cores ficam no topo do arquivo assets/volt-energia.css.

   >>> PARA LIGAR/DESLIGAR UM EFEITO: troque true por false abaixo. <<<
   Não precisa mexer em mais nada deste arquivo.
   ===================================================================== */
const VOLT_EFEITOS = {
  abertura: true,            // Tela de abertura com o raio da VOLT (aparece 1x por visita)
  barraDeProgresso: true,    // Linha vermelha no topo que enche conforme a rolagem
  raioNoTopo: true,          // Faixa de luz que corta a foto principal de tempos em tempos
  parallaxNoTopo: true,      // Foto principal se move mais devagar que a página (profundidade)
  faixaReageARolagem: true,  // Faixa vermelha acelera e muda de sentido ao rolar a página
  menuSomeAoDescer: true,    // Menu do topo se esconde ao descer e volta ao subir
  cursorPersonalizado: true, // Anel vermelho que segue o mouse (só em computador)
  botoesMagneticos: true,    // Botões "puxam" levemente na direção do mouse
  faiscaNasSecoes: true,     // Faísca vermelha que corre no topo de cada seção ao aparecer
  velocidade: 1              // 1 = normal · 0.7 = mais calmo · 1.3 = mais rápido
};

/* ---------------------------------------------------------------------
   EFEITOS POR ELEMENTO (use no index.html, dentro da tag):
     data-efeito="texto"           título entra palavra por palavra
     data-efeito="revelar-imagem"  imagem abre como uma cortina
     data-efeito="tilt"            cartão inclina em 3D seguindo o mouse
     data-efeito="borda-animada"   borda vermelha girando (cartão destaque)
     data-efeito="lista"           itens entram um após o outro
     data-efeito="deslizar"        texto desliza para o lado ao rolar
     data-efeito="parallax"        imagem de fundo com profundidade
   Para mais de um efeito, separe por espaço: data-efeito="tilt revelar-imagem"
   Para remover, apague o data-efeito="..." daquela tag.
   ===================================================================== */

/* ===================== Daqui para baixo é o motor. ===================== */
(() => {
  'use strict';
  const cfg = VOLT_EFEITOS;
  const root = document.documentElement;
  const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (semMovimento) return; // Respeita quem pediu menos movimento no sistema.

  root.classList.add('vz-on');
  root.style.setProperty('--vz-vel', String(Math.max(0.3, Number(cfg.velocidade) || 1)));

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const comEfeito = nome => $$(`[data-efeito~="${nome}"]`);
  const mouseFino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const hero = $('#top > section:first-child');

  /* ---------- 1. Títulos palavra por palavra ---------- */
  const dividirPalavras = el => {
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    el.classList.remove('reveal', 'is-visible');
    let i = 0;
    const percorrer = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(parte => {
            if (!parte) return;
            if (/^\s+$/.test(parte)) { frag.appendChild(document.createTextNode(' ')); return; }
            const palavra = document.createElement('span');
            palavra.className = 'vz-palavra';
            palavra.setAttribute('aria-hidden', 'true');
            const dentro = document.createElement('span');
            dentro.className = 'vz-palavra__in';
            dentro.style.setProperty('--i', i++);
            dentro.textContent = parte;
            palavra.appendChild(dentro);
            frag.appendChild(palavra);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === Node.ELEMENT_NODE && n.tagName !== 'BR') {
          if (/primary-color/.test(n.className)) n.classList.add('vz-destaque');
          percorrer(n);
        }
      });
    };
    percorrer(el);
  };
  comEfeito('texto').forEach(dividirPalavras);

  /* ---------- 2. Tela de abertura ---------- */
  let introAtiva = false;
  const DURACAO_INTRO = 1500 / (Number(cfg.velocidade) || 1);
  const filaPosIntro = [];
  const aposIntro = fn => (introAtiva ? filaPosIntro.push(fn) : fn());
  let jaViu = false;
  try { jaViu = sessionStorage.getItem('volt-abertura') === '1'; } catch (e) { /* navegação privada */ }
  if (cfg.abertura && !jaViu && window.scrollY < 40) {
    introAtiva = true;
    root.classList.add('vz-intro-ativa');
    const intro = document.createElement('div');
    intro.className = 'vz-intro';
    intro.setAttribute('aria-hidden', 'true');
    intro.innerHTML =
      '<div class="vz-intro__marca"><span class="vz-intro__icone"><i class="fa-solid fa-bolt"></i></span>' +
      '<span class="vz-intro__nome">Volt</span></div><span class="vz-intro__cortina"></span>';
    document.body.appendChild(intro);
    const terminar = () => {
      if (!introAtiva) return;
      introAtiva = false;
      try { sessionStorage.setItem('volt-abertura', '1'); } catch (e) { /* ok */ }
      intro.classList.add('is-saindo');
      root.classList.remove('vz-intro-ativa');
      filaPosIntro.splice(0).forEach(fn => fn());
      setTimeout(() => intro.remove(), 900);
    };
    intro.addEventListener('click', terminar);
    setTimeout(terminar, DURACAO_INTRO);
  }

  /* ---------- 3. Aparecer ao rolar (um observador para tudo) ---------- */
  const alvos = new Set([
    ...$$('[data-efeito]'),
    ...$$('.eyebrow'),
    ...(cfg.faiscaNasSecoes ? $$('.sec') : [])
  ]);
  if (cfg.faiscaNasSecoes) $$('.sec').forEach(s => s.classList.add('vz-secao'));
  // Pequeno atraso em cascata entre irmãos que aparecem juntos (ex.: fotos da galeria).
  $$('[data-efeito~="revelar-imagem"]').forEach(el => {
    const irmaos = [...el.parentElement.children].filter(c => c.matches('[data-efeito~="revelar-imagem"]'));
    el.style.setProperty('--vz-atraso', `${(irmaos.indexOf(el) % 3) * 120}ms`);
  });
  comEfeito('lista').forEach(lista => {
    [...lista.children].forEach((item, n) => item.style.setProperty('--vz-atraso', `${n * 110}ms`));
  });
  const observador = new IntersectionObserver(entradas => {
    entradas.forEach(entrada => {
      if (!entrada.isIntersecting) return;
      const el = entrada.target;
      observador.unobserve(el);
      const mostrar = () => el.classList.add('vz-visivel');
      hero && hero.contains(el) ? aposIntro(mostrar) : mostrar();
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
  alvos.forEach(el => observador.observe(el));

  /* ---------- 4. Raio cortando a foto do topo ---------- */
  if (cfg.raioNoTopo && hero) {
    const raio = document.createElement('div');
    raio.className = 'vz-raio';
    raio.setAttribute('aria-hidden', 'true');
    hero.querySelector('.scrim-hero')?.after(raio);
  }

  /* ---------- 5. Barra de progresso ---------- */
  let barra = null;
  if (cfg.barraDeProgresso) {
    barra = document.createElement('div');
    barra.className = 'vz-progresso';
    barra.setAttribute('aria-hidden', 'true');
    document.body.appendChild(barra);
  }

  /* ---------- 6. Faixa (marquee) guiada pela rolagem ---------- */
  const faixa = $('.marquee');
  const trilho = $('.marquee-track');
  let faixaX = 0;
  let faixaSentido = -1;
  if (cfg.faixaReageARolagem && trilho) {
    trilho.style.animation = 'none';
    faixa.classList.add('vz-faixa-viva');
  }

  /* ---------- 7. Cursor personalizado ---------- */
  let cursor = null;
  const mouse = { x: -100, y: -100 };
  const anel = { x: -100, y: -100 };
  if (cfg.cursorPersonalizado && mouseFino) {
    cursor = document.createElement('div');
    cursor.className = 'vz-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    cursor.innerHTML = '<span class="vz-cursor__anel"></span><span class="vz-cursor__ponto"></span>';
    document.body.appendChild(cursor);
    window.addEventListener('pointermove', e => {
      mouse.x = e.clientX; mouse.y = e.clientY;
      cursor.classList.add('is-ativo');
      cursor.classList.toggle('is-sobre', !!e.target.closest('a, button, summary, label, input, textarea, [data-efeito~="tilt"]'));
    }, { passive: true });
    document.addEventListener('pointerleave', () => cursor.classList.remove('is-ativo'));
    window.addEventListener('pointerdown', () => cursor.classList.add('is-clique'));
    window.addEventListener('pointerup', () => cursor.classList.remove('is-clique'));
  }

  /* ---------- 8. Botões magnéticos ---------- */
  if (cfg.botoesMagneticos && mouseFino) {
    $$('.btn-volt, .btn-line').forEach(btn => {
      btn.addEventListener('pointermove', e => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
        const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        btn.style.translate = `${dx * 14}px ${dy * 10}px`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.translate = ''; });
    });
  }

  /* ---------- 9. Cartões 3D ---------- */
  if (mouseFino) {
    comEfeito('tilt').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        card.classList.add('vz-tilt-ativo');
        card.style.transform = `perspective(900px) rotateX(${(0.5 - py) * 9}deg) rotateY(${(px - 0.5) * 11}deg) translate3d(0,-8px,0)`;
        card.style.setProperty('--vz-gx', `${px * 100}%`);
        card.style.setProperty('--vz-gy', `${py * 100}%`);
      });
      card.addEventListener('pointerleave', () => {
        card.classList.remove('vz-tilt-ativo');
        card.style.transform = '';
      });
    });
  }

  /* ---------- 10. Laço principal (rolagem, parallax, faixa, cursor) ---------- */
  const header = $('#site-header');
  const heroImg = hero?.querySelector(':scope > img');
  const heroConteudo = hero?.querySelector('.shell');
  const deslizantes = comEfeito('deslizar');
  const parallaxes = comEfeito('parallax');
  let ultimoY = window.scrollY;
  let velRolagem = 0;
  let ultimoTempo = performance.now();

  const quadro = agora => {
    const dt = Math.min(64, agora - ultimoTempo) || 16;
    ultimoTempo = agora;
    const y = window.scrollY;
    const delta = y - ultimoY;
    ultimoY = y;
    velRolagem += ((delta / dt) * 1000 - velRolagem) * 0.12;
    const alturaTela = window.innerHeight;

    if (barra) {
      const total = document.documentElement.scrollHeight - alturaTela;
      barra.style.transform = `scaleX(${total > 0 ? clamp(y / total, 0, 1) : 0})`;
    }

    if (cfg.menuSomeAoDescer && header && !document.body.classList.contains('drawer-open')) {
      if (y > 420 && delta > 3) header.classList.add('vz-menu-oculto');
      else if (delta < -3 || y < 120) header.classList.remove('vz-menu-oculto');
    }

    if (cfg.parallaxNoTopo && hero && y < hero.offsetHeight * 1.2) {
      const p = clamp(y / hero.offsetHeight, 0, 1);
      if (heroImg) heroImg.style.translate = `0 ${y * 0.32}px`;
      if (heroConteudo) {
        heroConteudo.style.translate = `0 ${y * 0.14}px`;
        heroConteudo.style.opacity = String(1 - p * 0.9);
      }
    }

    if (cfg.faixaReageARolagem && trilho) {
      if (Math.abs(delta) > 1) faixaSentido = delta > 0 ? -1 : 1;
      const metade = trilho.scrollWidth / 2;
      const turbo = 1 + Math.min(Math.abs(velRolagem) / 180, 7);
      faixaX += faixaSentido * 55 * (Number(cfg.velocidade) || 1) * turbo * (dt / 1000);
      if (metade > 0) {
        if (faixaX <= -metade) faixaX += metade;
        if (faixaX > 0) faixaX -= metade;
      }
      trilho.style.transform = `translate3d(${faixaX}px,0,0)`;
      faixa.style.setProperty('--vz-inclinar', `${clamp(-velRolagem / 160, -14, 14)}deg`);
    }

    deslizantes.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > alturaTela) return;
      const p = clamp((alturaTela - r.top) / (alturaTela + r.height), 0, 1);
      el.style.translate = `${(0.5 - p) * 140}px 0`;
    });

    parallaxes.forEach(img => {
      const caixa = img.parentElement.getBoundingClientRect();
      if (caixa.bottom < 0 || caixa.top > alturaTela) return;
      const p = (caixa.top + caixa.height / 2 - alturaTela / 2) / alturaTela;
      img.style.translate = `0 ${p * -70}px`;
    });

    if (cursor) {
      anel.x += (mouse.x - anel.x) * 0.18;
      anel.y += (mouse.y - anel.y) * 0.18;
      cursor.style.setProperty('--x', `${mouse.x}px`);
      cursor.style.setProperty('--y', `${mouse.y}px`);
      cursor.style.setProperty('--ax', `${anel.x}px`);
      cursor.style.setProperty('--ay', `${anel.y}px`);
    }

    requestAnimationFrame(quadro);
  };
  requestAnimationFrame(quadro);
})();
