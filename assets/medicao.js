(function () {
  'use strict';
  // Google Analytics e Pixel da Meta. Nada é carregado antes de o visitante aceitar.
  // Nome, e-mail, telefone e mensagem do formulário nunca são enviados ao Google nem à Meta.
  var GA = 'G-LYXGP4DZE3', PIXEL = '1743765977092276', CHAVE = 'cookies', VALIDADE = 365 * 864e5;
  var ativo = { audiencia: false, anuncios: false }, painel = null, voltar = null;

  function ler() {
    try {
      var v = JSON.parse(localStorage.getItem(CHAVE));
      return v && Date.now() - v.data < VALIDADE ? v : null;
    } catch (e) { return null; }
  }
  function script(src) {
    var s = document.createElement('script');
    s.async = true; s.src = src; document.head.appendChild(s);
  }
  function ligarAudiencia() {
    if (ativo.audiencia) return;
    ativo.audiencia = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    window.gtag('js', new Date());
    window.gtag('config', GA, { allow_google_signals: false });
    script('https://www.googletagmanager.com/gtag/js?id=' + GA);
  }
  function ligarAnuncios() {
    if (ativo.anuncios) return;
    ativo.anuncios = true;
    var f = window.fbq = window._fbq = function () { f.callMethod ? f.callMethod.apply(f, arguments) : f.queue.push(arguments); };
    f.push = f; f.loaded = true; f.version = '2.0'; f.queue = [];
    f('set', 'autoConfig', false, PIXEL); // sem leitura automática de botões e campos
    f('init', PIXEL);
    f('track', 'PageView');
    script('https://connect.facebook.net/pt_BR/fbevents.js');
  }
  function apagarCookies(inicio) {
    var partes = location.hostname.split('.');
    document.cookie.split(';').forEach(function (c) {
      var nome = c.split('=')[0].trim();
      if (!inicio.some(function (i) { return nome.indexOf(i) === 0; })) return;
      var fim = nome + '=; path=/; max-age=0';
      document.cookie = fim;
      for (var i = 0; i < partes.length - 1; i++) document.cookie = fim + '; domain=.' + partes.slice(i).join('.');
    });
  }
  function salvar(audiencia, anuncios) {
    try { localStorage.setItem(CHAVE, JSON.stringify({ audiencia: audiencia, anuncios: anuncios, data: Date.now() })); } catch (e) { /* vale só nesta página */ }
    fechar();
    if (!audiencia) apagarCookies(['_ga']);
    if (!anuncios) apagarCookies(['_fbp', '_fbc']);
    // Script já carregado não se desliga sozinho: a página recarrega sem ele.
    if ((ativo.audiencia && !audiencia) || (ativo.anuncios && !anuncios)) { location.reload(); return; }
    if (audiencia) ligarAudiencia();
    if (anuncios) ligarAnuncios();
  }
  function fechar() {
    if (painel) { painel.remove(); painel = null; }
    if (voltar) { voltar.focus(); voltar = null; }
  }
  function abrir(escolher) {
    if (painel) return;
    var atual = ler() || {};
    painel = document.createElement('section');
    painel.className = 'cookies cartao';
    painel.setAttribute('aria-labelledby', 'cookies-titulo');
    painel.innerHTML = '<h2 id="cookies-titulo" tabindex="-1">Podemos usar cookies?</h2>' +
      '<p>Com a sua permissão, usamos o Google Analytics para contar visitas e o Pixel da Meta para medir anúncios. Sem ela, o site funciona igual. <a href="/privacidade">Política de Privacidade</a></p>' +
      '<fieldset hidden><legend class="so-leitor">Escolha os cookies</legend>' +
      '<label><input type="checkbox" name="audiencia"><span><b>Medição de audiência</b> Google Analytics</span></label>' +
      '<label><input type="checkbox" name="anuncios"><span><b>Anúncios</b> Pixel da Meta</span></label></fieldset>' +
      '<div class="acoes"><button class="botao contorno" type="button" data-c="nao">Recusar</button><button class="botao contorno" type="button" data-c="sim">Aceitar</button><button class="botao escolher" type="button" data-c="escolher">Escolher</button></div>';
    var campos = painel.querySelector('fieldset'), a = campos.querySelector('[name=audiencia]'), b = campos.querySelector('[name=anuncios]');
    a.checked = !!atual.audiencia; b.checked = !!atual.anuncios;
    function mostrarCampos() { campos.hidden = false; painel.querySelector('[data-c=escolher]').textContent = 'Salvar escolha'; }
    painel.addEventListener('click', function (e) {
      var c = e.target.closest('[data-c]');
      if (!c) return;
      if (c.dataset.c === 'escolher' && campos.hidden) { mostrarCampos(); a.focus(); return; }
      if (c.dataset.c === 'escolher') salvar(a.checked, b.checked); else salvar(c.dataset.c === 'sim', c.dataset.c === 'sim');
    });
    document.body.insertBefore(painel, document.querySelector('.topo'));
    if (escolher) { mostrarCampos(); painel.querySelector('h2').focus(); }
  }

  function evento(nome, canal, meta) {
    if (ativo.audiencia) window.gtag('event', nome, { canal: canal });
    if (ativo.anuncios) window.fbq('track', meta, { canal: canal });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-cookies]');
    if (b) { voltar = b; abrir(true); return; }
    var l = e.target.closest('a[href]');
    if (!l) return;
    if (l.href.indexOf('https://wa.me/') === 0) evento('contato', 'whatsapp', 'Contact');
    else if (l.protocol === 'tel:') evento('contato', 'telefone', 'Contact');
    else if (l.protocol === 'mailto:') evento('contato', 'email', 'Contact');
  });
  // Conta só envio válido: o site.js marca os campos com erro antes.
  document.addEventListener('submit', function (e) {
    if (e.target.id !== 'formulario' || e.target.querySelector('[aria-invalid=true]')) return;
    evento('generate_lead', e.submitter && e.submitter.value === 'whatsapp' ? 'formulario_whatsapp' : 'formulario_email', 'Lead');
  });

  var escolha = ler();
  if (!escolha) abrir(false);
  else { if (escolha.audiencia) ligarAudiencia(); if (escolha.anuncios) ligarAnuncios(); }
})();
