# App Web Útil

Organizador pessoal em português (pt-BR): tarefas com prazo, categoria e prioridade, anel de progresso do dia e notas rápidas.

Feito para ser simples de usar e fácil de publicar: é só HTML, CSS e JavaScript puros, sem build, sem backend e sem dependências externas obrigatórias.

## O que ele faz

- **Tarefas**
  - Adicionar tarefa com título, prazo (Hoje / Amanhã / escolher data / sem prazo), categoria, prioridade e detalhes
  - Agrupar automaticamente em **Atrasadas, Para hoje, Próximas, Sem prazo e Concluídas**
  - Marcar como feita / desfazer e excluir
  - Anel de progresso do dia (tarefas de hoje concluídas)
  - Busca por título ou detalhes e filtros por categoria, prioridade e status
- **Notas rápidas**
  - Criar, listar e excluir notas com data e hora
- **Privacidade**
  - Tudo fica salvo apenas no navegador, no `localStorage`. Nada é enviado para nenhum servidor.
  - Começa vazio, sem tarefas ou notas inventadas.

## Como usar

1. Abra o arquivo `index.html` no navegador — ou sirva a pasta com qualquer servidor estático.
2. Adicione sua primeira tarefa no formulário **Nova tarefa**.
3. Use a busca e os filtros para encontrar tarefas e alterne para a aba **Notas rápidas** quando quiser guardar uma ideia.

Para rodar localmente com um servidor simples (opcional):

```bash
# Python 3
python3 -m http.server 8000

# Node.js (se tiver o npx instalado)
npx serve .
```

Depois abra `http://localhost:8000` no navegador.

## Estrutura

```
app-web-util/
├── index.html   # Estrutura da página
├── styles.css   # Estilos (responsivo, pensado para celular)
├── app.js       # Lógica: tarefas, notas, filtros e localStorage
├── README.md    # Este arquivo
├── LICENSE      # Licença MIT
└── .gitignore   # Ignora arquivos de sistema/editor
```

## Publicar no GitHub

1. Crie um repositório novo no GitHub (por exemplo, `app-web-util`).
2. No terminal, dentro desta pasta:

```bash
git init
git add .
git commit -m "Primeira versão do App Web Útil"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/app-web-util.git
git push -u origin main
```

3. Para publicar como site, ative o **GitHub Pages** em *Settings → Pages*, escolhendo a branch `main` e a pasta `/ (root)`. O endereço fica algo como `https://SEU-USUARIO.github.io/app-web-util/`.

> Troque `SEU-USUARIO` pelo seu nome de usuário do GitHub.

## Tecnologias

- HTML5, CSS3 e JavaScript puro
- `localStorage` para persistência local
- Nenhuma dependência externa obrigatória

## Licença

MIT — veja o arquivo [LICENSE](LICENSE).
