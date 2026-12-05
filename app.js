// App Web Útil — organizador pessoal
// Sem dependências externas. Os dados ficam apenas no localStorage do navegador.
// Chaves: app-web-util:tarefas:v1 e app-web-util:notas:v1

(function () {
  'use strict';

  var CHAVE_TAREFAS = 'app-web-util:tarefas:v1';
  var CHAVE_NOTAS = 'app-web-util:notas:v1';
  var CIRCUNFERENCIA = 226.2; // 2 * PI * 36 (raio do anel SVG)

  // ---------- Utilidades de data (horário local) ----------
  function hojeISO() {
    var d = new Date();
    return isoLocal(d);
  }

  function isoLocal(d) {
    var ano = d.getFullYear();
    var mes = String(d.getMonth() + 1).padStart(2, '0');
    var dia = String(d.getDate()).padStart(2, '0');
    return ano + '-' + mes + '-' + dia;
  }

  function somarDias(iso, dias) {
    var partes = iso.split('-').map(Number);
    var d = new Date(partes[0], partes[1] - 1, partes[2]);
    d.setDate(d.getDate() + dias);
    return isoLocal(d);
  }

  function formatarData(iso) {
    if (!iso) return 'Sem prazo';
    var hoje = hojeISO();
    var amanha = somarDias(hoje, 1);
    if (iso === hoje) return 'Hoje';
    if (iso === amanha) return 'Amanhã';
    var partes = iso.split('-').map(Number);
    return new Date(partes[0], partes[1] - 1, partes[2])
      .toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  function formatarDataHora(timestamp) {
    return new Date(timestamp).toLocaleString('pt-BR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  }

  function gerarId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function escapar(texto) {
    return String(texto == null ? '' : texto)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // ---------- Estado ----------
  var tarefas = carregar(CHAVE_TAREFAS);
  var notas = carregar(CHAVE_NOTAS);

  function carregar(chave) {
    try {
      var bruto = localStorage.getItem(chave);
      var valor = bruto ? JSON.parse(bruto) : [];
      return Array.isArray(valor) ? valor : [];
    } catch (e) {
      return [];
    }
  }

  function salvar() {
    try {
      localStorage.setItem(CHAVE_TAREFAS, JSON.stringify(tarefas));
      localStorage.setItem(CHAVE_NOTAS, JSON.stringify(notas));
    } catch (e) {
      // localStorage cheio ou indisponível: o app continua em memória nesta sessão.
    }
  }

  // ---------- Elementos ----------
  var $ = function (id) { return document.getElementById(id); };

  var formTarefa = $('formTarefa');
  var formNota = $('formNota');
  var prazoTipo = $('prazoTipo');
  var campoData = $('campoData');
  var prazoData = $('prazoData');
  var gruposEl = $('gruposTarefas');
  var listaNotasEl = $('listaNotas');

  // ---------- Abas ----------
  document.querySelectorAll('.aba').forEach(function (botao) {
    botao.addEventListener('click', function () {
      document.querySelectorAll('.aba').forEach(function (b) {
        b.classList.remove('ativa');
        b.removeAttribute('aria-current');
      });
      botao.classList.add('ativa');
      botao.setAttribute('aria-current', 'page');
      var aba = botao.getAttribute('data-aba');
      $('secaoTarefas').hidden = aba !== 'tarefas';
      $('secaoNotas').hidden = aba !== 'notas';
    });
  });

  // ---------- Prazo: mostrar o campo de data só quando necessário ----------
  prazoTipo.addEventListener('change', function () {
    var mostrar = prazoTipo.value === 'data';
    campoData.classList.toggle('oculto', !mostrar);
    prazoData.required = mostrar;
    if (mostrar && !prazoData.value) prazoData.value = hojeISO();
  });

  // ---------- Tarefas: criar ----------
  formTarefa.addEventListener('submit', function (evento) {
    evento.preventDefault();

    var titulo = $('titulo').value.trim();
    if (!titulo) return;

    var prazo = null;
    if (prazoTipo.value === 'hoje') prazo = hojeISO();
    else if (prazoTipo.value === 'amanha') prazo = somarDias(hojeISO(), 1);
    else if (prazoTipo.value === 'data') prazo = prazoData.value || null;

    tarefas.unshift({
      id: gerarId(),
      titulo: titulo,
      prazo: prazo,
      categoria: $('categoria').value,
      prioridade: $('prioridade').value,
      detalhes: $('detalhes').value.trim(),
      concluida: false,
      criadoEm: Date.now()
    });

    salvar();
    formTarefa.reset();
    campoData.classList.add('oculto');
    prazoData.required = false;
    renderizar();
    $('titulo').focus();
  });

  // ---------- Notas: criar ----------
  formNota.addEventListener('submit', function (evento) {
    evento.preventDefault();
    var texto = $('textoNota').value.trim();
    if (!texto) return;

    notas.unshift({ id: gerarId(), texto: texto, criadoEm: Date.now() });
    salvar();
    formNota.reset();
    renderizarNotas();
    $('textoNota').focus();
  });

  // ---------- Filtros / busca ----------
  ['busca', 'filtroCategoria', 'filtroPrioridade', 'filtroStatus'].forEach(function (id) {
    $(id).addEventListener('input', renderizarTarefas);
    $(id).addEventListener('change', renderizarTarefas);
  });

  function tarefasFiltradas() {
    var busca = $('busca').value.trim().toLowerCase();
    var categoria = $('filtroCategoria').value;
    var prioridade = $('filtroPrioridade').value;
    var status = $('filtroStatus').value;

    return tarefas.filter(function (t) {
      if (categoria && t.categoria !== categoria) return false;
      if (prioridade && t.prioridade !== prioridade) return false;
      if (status === 'pendente' && t.concluida) return false;
      if (status === 'concluida' && !t.concluida) return false;
      if (busca) {
        var alvo = (t.titulo + ' ' + (t.detalhes || '')).toLowerCase();
        if (alvo.indexOf(busca) === -1) return false;
      }
      return true;
    });
  }

  // ---------- Render: tarefas ----------
  function grupoDe(tarefa) {
    if (tarefa.concluida) return 'concluidas';
    if (!tarefa.prazo) return 'sem-prazo';
    var hoje = hojeISO();
    if (tarefa.prazo < hoje) return 'atrasadas';
    if (tarefa.prazo === hoje) return 'hoje';
    return 'proximas';
  }

  var ROTULOS_GRUPO = {
    'atrasadas': 'Atrasadas',
    'hoje': 'Para hoje',
    'proximas': 'Próximas',
    'sem-prazo': 'Sem prazo',
    'concluidas': 'Concluídas'
  };
  var ORDEM_GRUPO = ['atrasadas', 'hoje', 'proximas', 'sem-prazo', 'concluidas'];

  function htmlTarefa(tarefa) {
    var atrasada = grupoDe(tarefa) === 'atrasadas';
    var classes = 'tarefa' + (tarefa.concluida ? ' concluida' : '') + (atrasada ? ' atrasada' : '');
    var detalhes = tarefa.detalhes
      ? '<p class="tarefa-detalhes">' + escapar(tarefa.detalhes) + '</p>'
      : '';

    return '<article class="' + classes + '" data-id="' + escapar(tarefa.id) + '">' +
      '<div class="tarefa-conteudo">' +
        '<div class="tarefa-titulo">' + escapar(tarefa.titulo) + '</div>' +
        '<div class="tarefa-meta">' +
          '<span class="etiqueta">' + escapar(formatarData(tarefa.prazo)) + '</span>' +
          (atrasada ? '<span class="etiqueta atrasada">Atrasada</span>' : '') +
          '<span class="etiqueta">' + escapar(tarefa.categoria) + '</span>' +
          '<span class="etiqueta ' + tarefa.prioridade.toLowerCase() + '">' + escapar(tarefa.prioridade) + '</span>' +
        '</div>' +
        detalhes +
      '</div>' +
      '<div class="tarefa-acoes">' +
        '<button type="button" class="botao botao-pequeno botao-concluir" data-acao="alternar">' +
          (tarefa.concluida ? 'Desfazer' : 'Concluir') +
        '</button>' +
        '<button type="button" class="botao botao-pequeno botao-excluir" data-acao="excluir">Excluir</button>' +
      '</div>' +
    '</article>';
  }

  function renderizarTarefas() {
    var filtradas = tarefasFiltradas();
    var hoje = hojeISO();

    // Resumo
    var pendentes = tarefas.filter(function (t) { return !t.concluida; }).length;
    var concluidas = tarefas.length - pendentes;
    $('resumoTarefas').textContent = tarefas.length === 0
      ? ''
      : tarefas.length + ' tarefa(s) · ' + pendentes + ' pendente(s) · ' + concluidas + ' concluída(s)';

    $('mensagemVazia').hidden = tarefas.length !== 0;
    $('mensagemSemResultado').hidden = !(tarefas.length > 0 && filtradas.length === 0);

    // Agrupar e ordenar dentro de cada grupo: prazo, depois prioridade, depois criação.
    var pesoPrioridade = { 'Alta': 0, 'Média': 1, 'Baixa': 2 };
    var porGrupo = {};
    ORDEM_GRUPO.forEach(function (g) { porGrupo[g] = []; });
    filtradas.forEach(function (t) { porGrupo[grupoDe(t)].push(t); });
    Object.keys(porGrupo).forEach(function (g) {
      porGrupo[g].sort(function (a, b) {
        var pa = a.prazo || '9999-99-99';
        var pb = b.prazo || '9999-99-99';
        if (pa !== pb) return pa < pb ? -1 : 1;
        if (pesoPrioridade[a.prioridade] !== pesoPrioridade[b.prioridade]) {
          return pesoPrioridade[a.prioridade] - pesoPrioridade[b.prioridade];
        }
        return b.criadoEm - a.criadoEm;
      });
    });

    var html = '';
    ORDEM_GRUPO.forEach(function (g) {
      if (porGrupo[g].length === 0) return;
      html += '<section class="grupo"><h3>' + ROTULOS_GRUPO[g] +
        ' <span class="total">(' + porGrupo[g].length + ')</span></h3>' +
        porGrupo[g].map(htmlTarefa).join('') + '</section>';
    });
    gruposEl.innerHTML = html;

    renderizarProgresso(hoje);
  }

  function renderizarProgresso(hoje) {
    var deHoje = tarefas.filter(function (t) { return t.prazo === hoje; });
    var feitas = deHoje.filter(function (t) { return t.concluida; }).length;
    var total = deHoje.length;
    var percentual = total === 0 ? 0 : Math.round((feitas / total) * 100);

    $('anelValor').style.strokeDashoffset = String(CIRCUNFERENCIA * (1 - percentual / 100));
    $('progressoPercentual').textContent = percentual + '%';
    $('progressoDetalhe').textContent = feitas + ' de ' + total + ' de hoje';
  }

  // Ações das tarefas (delegação de eventos: os botões são recriados a cada render).
  gruposEl.addEventListener('click', function (evento) {
    var botao = evento.target.closest('button[data-acao]');
    if (!botao) return;
    var artigo = evento.target.closest('.tarefa');
    if (!artigo) return;
    var id = artigo.getAttribute('data-id');
    var tarefa = tarefas.find(function (t) { return t.id === id; });
    if (!tarefa) return;

    if (botao.getAttribute('data-acao') === 'alternar') {
      tarefa.concluida = !tarefa.concluida;
    } else if (botao.getAttribute('data-acao') === 'excluir') {
      if (!window.confirm('Excluir a tarefa "' + tarefa.titulo + '"?')) return;
      tarefas = tarefas.filter(function (t) { return t.id !== id; });
    }
    salvar();
    renderizarTarefas();
  });

  // ---------- Render: notas ----------
  function renderizarNotas() {
    $('contadorNotas').textContent = String(notas.length);
    $('mensagemNotasVazias').hidden = notas.length !== 0;
    listaNotasEl.innerHTML = notas.map(function (nota) {
      return '<li class="nota" data-id="' + escapar(nota.id) + '">' +
        '<div class="nota-conteudo">' + escapar(nota.texto) +
          '<span class="nota-data">' + escapar(formatarDataHora(nota.criadoEm)) + '</span>' +
        '</div>' +
        '<button type="button" class="botao botao-pequeno botao-excluir" data-acao="excluir-nota">Excluir</button>' +
      '</li>';
    }).join('');
  }

  listaNotasEl.addEventListener('click', function (evento) {
    var botao = evento.target.closest('button[data-acao="excluir-nota"]');
    if (!botao) return;
    var item = evento.target.closest('.nota');
    if (!item) return;
    notas = notas.filter(function (n) { return n.id !== item.getAttribute('data-id'); });
    salvar();
    renderizarNotas();
  });

  function renderizar() {
    renderizarTarefas();
    renderizarNotas();
  }

  renderizar();
})();
