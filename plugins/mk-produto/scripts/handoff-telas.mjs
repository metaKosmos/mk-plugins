#!/usr/bin/env node
// Apoio da skill handoff-de-telas. Sem dependências.
//   node handoff-telas.mjs conferir <pasta>            confere o pacote do fluxo
//   node handoff-telas.mjs zip <pasta> <saida.zip>     gera o zip, com pasta interna do mesmo nome
// Exit 0: certo (avisos podem sair). 1: há erro. 2: uso errado.

import { existsSync, readFileSync, readdirSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
import { crc32, deflateRawSync, inflateRawSync } from 'node:zlib';

const [cmd, pastaArg, saida] = process.argv.slice(2);
const uso = () => { console.error('uso: handoff-telas.mjs conferir <pasta> | zip <pasta> <saida.zip>'); process.exit(2); };
if (!['conferir', 'zip'].includes(cmd) || !pastaArg || (cmd === 'zip' && !/\.zip$/i.test(saida ?? ''))) uso();
const pasta = resolve(pastaArg);
if (!existsSync(pasta) || !statSync(pasta).isDirectory()) { console.error(`pasta não encontrada: ${pasta}`); process.exit(2); }

const PULA_PASTA = new Set(['.git', 'node_modules']);
const PULA_ARQUIVO = /^(\.DS_Store|Thumbs\.db)$/i;
// Credencial: pelo nome, pelo conteúdo, e todo arquivo ou pasta oculto fora dos três do git.
const SENSIVEL = /^(.*\.(env|pem|key|p12|pfx|jks|keystore|ppk)|id_(rsa|dsa|ecdsa|ed25519)|credentials?([._-].*)?|credentials?.*\.json|(service[_-]?account|client[_-]?secret).*\.json)$/i;
const OCULTO_LIVRE = /^\.git(ignore|keep|attributes)$/;
const CONTEUDO_SENSIVEL = /-----BEGIN [A-Z ]*PRIVATE KEY-----|"(private_key|client_secret)"\s*:\s*"|\bGOCSPX-[\w-]{10,}|\bAKIA[0-9A-Z]{16}\b|\b(ghp|gho|ghs)_[A-Za-z0-9]{36}\b|\bgithub_pat_\w{40,}|\bxox[abprs]-[\w-]{20,}|\bsk-(ant|proj)-[\w-]{20,}/;
const ehSensivel = (f) => rel(f).split('/').some((x) => x.startsWith('.') && !OCULTO_LIVRE.test(x))
  || SENSIVEL.test(basename(f)) || CONTEUDO_SENSIVEL.test(readFileSync(f, 'latin1'));
function listar(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.isDirectory()) return PULA_PASTA.has(e.name) ? [] : listar(join(dir, e.name));
    return e.isFile() && !PULA_ARQUIVO.test(e.name) ? [join(dir, e.name)] : [];
  });
}
const arquivos = listar(pasta).sort();
const rel = (f) => relative(pasta, f).split(sep).join('/');
const sensiveis = arquivos.filter(ehSensivel).map(rel);

if (cmd === 'conferir') conferir(); else zipar();

function conferir() {
  const erros = [], avisos = [];
  const nomes = new Set(arquivos.map(rel));
  for (const f of ['index.html', 'HANDOFF-fluxo.md', 'README.md']) if (!nomes.has(f)) erros.push(`falta ${f}`);
  if (!nomes.has('jornada.html')) avisos.push('falta jornada.html (dispensável só em fluxo de poucas telas)');
  for (const f of sensiveis) erros.push(`${f}: parece credencial ou arquivo oculto, tire da pasta`);

  const telas = [];
  if (nomes.has('HANDOFF-fluxo.md')) {
    const linhas = readFileSync(join(pasta, 'HANDOFF-fluxo.md'), 'utf8').split(/\r?\n/);
    let colunas = null;
    for (const l of linhas) {
      if (!l.startsWith('|')) { colunas = null; continue; }
      const c = l.replace(/^\||\|\s*$/g, '').split('|').map((x) => x.trim());
      if (/^N[º°o]$/i.test(c[0])) { colunas = c; continue; }
      if (!colunas || !/^\d{2}[a-z]?$/.test(c[0])) continue;
      const campo = (re) => { const i = colunas.findIndex((x) => re.test(x)); return i < 0 ? '' : c[i] ?? ''; };
      telas.push({ n: c[0], nome: campo(/^nome/i), acao: campo(/destino|leva/i), figma: campo(/figma/i) });
    }
    if (!telas.length) erros.push('HANDOFF-fluxo.md: nenhuma tela lida. A tabela precisa da coluna "Nº"');
    const ids = new Set();
    const codigos = new Set();
    for (const t of telas) {
      if (ids.has(t.n)) erros.push(`tela ${t.n}: número repetido`);
      ids.add(t.n);
      const m = t.nome.match(/^(F\d+) · [^·]+ · [^·]+$/);
      if (m) codigos.add(m[1]); else erros.push(`tela ${t.n}: "${t.nome}" não segue "FNN · tela · variação"`);
      if (!t.acao) avisos.push(`tela ${t.n}: sem ação e destino`);
    }
    if (codigos.size > 1) avisos.push(`mais de um código de fluxo nos nomes: ${[...codigos].join(', ')}`);
    for (const t of telas) for (const d of t.acao.match(/(?<![\d.,])\d{2}[a-z]?(?![\d\p{L}])/gu) ?? []) {
      if (!ids.has(d)) avisos.push(`tela ${t.n}: leva à ${d}, que não está na tabela`);
    }
    const semFigma = telas.filter((t) => !/figma\.com/.test(t.figma)).map((t) => t.n);
    if (semFigma.length) avisos.push(`sem link do Figma: ${semFigma.join(', ')}`);
    const falta = linhas.filter((l) => /^\s*- \[ \]/.test(l)).map((l) => l.replace(/^\s*- \[ \]\s*/, ''));
    if (falta.length) avisos.push(`checklist, ainda falta:\n         ${falta.join('\n         ')}`);
  }

  // caminhos locais, textos e dados que pedem atenção
  const emails = new Set();
  for (const f of arquivos.filter((x) => /\.(html|css|js|md)$/i.test(x))) {
    const texto = readFileSync(f, 'utf8');
    if (/\.(html|css)$/i.test(f)) {
      const semScript = texto.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, (s) => s.slice(0, s.indexOf('>') + 1));
      const achados = [...semScript.matchAll(/(?:\b(?:src|href)=["']([^"']+)["'])|url\(\s*["']?([^"')]+)["']?\s*\)/gi)];
      for (const m of achados) {
        const alvo = (m[1] ?? m[2]).split(/[?#]/)[0].trim();
        if (!alvo || /^([a-z][a-z0-9+.-]*:|\/\/)/i.test(alvo) || /[${}]/.test(alvo)) continue;
        if (alvo.startsWith('/')) { erros.push(`${rel(f)}: "${alvo}" é caminho absoluto e não abre fora do servidor`); continue; }
        let caminho = alvo;
        try { caminho = decodeURIComponent(alvo); } catch { /* fica como está */ }
        if (!existsSync(join(dirname(f), caminho))) erros.push(`${rel(f)}: "${alvo}" não existe`);
      }
    }
    if (/\.md$/i.test(f) && texto.includes('\u2014')) avisos.push(`${rel(f)}: tem travessão longo`);
    if (/\.(md|html)$/i.test(f) && /(?<![\w/.-])(MK|Mk) (Platform|Fashion|AI Studio|Shop)/.test(texto)) avisos.push(`${rel(f)}: grafia da marca, o certo é "mK"`);
    if (/[A-Z]:[\\/]Users[\\/]|\/(?:Users|home)\/\w+\//.test(texto)) avisos.push(`${rel(f)}: cita uma pasta pessoal`);
    for (const e of texto.match(/[\w.+-]+@[\w-]+\.[a-z]{2,}(?:\.[a-z]{2,})?/gi) ?? []) emails.add(`${e} (${rel(f)})`);
  }
  if (emails.size) avisos.push(`e-mails, confirme se são fictícios: ${[...emails].join(', ')}`);
  const fotos = arquivos.filter((f) => /\.(jpe?g|png|webp|avif|gif|mp4|webm|mov)$/i.test(f));
  if (fotos.length) avisos.push(`${fotos.length} fotos ou vídeos, confirme o direito de uso antes do repositório`);

  for (const e of [...new Set(erros)]) console.log(`ERRO   ${e}`);
  for (const a of [...new Set(avisos)]) console.log(`aviso  ${a}`);
  console.log(`\n${telas.length} telas, ${arquivos.length} arquivos, ${new Set(erros).size} erro(s), ${new Set(avisos).size} aviso(s)`);
  process.exit(erros.length ? 1 : 0);
}

function zipar() {
  const destino = resolve(saida);
  if (destino.startsWith(pasta + sep)) { console.error('o zip não pode ficar dentro da própria pasta'); process.exit(2); }
  if (sensiveis.length) { console.error(`parece credencial ou arquivo oculto, tire da pasta: ${sensiveis.join(', ')}`); process.exit(1); }
  if (!arquivos.length) { console.error('pasta vazia'); process.exit(1); }
  const raiz = basename(destino).replace(/\.zip$/i, '');
  const partes = [], central = [];
  let pos = 0;
  for (const f of arquivos) {
    const nome = Buffer.from(`${raiz}/${rel(f)}`, 'utf8');
    const dados = readFileSync(f);
    const comp = deflateRawSync(dados, { level: 9 });
    const crc = crc32(dados) >>> 0;
    if (!inflateRawSync(comp).equals(dados)) throw new Error(`falha ao comprimir ${rel(f)}`);
    const d = statSync(f).mtime;
    const hora = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    const dia = (Math.max(0, d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    const h = Buffer.alloc(26); // campos comuns aos dois cabeçalhos; 0x0800: nome em UTF-8
    h.writeUInt16LE(20, 0); h.writeUInt16LE(0x0800, 2); h.writeUInt16LE(8, 4); h.writeUInt16LE(hora, 6); h.writeUInt16LE(dia, 8);
    h.writeUInt32LE(crc, 10); h.writeUInt32LE(comp.length, 14); h.writeUInt32LE(dados.length, 18); h.writeUInt16LE(nome.length, 22);
    const local = Buffer.concat([Buffer.from('504b0304', 'hex'), h, nome, comp]);
    const fim = Buffer.alloc(14); // comentário, disco, atributos (12 bytes zerados) e posição do arquivo
    fim.writeUInt32LE(pos, 10);
    central.push(Buffer.concat([Buffer.from('504b01021400', 'hex'), h, fim, nome]));
    partes.push(local);
    pos += local.length;
  }
  const dir = Buffer.concat(central);
  const eocd = Buffer.alloc(22);
  eocd.write('504b0506', 0, 'hex');
  eocd.writeUInt16LE(arquivos.length, 8); eocd.writeUInt16LE(arquivos.length, 10);
  eocd.writeUInt32LE(dir.length, 12); eocd.writeUInt32LE(pos, 16);
  const tmp = `${destino}.novo`;
  writeFileSync(tmp, Buffer.concat([...partes, dir, eocd]));
  renameSync(tmp, destino);
  console.log(`${destino}\n${arquivos.length} arquivos, ${(statSync(destino).size / 1048576).toFixed(2)} MB, pasta interna ${raiz}/`);
}
