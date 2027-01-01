// Leva os dados do cursos.json para capas/, baixar_capas.py e index.html.
// Uso (na raiz do projeto): node .claude/skills/atualizar-cursos/scripts/atualizar.js
const fs = require('fs');

const LIMITE = 8;
const BASE = 'https://img-c.udemycdn.com/course/480x270/';
const SITUACOES = {
  concluido: ['concluido', 'Concluído'],
  em_andamento: ['andamento', 'Em andamento'],
  nao_iniciado: ['andamento', 'Não iniciado'],
};

const ler = (arquivo) => {
  const bruto = fs.readFileSync(arquivo, 'utf8');
  return { texto: bruto.replace(/\r\n/g, '\n'), crlf: bruto.includes('\r\n') };
};
const gravar = (arquivo, texto, original) => {
  const novo = original.crlf ? texto.replace(/\n/g, '\r\n') : texto;
  if (novo === fs.readFileSync(arquivo, 'utf8')) return;
  fs.writeFileSync(arquivo, novo);
  console.log(`atualizado: ${arquivo}`);
};
const escapar = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const virgula = (n) => String(n).replace('.', ',');
const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').split('-').slice(0, 6).join('-');

function cartao(c) {
  const [classe, rotulo] = SITUACOES[c.situacao];
  const duracao = c.horas_video != null ? `${virgula(c.horas_video)}h` : `${c.perguntas} questões`;
  // cursos em rascunho na Udemy não têm página pública
  const link = c.url.includes('/draft/') ? '' :
    `<a href="${escapar(c.url.replace(/learn\/$/, ''))}" class="link" target="_blank" rel="noopener">Ver curso na Udemy</a>`;
  return `          <article class="card" data-categoria="${c.categoria}">
            <img class="miniatura" src="${c.capa}" alt="Capa do curso ${escapar(c.titulo)}">
            <div class="card-corpo">
              <h3>${escapar(c.titulo)}</h3>
              <p class="instrutor">${escapar(c.instrutores.join(', '))}</p>
              <p class="meta">★ ${c.nota.toFixed(1).replace('.', ',')} · ${duracao}</p>
              ${link}
              <div class="situacao">
                <span class="selo ${classe}">${rotulo}</span>
                <span>${c.progresso_percentual}%</span>
              </div>
              <div class="barra"><span style="width: ${c.progresso_percentual}%"></span></div>
            </div>
          </article>`;
}

async function main() {
  const arquivoJson = ['cursos.json', 'cursos_udemy.json'].find((a) => fs.existsSync(a));
  if (!arquivoJson) throw new Error('cursos.json não encontrado: rode na raiz do projeto.');

  const json = ler(arquivoJson);
  const py = ler('baixar_capas.py');
  const html = ler('index.html');
  const dados = JSON.parse(json.texto);
  const cursos = dados.cursos;
  const problemas = [];

  const ids = new Set();
  for (const c of cursos) {
    const nome = c.titulo || `id ${c.id}`;
    const faltam = ['id', 'titulo', 'instrutores', 'nota', 'progresso_percentual', 'situacao', 'url']
      .filter((k) => c[k] == null);
    if (c.horas_video == null && c.perguntas == null) faltam.push('horas_video ou perguntas');
    if (!c.capa && !c.imagem) faltam.push('imagem');
    if (faltam.length) problemas.push(`${nome}: campo ausente (${faltam.join(', ')})`);
    if (c.situacao != null && !SITUACOES[c.situacao]) problemas.push(`${nome}: situacao inválida "${c.situacao}"`);
    if (c.instrutores != null && !Array.isArray(c.instrutores)) problemas.push(`${nome}: instrutores deve ser uma lista`);
    if (c.nota != null && typeof c.nota !== 'number') problemas.push(`${nome}: nota deve ser um número`);
    if (c.imagem && !c.imagem.startsWith(BASE)) problemas.push(`${nome}: imagem deve começar com ${BASE}`);
    if (ids.has(c.id)) problemas.push(`${nome}: id ${c.id} repetido`);
    ids.add(c.id);
  }
  falharSe(problemas);

  // nome da capa: próximo número livre + título
  let numero = Math.max(0, ...cursos.map((c) => Number(/^capas\/(\d+)-/.exec(c.capa || '')?.[1] || 0)));
  for (const c of cursos) {
    if (!c.capa) c.capa = `capas/${String(++numero).padStart(2, '0')}-${slug(c.titulo)}.jpg`;
  }

  const top = [...cursos].sort((a, b) => b.progresso_percentual - a.progresso_percentual
    || (b.ultimo_acesso || '').localeCompare(a.ultimo_acesso || '')).slice(0, LIMITE);

  // categoria: vem do JSON; se faltar, aproveita a do card que já está no site
  for (const m of html.texto.matchAll(/<article class="card" data-categoria="([^"]+)">\s*<img class="miniatura" src="([^"]+)"/g)) {
    const curso = cursos.find((c) => c.capa === m[2]);
    if (curso && !curso.categoria) curso.categoria = m[1];
  }
  const filtros = [...html.texto.matchAll(/data-filtro="([^"]+)"/g)].map((m) => m[1]).filter((f) => f !== 'todos');
  for (const c of top) {
    if (!c.categoria) problemas.push(`${c.titulo}: sem categoria (filtros: ${filtros.join(', ')}; tema: ${c.tema})`);
    else if (!filtros.includes(c.categoria)) problemas.push(`${c.titulo}: categoria "${c.categoria}" não tem botão de filtro no index.html`);
  }

  const reNumeros = /<ul class="numeros">[\s\S]*?<\/ul>/;
  const reGrade = /<div class="grade">[\s\S]*?\n        <\/div>/;
  const reCapas = /(CAPAS = \{\n[\s\S]*?)(\n\})/;
  if (!reNumeros.test(html.texto)) problemas.push('index.html: lista de contadores (ul.numeros) não encontrada');
  if (!reGrade.test(html.texto)) problemas.push('index.html: grade de cursos (div.grade) não encontrada');
  if (!reCapas.test(py.texto)) problemas.push('baixar_capas.py: dicionário CAPAS não encontrado');
  falharSe(problemas);

  fs.mkdirSync('capas', { recursive: true });
  for (const c of cursos) {
    if (fs.existsSync(c.capa)) continue;
    try {
      const resposta = await fetch(c.imagem, { headers: { 'User-Agent': 'Mozilla/5.0' } });
      if (!resposta.ok || !resposta.headers.get('content-type')?.startsWith('image/')) {
        throw new Error(`resposta ${resposta.status} sem imagem`);
      }
      fs.writeFileSync(c.capa, Buffer.from(await resposta.arrayBuffer()));
      console.log(`capa baixada: ${c.capa}`);
    } catch (erro) {
      problemas.push(`${c.titulo}: falha ao baixar a capa (${erro.message})`);
    }
  }
  falharSe(problemas);

  // baixar_capas.py: só acrescenta o que falta
  let novoPy = py.texto;
  for (const c of cursos) {
    const chave = c.capa.replace(/^capas\/|\.jpg$/g, '');
    if (!c.imagem || novoPy.includes(`"${chave}":`)) continue;
    novoPy = novoPy.replace(reCapas, (_, corpo, fim) => `${corpo}\n    "${chave}": "${c.imagem.slice(BASE.length)}",${fim}`);
  }
  novoPy = novoPy.replace(/dos \d+ cursos/, `dos ${cursos.length} cursos`);

  const conta = (s) => top.filter((c) => c.situacao === s).length;
  const horas = virgula(Math.round(top.reduce((t, c) => t + (c.horas_video || 0), 0) * 10) / 10);
  const numeros = `<ul class="numeros">
          <li><strong>${top.length}</strong> cursos</li>
          <li><strong>${conta('concluido')}</strong> concluídos</li>
          <li><strong>${conta('em_andamento')}</strong> em andamento</li>
          <li><strong>${horas}h</strong> de vídeo</li>
        </ul>`;
  const grade = `<div class="grade">\n${top.map(cartao).join('\n\n')}\n        </div>`;

  dados.total = cursos.length;
  gravar(arquivoJson, JSON.stringify(dados, null, 2) + (json.texto.endsWith('\n') ? '\n' : ''), json);
  gravar('baixar_capas.py', novoPy, py);
  gravar('index.html', html.texto.replace(reNumeros, () => numeros).replace(reGrade, () => grade), html);

  console.log(`\n${cursos.length} cursos no JSON. No site:`);
  top.forEach((c, i) => console.log(`${i + 1}. ${c.progresso_percentual}% ${c.titulo}`));
}

function falharSe(problemas) {
  if (!problemas.length) return;
  throw new Error(`nada foi alterado em ${'cursos.json, baixar_capas.py e index.html'}:\n- ${problemas.join('\n- ')}`);
}

main().catch((erro) => {
  console.error(erro.message);
  process.exitCode = 1;
});
