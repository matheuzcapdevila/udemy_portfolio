# Plano: melhorar as seções do portfólio de cursos Udemy

## Context
A v1 em `C:\Estudos\Claude\Portfolio` (`index.html` + `style.css`) tem a estrutura básica com dados de exemplo. Objetivo: deixar cada seção mais completa mantendo o roxo atual e os cursos escritos manualmente em HTML.

## Decisões do usuário
- Melhorar: hero com foto/resumo, filtro de cursos, habilidades, cards mais ricos.
- Cursos continuam em HTML manual (sem arquivo de dados).
- Visual: manter o roxo atual (tema claro).

## Mudanças

### `index.html`
1. **Hero:** adicionar foto/avatar (placeholder `img/foto.jpg`), nome, cargo e uma faixa de números (total de cursos, horas, certificados), preenchidos à mão.
2. **Cursos:**
   - Barra de filtros acima da grade: botões `Todos`, `Web`, `Dados`, `Design` (categorias editáveis).
   - Cada `<article class="card">` ganha `data-categoria="web"`, miniatura (`<img>`), tags de tecnologias e nota/horas.
3. **Habilidades (nova seção, entre Sobre e Cursos):** lista de "chips" com as skills; adicionar link `Habilidades` no menu.

### `style.css`
- Estilos novos: avatar circular no hero, faixa de números, botões de filtro (estado ativo em roxo `#a435f0`), miniatura do card, tags/chips, seção de habilidades.
- Reutilizar variáveis atuais de cor e o `.grade`/`.card` existentes; adicionar `:root` com as cores para evitar repetição.
- Manter responsivo (já usa `auto-fill`).

### `script.js` (novo, ~15 linhas)
- Filtro sem dados externos: lê `data-categoria` dos cards já presentes no HTML, esconde/mostra conforme o botão clicado. Sem dependências. Carregado com `<script src="script.js" defer>`.

### `img/` (nova pasta)
- Placeholders para foto e miniaturas; o usuário troca pelos arquivos reais.

## Fora do escopo
Tema escuro, arquivo de dados em JS, hospedagem.

## Verificação
- Abrir `index.html` no navegador e conferir cada seção.
- Clicar em cada filtro: só os cards da categoria aparecem; `Todos` restaura.
- Redimensionar para ~375px de largura: sem rolagem horizontal, grade em 1 coluna.
- Conferir que imagens ausentes não quebram o layout (usar `alt` e tamanho fixo via CSS).
