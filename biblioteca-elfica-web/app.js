/*
 * Biblioteca Élfica — lógica da aplicação em JavaScript puro.
 * Evolução web do sistema de terminal: mesmas regras de negócio,
 * agora com interface, filtros, busca e persistência no localStorage.
 */

"use strict";

/* ===================== Constantes e estado ===================== */

const CHAVES = {
  usuarios: "biblioteca-elfica:usuarios",
  livros: "biblioteca-elfica:livros",
  sessao: "biblioteca-elfica:sessao"
};

const livrosIniciais = [
  { id: 1, titulo: "Dom Casmurro", autor: "Machado de Assis", ano: 1899, genero: "Romance", status: "Disponível", usuario: "", email: "", historico: [] },
  { id: 2, titulo: "Harry Potter e a Pedra Filosofal", autor: "J. K. Rowling", ano: 1997, genero: "Fantasia", status: "Disponível", usuario: "", email: "", historico: [] },
  { id: 3, titulo: "Assim Falava Zaratustra", autor: "Friedrich Nietzsche", ano: 1883, genero: "Filosofia", status: "Disponível", usuario: "", email: "", historico: [] },
  { id: 4, titulo: "O Príncipe", autor: "Nicolau Maquiavel", ano: 1532, genero: "Filosofia Política", status: "Disponível", usuario: "", email: "", historico: [] },
  { id: 5, titulo: "É Assim que Começa", autor: "Colleen Hoover", ano: 2022, genero: "Romance", status: "Disponível", usuario: "", email: "", historico: [] },
  { id: 6, titulo: "Uma Família Feliz", autor: "Raphael Montes", ano: 2024, genero: "Suspense", status: "Disponível", usuario: "", email: "", historico: [] },
  { id: 7, titulo: "O Pequeno Príncipe", autor: "Antoine de Saint-Exupéry", ano: 1943, genero: "Infantojuvenil", status: "Disponível", usuario: "", email: "", historico: [] },
  { id: 8, titulo: "O Diário de Anne Frank", autor: "Anne Frank", ano: 1947, genero: "Biografia", status: "Disponível", usuario: "", email: "", historico: [] }
];

const els = {
  auth: document.getElementById("auth-screen"),
  app: document.getElementById("app-screen"),
  heroStats: document.getElementById("hero-stats"),
  contadorMembros: document.getElementById("contador-membros"),
  listaUsuariosAuth: document.getElementById("lista-usuarios-auth"),
  formLogin: document.getElementById("form-login"),
  loginEmail: document.getElementById("login-email"),
  loginSenha: document.getElementById("login-senha"),
  formCadastro: document.getElementById("form-cadastro"),
  cadNome: document.getElementById("cad-nome"),
  cadIdade: document.getElementById("cad-idade"),
  cadEmail: document.getElementById("cad-email"),
  cadSenha: document.getElementById("cad-senha"),
  cadConfirmar: document.getElementById("cad-confirmar"),
  userChip: document.getElementById("user-chip"),
  btnTrocar: document.getElementById("btn-trocar"),
  btnEncerrar: document.getElementById("btn-encerrar"),
  btnResetar: document.getElementById("btn-resetar"),
  resumo: document.getElementById("resumo"),
  conteudo: document.getElementById("conteudo"),
  dialog: document.getElementById("dialog-reset"),
  dialogConfirmar: document.getElementById("dialog-confirmar"),
  dialogCancelar: document.getElementById("dialog-cancelar"),
  toast: document.getElementById("toast")
};

function clonar(valor) {
  return JSON.parse(JSON.stringify(valor));
}

function carregar(chave, fallback) {
  try {
    const dado = localStorage.getItem(chave);
    return dado === null ? fallback : JSON.parse(dado);
  } catch (erro) {
    console.warn("Não foi possível carregar os dados salvos:", erro);
    return fallback;
  }
}

let usuarios = carregar(CHAVES.usuarios, []);
let livros = carregar(CHAVES.livros, clonar(livrosIniciais));
let usuarioLogado = null;
let visaoAtual = "acervo";
let filtroAtual = "todos";
let termoBusca = "";
let timerToast = null;

const idSessao = carregar(CHAVES.sessao, null);
if (idSessao !== null) {
  usuarioLogado = usuarios.find((usuario) => usuario.id === idSessao) || null;
}

/* ===================== Utilitários ===================== */

function salvarTudo() {
  localStorage.setItem(CHAVES.usuarios, JSON.stringify(usuarios));
  localStorage.setItem(CHAVES.livros, JSON.stringify(livros));
  localStorage.setItem(CHAVES.sessao, JSON.stringify(usuarioLogado ? usuarioLogado.id : null));
}

function escapar(texto) {
  return String(texto).replace(/[&<>"']/g, (caractere) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[caractere]);
}

function mostrarToast(mensagem, tipo = "sucesso") {
  els.toast.textContent = mensagem;
  els.toast.className = "toast visivel " + tipo;
  clearTimeout(timerToast);
  timerToast = setTimeout(() => {
    els.toast.className = "toast";
  }, 3200);
}

function contarLivros() {
  const disponiveis = livros.filter((livro) => livro.status === "Disponível").length;
  return {
    total: livros.length,
    disponiveis: disponiveis,
    emprestados: livros.length - disponiveis
  };
}

/* ===================== Renderização ===================== */

function renderizar() {
  const logado = Boolean(usuarioLogado);

  els.auth.classList.toggle("hidden", logado);
  els.app.classList.toggle("hidden", !logado);
  els.userChip.classList.toggle("hidden", !logado);
  els.btnTrocar.classList.toggle("hidden", !logado);

  if (logado) {
    els.userChip.textContent = `${usuarioLogado.nome} · ${usuarioLogado.emprestimos.length} empréstimo(s)`;
    renderizarResumo();
    renderizarApp();
  } else {
    renderizarAuth();
  }
}

function renderizarAuth() {
  const numeros = contarLivros();

  els.heroStats.innerHTML = `
    <div class="hero-stat"><strong>${numeros.total}</strong><small>livros no acervo</small></div>
    <div class="hero-stat"><strong>${usuarios.length}</strong><small>leitores cadastrados</small></div>
    <div class="hero-stat"><strong>${numeros.disponiveis}</strong><small>prontos para leitura</small></div>
  `;

  els.contadorMembros.textContent = `${usuarios.length} membro(s)`;

  if (usuarios.length === 0) {
    els.listaUsuariosAuth.innerHTML = '<p class="empty">Nenhum usuário cadastrado. Crie sua conta para começar.</p>';
    return;
  }

  els.listaUsuariosAuth.innerHTML = usuarios.map((usuario) => `
    <div class="member">
      <span class="avatar">${escapar(usuario.nome.charAt(0).toUpperCase())}</span>
      <div>
        <strong>${escapar(usuario.nome)}</strong>
        <small>${escapar(usuario.email)} · ${escapar(usuario.idade)} anos</small>
      </div>
    </div>
  `).join("");
}

function renderizarResumo() {
  const numeros = contarLivros();

  els.resumo.innerHTML = `
    <div class="stat-card"><span>Acervo</span><strong>${numeros.total}</strong><small>livros cadastrados</small></div>
    <div class="stat-card"><span>Disponíveis</span><strong>${numeros.disponiveis}</strong><small>prontos para empréstimo</small></div>
    <div class="stat-card"><span>Emprestados</span><strong>${numeros.emprestados}</strong><small>em circulação</small></div>
    <div class="stat-card"><span>Seus livros</span><strong>${usuarioLogado.emprestimos.length}</strong><small>em sua posse</small></div>
  `;
}

function renderizarApp() {
  document.querySelectorAll("#menu-principal .nav-item").forEach((botao) => {
    botao.classList.toggle("active", botao.dataset.view === visaoAtual);
  });

  if (visaoAtual === "acervo") {
    els.conteudo.innerHTML = visaoAcervo();
  } else if (visaoAtual === "disponiveis") {
    els.conteudo.innerHTML = visaoDisponiveis();
  } else if (visaoAtual === "emprestimos") {
    els.conteudo.innerHTML = visaoEmprestimos();
  } else if (visaoAtual === "buscar") {
    els.conteudo.innerHTML = visaoBuscar();
    atualizarResultadosBusca();
  } else if (visaoAtual === "estatisticas") {
    els.conteudo.innerHTML = visaoEstatisticas();
  } else if (visaoAtual === "usuarios") {
    els.conteudo.innerHTML = visaoUsuarios();
  } else if (visaoAtual === "cadastrar") {
    els.conteudo.innerHTML = visaoCadastrar();
  }
}

function cartaoLivro(livro) {
  const disponivel = livro.status === "Disponível";
  const meu = livro.email === usuarioLogado.email;
  const motivo = motivoBloqueio(livro);

  let acao;
  if (meu) {
    acao = `<button class="btn btn-secondary" data-acao="devolver" data-id="${livro.id}" type="button">Devolver</button>`;
  } else if (motivo) {
    acao = `<button class="btn btn-muted" data-acao="bloqueado" data-id="${livro.id}" type="button">Indisponível</button>`;
  } else {
    acao = `<button class="btn btn-primary" data-acao="emprestar" data-id="${livro.id}" type="button">Emprestar</button>`;
  }

  return `
    <article class="book-card">
      <div class="book-top">
        <h3>${escapar(livro.titulo)}</h3>
        <span class="badge ${disponivel ? "disponivel" : "emprestado"}">${disponivel ? "Disponível" : "Emprestado"}</span>
      </div>
      <div class="book-meta">
        <strong>${escapar(livro.autor)}</strong><br>
        ${escapar(livro.ano)} · ${escapar(livro.genero)}<br>
        ${disponivel ? "Aguardando leitor" : "Com " + escapar(livro.usuario)}
      </div>
      <div class="book-footer">
        ${acao}
        ${motivo ? `<span class="hint">${escapar(motivo)}</span>` : ""}
      </div>
    </article>
  `;
}

function motivoBloqueio(livro) {
  if (livro.email === usuarioLogado.email) {
    return null;
  }
  if (livro.status !== "Disponível") {
    return "Livro emprestado por " + livro.usuario;
  }
  if (livro.historico.includes(usuarioLogado.email)) {
    return "Você já emprestou este livro antes";
  }
  if (usuarioLogado.emprestimos.length > 0) {
    return "Você já possui um livro emprestado";
  }
  return null;
}

function visaoAcervo() {
  const filtros = [
    ["todos", "Todos"],
    ["disponiveis", "Disponíveis"],
    ["emprestados", "Emprestados"]
  ];

  const chips = filtros.map(([valor, rotulo]) => `
    <button class="chip ${filtroAtual === valor ? "active" : ""}" data-filtro="${valor}" type="button">${rotulo}</button>
  `).join("");

  let lista = livros;
  if (filtroAtual === "disponiveis") {
    lista = livros.filter((livro) => livro.status === "Disponível");
  } else if (filtroAtual === "emprestados") {
    lista = livros.filter((livro) => livro.status !== "Disponível");
  }

  return `
    <div class="view-head">
      <h2>Acervo completo</h2>
      <p>Escolha um livro para emprestar ou devolver. Cada leitor pode ter até um livro por vez.</p>
    </div>
    <div class="chips">${chips}</div>
    ${lista.length
      ? `<div class="book-grid">${lista.map(cartaoLivro).join("")}</div>`
      : '<p class="empty">Nenhum livro neste filtro no momento.</p>'}
  `;
}

function visaoDisponiveis() {
  const lista = livros.filter((livro) => livro.status === "Disponível");

  return `
    <div class="view-head">
      <h2>Livros disponíveis</h2>
      <p>${lista.length}obra(s) pronta(s) para empréstimo.</p>
    </div>
    ${lista.length
      ? `<div class="book-grid">${lista.map(cartaoLivro).join("")}</div>`
      : '<p class="empty">Nenhum livro disponível no momento. Volte mais tarde!</p>'}
  `;
}

function visaoEmprestimos() {
  const meus = livros.filter((livro) => livro.email === usuarioLogado.email);

  if (meus.length === 0) {
    return `
      <div class="view-head"><h2>Meus empréstimos</h2><p>Acompanhe os livros que estão com você.</p></div>
      <p class="empty">Você não possui livros emprestados. Escolha um no acervo para começar.</p>
    `;
  }

  return `
    <div class="view-head"><h2>Meus empréstimos</h2><p>Acompanhe os livros que estão com você.</p></div>
    <div class="loan-list">
      ${meus.map((livro) => `
        <div class="loan-item">
          <div>
            <strong>${escapar(livro.titulo)}</strong>
            <small>${escapar(livro.autor)} · ${escapar(livro.ano)} · ${escapar(livro.genero)}</small>
          </div>
          <button class="btn btn-secondary" data-acao="devolver" data-id="${livro.id}" type="button">Devolver livro</button>
        </div>
      `).join("")}
    </div>
  `;
}

function visaoBuscar() {
  return `
    <div class="view-head">
      <h2>Buscar por título</h2>
      <p>Digite parte do título para encontrar a obra no acervo.</p>
    </div>
    <label class="search-box">
      <span aria-hidden="true">🔎</span>
      <input id="campo-busca" type="search" placeholder="Ex.: Dom Casmurro, Potter, Príncipe..." value="${escapar(termoBusca)}">
    </label>
    <div id="resultados-busca"></div>
  `;
}

function atualizarResultadosBusca() {
  const alvo = document.getElementById("resultados-busca");
  if (!alvo) return;

  const termo = termoBusca.trim().toLowerCase();

  if (termo === "") {
    alvo.innerHTML = '<p class="empty">Digite um título para buscar no acervo.</p>';
    return;
  }

  const encontrados = livros.filter((livro) => livro.titulo.toLowerCase().includes(termo));

  alvo.innerHTML = encontrados.length
    ? `<p class="results-count">${encontrados.length} livro(s) encontrado(s)</p>
       <div class="book-grid">${encontrados.map(cartaoLivro).join("")}</div>`
    : `<p class="empty">Nenhum livro encontrado com "${escapar(termoBusca)}".</p>`;
}

function visaoEstatisticas() {
  const numeros = contarLivros();
  const taxa = (numeros.total ? (numeros.disponiveis / numeros.total) * 100 : 0).toFixed(1).replace(".", ",");

  return `
    <div class="view-head">
      <h2>Estatísticas da biblioteca</h2>
      <p>Números atualizados a cada operação.</p>
    </div>
    <div class="stats-grid">
      <div class="stat-card"><span>Total de livros</span><strong>${numeros.total}</strong><small>obras no acervo</small></div>
      <div class="stat-card"><span>Disponíveis</span><strong>${numeros.disponiveis}</strong><small>podendo ser emprestados</small></div>
      <div class="stat-card"><span>Emprestados</span><strong>${numeros.emprestados}</strong><small>em circulação</small></div>
      <div class="stat-card"><span>Usuários</span><strong>${usuarios.length}</strong><small>leitores cadastrados</small></div>
      <div class="stat-card"><span>Sessão atual</span><strong style="font-size:1.1rem">${escapar(usuarioLogado.nome)}</strong><small>usuário logado</small></div>
    </div>
    <div class="card progress-card">
      <h3>Taxa de disponibilidade</h3>
      <div class="progress-track"><div class="progress-fill" style="width: ${taxa.replace(",", ".")}%"></div></div>
      <p>${taxa}% do acervo disponível · ${numeros.emprestados} emprestado(s)</p>
    </div>
  `;
}

function visaoUsuarios() {
  if (usuarios.length === 0) {
    return '<p class="empty">Nenhum usuário cadastrado.</p>';
  }

  return `
    <div class="view-head">
      <h2>Usuários cadastrados</h2>
      <p>Senhas não são exibidas por segurança.</p>
    </div>
    <div class="table-wrap">
      <table>
        <thead>
          <tr><th>ID</th><th>Nome</th><th>Idade</th><th>E-mail</th><th>Empréstimos</th></tr>
        </thead>
        <tbody>
          ${usuarios.map((usuario) => `
            <tr>
              <td>${escapar(usuario.id)}</td>
              <td>${escapar(usuario.nome)}</td>
              <td>${escapar(usuario.idade)}</td>
              <td>${escapar(usuario.email)}</td>
              <td>${usuario.emprestimos.length}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function visaoCadastrar() {
  const anoAtual = new Date().getFullYear();

  return `
    <div class="view-head">
      <h2>Cadastrar novo livro</h2>
      <p>O livro entra no acervo como disponível e recebe o próximo número da lista.</p>
    </div>
    <form id="form-livro" class="card form-card form-livro" autocomplete="off">
      <span class="card-icon">📖</span>
      <h2>Dados da obra</h2>
      <p class="card-subtitle">Preencha as informações e clique em adicionar.</p>

      <label for="livro-titulo">Título</label>
      <input id="livro-titulo" type="text" placeholder="Ex.: Memórias Póstumas de Brás Cubas" required>

      <label for="livro-autor">Autor</label>
      <input id="livro-autor" type="text" placeholder="Ex.: Machado de Assis" required>

      <div class="form-row">
        <div>
          <label for="livro-ano">Ano de publicação</label>
          <input id="livro-ano" type="number" min="1" max="${anoAtual}" placeholder="1881" required>
        </div>
        <div>
          <label for="livro-genero">Gênero</label>
          <input id="livro-genero" type="text" placeholder="Ex.: Romance" required>
        </div>
      </div>

      <button class="btn btn-primary full" type="submit">Adicionar ao acervo</button>
    </form>
  `;
}

/* ===================== Regras de negócio ===================== */

function adicionarLivro(formulario) {
  const titulo = formulario.querySelector("#livro-titulo").value.trim();
  const autor = formulario.querySelector("#livro-autor").value.trim();
  const ano = Number(formulario.querySelector("#livro-ano").value);
  const genero = formulario.querySelector("#livro-genero").value.trim();
  const anoAtual = new Date().getFullYear();

  if (!titulo || !autor || !genero) {
    mostrarToast("Título, autor e gênero são obrigatórios!", "erro");
    return;
  }

  if (!Number.isInteger(ano) || ano <= 0 || ano > anoAtual) {
    mostrarToast("Ano inválido! Informe um ano entre 1 e " + anoAtual + ".", "erro");
    return;
  }

  if (livros.some((livro) => livro.titulo.toLowerCase() === titulo.toLowerCase())) {
    mostrarToast("Esse título já está no acervo!", "erro");
    return;
  }

  const proximoId = livros.reduce((maior, livro) => Math.max(maior, livro.id), 0) + 1;

  livros.push({
    id: proximoId,
    titulo: titulo,
    autor: autor,
    ano: ano,
    genero: genero,
    status: "Disponível",
    usuario: "",
    email: "",
    historico: []
  });

  formulario.reset();
  visaoAtual = "acervo";
  filtroAtual = "todos";
  salvarTudo();
  renderizar();
  mostrarToast(`"${titulo}" adicionado ao acervo!`);
}

function emprestar(id) {
  const livro = livros.find((item) => item.id === id);
  if (!livro) return;

  const motivo = motivoBloqueio(livro);
  if (motivo) {
    mostrarToast(motivo, "erro");
    return;
  }

  livro.status = "Emprestado";
  livro.usuario = usuarioLogado.nome;
  livro.email = usuarioLogado.email;
  livro.historico.push(usuarioLogado.email);
  usuarioLogado.emprestimos.push(livro.titulo);

  salvarTudo();
  renderizar();
  mostrarToast(`"${livro.titulo}" emprestado com sucesso!`);
}

function devolver(id) {
  const livro = livros.find((item) => item.id === id);
  if (!livro) return;

  if (livro.email !== usuarioLogado.email) {
    mostrarToast("Esse livro não está com você.", "erro");
    return;
  }

  livro.status = "Disponível";
  livro.usuario = "";
  livro.email = "";

  const posicao = usuarioLogado.emprestimos.indexOf(livro.titulo);
  if (posicao !== -1) {
    usuarioLogado.emprestimos.splice(posicao, 1);
  }

  salvarTudo();
  renderizar();
  mostrarToast(`"${livro.titulo}" devolvido com sucesso!`);
}

/* ===================== Eventos ===================== */

els.formLogin.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const email = els.loginEmail.value.trim();
  const senha = els.loginSenha.value;

  const encontrado = usuarios.find((usuario) =>
    usuario.email.toLowerCase() === email.toLowerCase() && usuario.senha === senha
  );

  if (!encontrado) {
    mostrarToast("E-mail ou senha inválidos!", "erro");
    return;
  }

  usuarioLogado = encontrado;
  visaoAtual = "acervo";
  filtroAtual = "todos";
  els.formLogin.reset();
  salvarTudo();
  renderizar();
  mostrarToast(`Bem-vindo(a), ${encontrado.nome}!`);
});

els.formCadastro.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const nome = els.cadNome.value.trim();
  const idade = Number(els.cadIdade.value);
  const email = els.cadEmail.value.trim();
  const senha = els.cadSenha.value;
  const confirmar = els.cadConfirmar.value;

  if (!nome || !email) {
    mostrarToast("Nome e e-mail são obrigatórios!", "erro");
    return;
  }

  if (!Number.isInteger(idade) || idade <= 0) {
    mostrarToast("Idade inválida! Informe um número maior que zero.", "erro");
    return;
  }

  if (usuarios.some((usuario) => usuario.email.toLowerCase() === email.toLowerCase())) {
    mostrarToast("Este e-mail já está cadastrado!", "erro");
    return;
  }

  if (!senha || senha !== confirmar) {
    mostrarToast("As senhas não conferem!", "erro");
    return;
  }

  const proximoId = usuarios.reduce((maior, usuario) => Math.max(maior, usuario.id), 0) + 1;

  usuarios.push({
    id: proximoId,
    nome: nome,
    idade: idade,
    email: email,
    senha: senha,
    emprestimos: []
  });

  els.formCadastro.reset();
  els.loginEmail.value = email;
  salvarTudo();
  renderizar();
  mostrarToast("Usuário cadastrado! Faça login para acessar o sistema.");
});

document.addEventListener("submit", (evento) => {
  if (evento.target.id === "form-livro") {
    evento.preventDefault();
    adicionarLivro(evento.target);
  }
});

document.addEventListener("click", (evento) => {
  const alvo = evento.target.closest("[data-view], [data-filtro], [data-acao]");
  if (!alvo) return;

  if (alvo.dataset.view) {
    visaoAtual = alvo.dataset.view;
    renderizarApp();
    return;
  }

  if (alvo.dataset.filtro) {
    filtroAtual = alvo.dataset.filtro;
    renderizarApp();
    return;
  }

  if (alvo.dataset.acao) {
    const id = Number(alvo.dataset.id);

    if (alvo.dataset.acao === "emprestar") emprestar(id);
    if (alvo.dataset.acao === "devolver") devolver(id);
    if (alvo.dataset.acao === "bloqueado") {
      const livro = livros.find((item) => item.id === id);
      mostrarToast(motivoBloqueio(livro) || "Não foi possível emprestar este livro.", "erro");
    }
  }
});

document.addEventListener("input", (evento) => {
  if (evento.target.id === "campo-busca") {
    termoBusca = evento.target.value;
    atualizarResultadosBusca();
  }
});

els.btnTrocar.addEventListener("click", () => {
  usuarioLogado = null;
  visaoAtual = "acervo";
  filtroAtual = "todos";
  termoBusca = "";
  salvarTudo();
  renderizar();
  mostrarToast("Usuário desconectado. Faça login para continuar.");
});

els.btnEncerrar.addEventListener("click", () => {
  usuarioLogado = null;
  visaoAtual = "acervo";
  salvarTudo();
  renderizar();
  mostrarToast("Programa encerrado! Até logo 👋");
});

els.btnResetar.addEventListener("click", () => els.dialog.showModal());
els.dialogCancelar.addEventListener("click", () => els.dialog.close());

els.dialogConfirmar.addEventListener("click", () => {
  usuarios = [];
  livros = clonar(livrosIniciais);
  usuarioLogado = null;
  visaoAtual = "acervo";
  filtroAtual = "todos";
  termoBusca = "";
  els.formCadastro.reset();
  els.formLogin.reset();
  salvarTudo();
  els.dialog.close();
  renderizar();
  mostrarToast("Dados restaurados ao estado original.");
});

/* ===================== Início ===================== */

renderizar();
