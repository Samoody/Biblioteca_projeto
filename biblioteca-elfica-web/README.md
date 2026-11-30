<div align="center">

# 📚 Biblioteca Élfica

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/pt-BR/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/pt-BR/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript)
[![Sem dependências](https://img.shields.io/badge/depend%C3%AAncias-0-orange?style=for-the-badge)](https://github.com/)
[![Licença](https://img.shields.io/badge/licen%C3%A7a-MIT-green?style=for-the-badge)](LICENSE)

**Sistema de empréstimo de livros com cadastro de leitores, login, acervo, busca e estatísticas — feito com HTML, CSS e JavaScript puro.**

</div>

---

## ✨ Sobre o projeto

Este projeto é a versão web de um sistema que antes funcionava apenas no terminal com `prompt-sync`.  
A lógica de negócio foi mantida, mas agora tudo acontece em uma interface amigável no navegador: botões, filtros, notificações e dados persistidos entre recarregamentos da página.

> 🎯 **Objetivo:** transformar um exercício de lógica em um projeto de portfólio apresentável, sem frameworks e sem etapa de build.

---

## 🚀 Funcionalidades

- [x] Cadastro de usuários com validação de nome, idade, e-mail único e confirmação de senha
- [x] Login e troca de usuário
- [x] Cadastro de novos livros pela interface (título, autor, ano e gênero)
- [x] Listagem de todos os livros com autor, ano, gênero e status
- [x] Filtros: todos, disponíveis e emprestados
- [x] Empréstimo com regras: limite de 1 livro por leitor e bloqueio de obras já emprestadas antes
- [x] Devolução com atualização do status e da lista de empréstimos do leitor
- [x] Lista de livros disponíveis
- [x] Busca por título (case-insensitive)
- [x] Meus empréstimos
- [x] Estatísticas: total, disponíveis, emprestados, usuários e taxa de disponibilidade
- [x] Lista de usuários cadastrados (sem exibir senhas)
- [x] Persistência automática no `localStorage`
- [x] Resetar dados com confirmação
- [x] Layout responsivo para celular, tablet e desktop

---

## 🛠️ Tecnologias

| Camada | Tecnologia |
|---|---|
| Estrutura | HTML5 semântico |
| Estilo | CSS3 (variáveis, grid, flexbox, animações, `@media`) |
| Lógica | JavaScript ES6+ (DOM, eventos, `localStorage`) |
| Ferramentas | Nenhuma. Sem npm, sem bundler, sem framework. |

---

## ▶️ Como executar

### Opção 1 — abrir direto no navegador

```bash
git clone <url-do-seu-repositorio>
cd biblioteca-elfica-web
```

Abra o arquivo `index.html` com duplo clique.

### Opção 2 — servidor local (recomendado)

```bash
cd biblioteca-elfica-web
python3 -m http.server 5500
```

Acesse: **http://localhost:5500**

> Dica: para publicar no **GitHub Pages**, vá em *Settings → Pages → Deploy from a branch*, selecione `main` / `root` e salve.

---

## 📁 Estrutura de arquivos

```text
biblioteca-elfica-web/
├── index.html    # Estrutura das telas de acesso e do painel
├── styles.css    # Tema visual, responsividade e animações
├── app.js        # Estado, regras de negócio, renderização e eventos
└── README.md     # Esta documentação
```

---

## 🧠 Como funciona

O estado da aplicação vive em três variáveis principais:

| Variável | O que guarda |
|---|---|
| `usuarios` |leitores cadastrados, senhas e empréstimos ativos|
| `livros` | acervo com status, possuidor e histórico de empréstimos |
| `usuarioLogado` | sessão atual (salva pelo `id` no `localStorage`) |

Toda operação segue o fluxo:

```text
evento → validação → mudança no estado → salvarTudo() → renderizar() → toast
```

A renderização é feita por funções que devolvem HTML (`cartaoLivro`, `visaoAcervo`, `visaoEstatisticas`...).  
Os dados vindos de formulários passam por `escapar()` antes de entrarem no DOM, evitando injeção de HTML.

Livros adicionados pela interface recebem o próximo ID automaticamente e também ficam salvos no navegador. O botão **Resetar dados** volta ao acervo inicial de 8 obras.

---

## 🔒 Observação de segurança

As senhas são armazenadas em **texto puro no `localStorage`** apenas porque este é um projeto didático e sem backend.  
Em um sistema real, use hashing (bcrypt/Argon2), autenticação no servidor e HTTPS.

---

## 🔮 Próximos passos

- [ ] Backend com API e banco de dados
- [ ] Hash de senha e tokens de sessão
- [ ] Multa e prazo de devolução
- [ ] Exportar relatório em PDF
- [ ] Testes automatizados com Jest

---

<div align="center">

Feito com ☕, 📚 e um pouco de magia élfica.

</div>
