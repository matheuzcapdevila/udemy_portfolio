---
name: atualizar-cursos
description: Propaga mudanças do arquivo de cursos (cursos.json, também chamado de cursos_udemy.json) para o portfólio - capa em capas/, lista CAPAS do baixar_capas.py, cards e contadores do index.html. Use sempre que o usuário adicionar, remover ou editar um curso no JSON, disser que fez ou comprou um curso novo, que o progresso mudou, ou pedir para atualizar, sincronizar ou regenerar os cursos do site, mesmo sem citar a skill.
---

# Atualizar cursos

O `cursos.json` é a fonte dos dados. O script desta skill leva o conteúdo dele para os outros arquivos, para que nada seja copiado à mão.

## Passos

1. Na raiz do projeto, rode:

   ```bash
   node .claude/skills/atualizar-cursos/scripts/atualizar.js
   ```

   Ele valida os cursos, baixa as capas que faltam, preenche `capa` e `categoria` no JSON, acrescenta as capas novas em `baixar_capas.py` e regera os cards e contadores do `index.html`. Se algo estiver errado, ele lista os problemas e não altera nenhum dos três arquivos.

2. Se o script apontar problemas, resolva e rode de novo:

   - **Campo ausente**: peça o dado ao usuário. Não invente nota, progresso, datas ou URL, porque o site é um portfólio público.
   - **Curso sem `categoria`**: escolha pelo título e `tema` entre os filtros existentes (`dados`, `nuvem`, `office`, `ti`), grave `"categoria": "..."` no curso dentro do JSON e informe a escolha ao usuário.
   - **Nenhum filtro serve** (ex.: desenvolvimento web): proponha um filtro novo e, com o aval do usuário, adicione o `<button class="filtro" data-filtro="...">` no `index.html`.

3. Confira no navegador (Playwright, se disponível): cada filtro mostra só a sua categoria, `Todos` restaura, nenhuma imagem quebrada e, em 375px de largura, não há rolagem horizontal.

4. Responda em português dizendo o que entrou e o que saiu do site.

## Regra de seleção

O site mostra apenas os **8 cursos com maior `progresso_percentual`** (empate: `ultimo_acesso` mais recente). Um curso novo com pouco progresso recebe capa e entra no `baixar_capas.py`, mas não vira card. Diga isso claramente ao usuário, com o percentual do 8º colocado, para ele não achar que a atualização falhou. Se ele quiser outra quantidade, altere `LIMITE` no script.

## Campos de um curso novo

Obrigatórios: `id`, `titulo`, `instrutores` (lista), `nota`, `progresso_percentual`, `situacao` (`concluido`, `em_andamento`, `nao_iniciado`), `url`, `imagem` (URL `https://img-c.udemycdn.com/course/480x270/...`) e `horas_video` ou `perguntas`. Inclua também `ultimo_acesso` (AAAA-MM-DD), que desempata a seleção; pode ficar `null` se o curso nunca foi aberto.

## Atenção

Os cards e os contadores do `index.html` são regerados por inteiro. Ajustes manuais neles se perdem: para mudar o visual dos cards, edite o modelo em `scripts/atualizar.js`. O restante da página não é tocado.
