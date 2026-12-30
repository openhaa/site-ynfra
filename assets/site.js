(function () {
  'use strict';
  // Botão de tema claro e escuro. A escolha fica só neste navegador.
  var raiz = document.documentElement, tema = document.querySelector('.tema'), barra = document.querySelector('meta[name=theme-color]');
  var corEscura = barra.content;
  function aplicarTema(nome) {
    raiz.setAttribute('data-tema', nome);
    barra.content = nome === 'claro' ? '#FFFFFF' : corEscura;
    tema.setAttribute('aria-label', nome === 'claro' ? 'Mudar para o tema escuro' : 'Mudar para o tema claro');
    tema.title = tema.getAttribute('aria-label');
  }
  aplicarTema(raiz.getAttribute('data-tema') || 'escuro');
  tema.addEventListener('click', function () {
    var nome = raiz.getAttribute('data-tema') === 'claro' ? 'escuro' : 'claro';
    aplicarTema(nome);
    try { localStorage.setItem('tema', nome); } catch (e) { /* vale só nesta página */ }
  });

  var botao = document.querySelector('.menu-botao'), menu = document.getElementById('menu');
  function abrir(sim) {
    menu.classList.toggle('aberto', sim);
    botao.setAttribute('aria-expanded', String(sim));
    botao.setAttribute('aria-label', sim ? 'Fechar menu' : 'Abrir menu');
  }
  botao.addEventListener('click', function () { abrir(botao.getAttribute('aria-expanded') !== 'true'); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) abrir(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('aberto')) { abrir(false); botao.focus(); }
  });

  // Marca no menu a seção que está na tela.
  var links = {};
  menu.querySelectorAll('a[href^="#"]').forEach(function (a) { links[a.hash.slice(1)] = a; });
  if ('IntersectionObserver' in window && Object.keys(links).length) {
    var obs = new IntersectionObserver(function (itens) {
      itens.forEach(function (i) {
        if (!i.isIntersecting) return;
        Object.keys(links).forEach(function (id) { links[id].removeAttribute('aria-current'); });
        links[i.target.id].setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-35% 0px -60% 0px' });
    Object.keys(links).forEach(function (id) { var s = document.getElementById(id); if (s) obs.observe(s); });
  }

  // Formulário: monta a mensagem e abre no e-mail ou no WhatsApp do visitante. Nada é gravado aqui.
  var form = document.getElementById('formulario');
  if (!form) return;
  var EMAIL = 'comercial@ynfra.pro', ZAP = '5511989127936';
  var campos = Array.prototype.slice.call(form.querySelectorAll('input,textarea'));
  form.noValidate = true;
  function erro(c) {
    var v = c.value.trim();
    if (!v) return 'Preencha este campo.';
    if (c.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Confira o e-mail. Exemplo: nome@empresa.com.br';
    if (c.type === 'tel' && v.replace(/\D/g, '').length < 10) return 'Informe o telefone com DDD. Exemplo: 11 98912-7936';
    return '';
  }
  function mostrar(c) {
    var msg = erro(c), p = document.getElementById(c.id + '-erro');
    p.textContent = msg; p.hidden = !msg;
    if (msg) { c.setAttribute('aria-invalid', 'true'); c.setAttribute('aria-describedby', p.id); }
    else { c.removeAttribute('aria-invalid'); c.removeAttribute('aria-describedby'); }
    return !msg;
  }
  campos.forEach(function (c) {
    c.addEventListener('input', function () { if (c.hasAttribute('aria-invalid')) mostrar(c); });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ruins = campos.filter(function (c) { return !mostrar(c); });
    if (ruins.length) { ruins[0].focus(); return; }
    var texto = campos.map(function (c) { return c.name + ': ' + c.value.trim(); }).join('\n');
    var zap = e.submitter && e.submitter.value === 'whatsapp', r = form.querySelector('.retorno');
    if (zap) {
      window.open('https://wa.me/' + ZAP + '?text=' + encodeURIComponent('Olá! Vim pelo site ynfra.pro.\n\n' + texto), '_blank', 'noopener');
      r.textContent = 'Abrimos o WhatsApp com a mensagem pronta. Toque em enviar por lá para concluir.';
    } else {
      window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Contato pelo site: ' + document.getElementById('empresa').value.trim()) + '&body=' + encodeURIComponent(texto.replace(/\n/g, '\r\n'));
      r.textContent = 'Abrimos seu programa de e-mail com a mensagem pronta. Envie por lá para concluir. Se nada abriu, use o botão do WhatsApp ou escreva para ' + EMAIL + '.';
    }
    r.hidden = false;
  });
})();
