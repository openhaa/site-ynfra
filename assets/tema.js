// Roda antes da página aparecer, para não piscar o tema errado. O escuro é o padrão da marca.
(function () {
  'use strict';
  var raiz = document.documentElement, tema = 'escuro';
  try { if (localStorage.getItem('tema') === 'claro') tema = 'claro'; } catch (e) { /* sem armazenamento, fica o padrão */ }
  raiz.setAttribute('data-tema', tema);
})();
