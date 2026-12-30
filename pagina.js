'use strict';
const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...filhos) => { const e = Object.assign(document.createElement(tag), props); e.append(...filhos); return e; };
const MAX_ARQUIVOS = 3, MAX_PDF = 4 * 1024 * 1024, MAX_MIDIA = 15 * 1024 * 1024, MAX_TOTAL = 18 * 1024 * 1024;
const TODAS = [...FORM.inicio, ...FORM.final, FORM.contato];
const nomeDe = k => TODAS.find(p => p.k === k).q;
const INICIO = FORM.inicio.map(p => p.k === 'assunto' ? { ...p, o: FORM.assuntos.map(a => a.c) } : p);

// A chave do envio só muda em um registro novo: tentar de novo não duplica.
const novo = respostas => ({ passo: 0, r: respostas || {}, arq: {}, id: chave() });
let s = novo();

function chave() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
}
const valor = k => s.r[nomeDe(k)] || '';
const assunto = () => FORM.assuntos.find(a => a.c === valor('assunto'));
function paginas() {
  const a = assunto();
  return [
    { t: FORM.titulo, m: FORM.descricao, p: INICIO },
    { t: a ? a.c : '', m: a && a.ajuda, p: a ? a.p : [] },
    { t: 'Conte para nós', p: FORM.final },
    ...(valor('retorno') === 'Sim' ? [{ t: 'Seu contato', m: 'É por aqui que vamos falar com você.', p: [FORM.contato] }] : [])
  ];
}
const hoje = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
/** O mês atual primeiro e os 11 anteriores depois, com o ano, para ninguém precisar rolar a lista. */
const recentes = () => { const d = new Date(); return MESES.map((m, i) => { const x = new Date(d.getFullYear(), d.getMonth() - i, 1); return { value: MESES[x.getMonth()], textContent: MESES[x.getMonth()] + ' de ' + x.getFullYear() }; }); };
const comLinks = t => t.split(/(https:\/\/\S+|0800 \d{3} \d{4})/).map((x, i) => i % 2
  ? el('a', { href: x[0] === 'h' ? x : 'tel:' + x.replace(/ /g, ''), target: '_blank', rel: 'noopener', textContent: x }) : x);

function erroDe(p) {
  const x = (s.r[p.q] || '').trim();
  if (p.t === 'arquivo') return '';
  if (!x) return p.req ? 'Responda a esta pergunta.' : '';
  if (p.t === 'numero' && !(Number(x.replace(',', '.')) > 0)) return 'Digite só o número.';
  if (p.regra && !new RegExp(p.regra).test(x)) return p.erro;
  if (/^data/.test(p.t) && (x < '2020' || x.slice(0, 10) > hoje())) return 'Confira a data: ela não pode ser no futuro.';
  return '';
}

function campo(p, n, erro) {
  const id = 'c' + s.passo + '-' + n, guardar = x => { s.r[p.q] = x; };
  const rotulo = p.q + (p.req ? '' : ' (opcional)'), bloco = el('fieldset');
  if (p.t === 'opcao') {
    bloco.append(el('legend', { textContent: rotulo }));
    if (p.ajuda) bloco.append(el('small', { textContent: p.ajuda }));
    p.o.forEach((o, j) => bloco.append(el('label', { className: 'op' },
      el('input', { type: 'radio', name: id, id: id + '-' + j, value: o, checked: s.r[p.q] === o, onchange() { guardar(o); } }), o)));
  } else {
    bloco.append(el('label', { className: 'rotulo', htmlFor: id, textContent: rotulo }));
    if (p.ajuda) bloco.append(el('small', { textContent: p.ajuda }));
    let c;
    if (p.t === 'lista') {
      c = el('select', { id, onchange() { guardar(this.value); } }, el('option', { value: '', textContent: 'Escolha' }), ...(p.o === MESES ? recentes() : p.o.map(o => ({ value: o, textContent: o }))).map(o => el('option', o)));
      c.value = s.r[p.q] || '';
    } else if (p.t === 'arquivo') {
      const lista = el('small', { textContent: nomes(p) });
      c = el('input', { type: 'file', accept: 'image/*,application/pdf' + (p.midia ? ',audio/*,video/*,.opus,.m4a' : ''), multiple: true, id, onchange() { anexar(p, this, lista); } });
      bloco.append(el('small', { textContent: 'Até ' + MAX_ARQUIVOS + (p.midia ? ' arquivos. Áudio ou vídeo de até 15 MB cada.' : ' fotos, prints ou PDFs.') }), c, lista);
      return bloco;
    } else {
      c = el(p.t === 'longo' ? 'textarea' : 'input', { id, oninput() { guardar(this.value); }, maxLength: p.t === 'longo' ? 2000 : 200 });
      if (p.t === 'data') { c.type = 'date'; c.max = hoje(); }
      if (p.t === 'datahora') { c.type = 'datetime-local'; c.max = hoje() + 'T23:59'; }
      if (p.t === 'numero') c.inputMode = 'decimal';
      if (p.k === 'whats') { c.type = 'tel'; c.autocomplete = 'tel-national'; }
      if (p.k === 'nome') c.autocomplete = 'name';
      if (p.k === 'placa') { c.autocapitalize = 'characters'; c.autocomplete = 'off'; c.spellcheck = false; }
      c.value = s.r[p.q] || '';
    }
    bloco.append(c);
    if (erro) c.setAttribute('aria-describedby', id + '-e');
  }
  if (erro) bloco.append(el('p', { className: 'erro', id: id + '-e', textContent: erro }));
  return bloco;
}
const nomes = p => (s.arq[p.q] || []).length ? 'Pronto para enviar: ' + s.arq[p.q].map(a => a.nome).join(', ') : '';

async function anexar(p, entrada, lista) {
  const dono = s, prontos = [], falhas = [], escolhidos = [...entrada.files];
  if (!escolhidos.length) return;
  const travar = x => ['segue', 'volta'].forEach(b => { if ($(b)) $(b).disabled = x; });
  travar(true);
  lista.textContent = 'Preparando...';
  for (const f of escolhidos.slice(0, MAX_ARQUIVOS)) {
    try { const a = await preparar(f, p.midia);
      if (prontos.concat(a).reduce((n, x) => n + x.dados.length * 0.75, 0) > MAX_TOTAL) throw new Error('grande');
      prontos.push(a); } catch (e) { falhas.push(f.name); }
  }
  dono.arq[p.q] = prontos;
  const avisos = [nomes(p)];
  if (falhas.length) avisos.push('Não consegui usar: ' + falhas.join(', ') + '. ' + (p.midia ? 'O áudio ou vídeo pode ter até 15 MB, e o PDF até 4 MB. Se o seu for maior, conte no relato que você tem o arquivo.' : 'Envie um print ou um PDF de até 4 MB.'));
  if (escolhidos.length > MAX_ARQUIVOS) avisos.push('Só os ' + MAX_ARQUIVOS + ' primeiros entram.');
  lista.textContent = avisos.filter(Boolean).join(' ');
  travar(false);
}

/** Fotos são reduzidas no celular antes do envio, para gastar menos internet. */
async function preparar(f, midia) {
  if (midia && (/^(audio|video)\//.test(f.type) || /\.(opus|ogg|m4a|mp3|aac|amr|wav|mp4|mov|3gp|webm)$/i.test(f.name))) {
    if (!f.size || f.size > MAX_MIDIA) throw new Error('grande');
    return { nome: f.name, dados: await base64(f) };
  }
  if (f.type === 'application/pdf') {
    if (f.size > MAX_PDF) throw new Error('grande');
    return { nome: f.name, dados: await base64(f) };
  }
  const url = URL.createObjectURL(f);
  try {
    const img = new Image();
    await new Promise((ok, ruim) => { img.onload = ok; img.onerror = ruim; img.src = url; });
    const k = Math.min(1, 1800 / Math.max(img.naturalWidth, img.naturalHeight));
    const tela = el('canvas', { width: Math.max(1, Math.round(img.naturalWidth * k)), height: Math.max(1, Math.round(img.naturalHeight * k)) });
    const c = tela.getContext('2d');
    c.fillStyle = '#fff'; c.fillRect(0, 0, tela.width, tela.height); c.drawImage(img, 0, 0, tela.width, tela.height);
    const menor = await new Promise(ok => tela.toBlob(ok, 'image/jpeg', 0.82));
    return { nome: f.name, dados: await base64(menor) };
  } finally { URL.revokeObjectURL(url); }
}
const base64 = blob => new Promise((ok, ruim) => { const l = new FileReader(); l.onload = () => ok(l.result.split(',')[1]); l.onerror = ruim; l.readAsDataURL(blob); });

function pacote() {
  const respostas = {}, arquivos = {};
  for (const p of paginas().flatMap(x => x.p)) {
    if (p.t === 'arquivo') { if ((s.arq[p.q] || []).length) arquivos[p.q] = s.arq[p.q].map(a => a.dados); }
    else if ((s.r[p.q] || '').trim()) respostas[p.q] = s.r[p.q].trim();
  }
  return { id: s.id, respostas, arquivos };
}

async function enviar() {
  if (!RECEBIMENTO_URL) return { ok: true, protocolo: 'P-TESTE' };
  // Com vídeo, o envio pode levar minutos em internet fraca: 1,5 minuto mais o tempo de mandar 40 KB por segundo.
  const corpo = JSON.stringify(pacote()), corta = new AbortController(), relogio = setTimeout(() => corta.abort(), 90000 + corpo.length / 40);
  try {
    // text/plain evita a consulta prévia do navegador, que o Apps Script não responde.
    const r = await fetch(RECEBIMENTO_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: corpo, signal: corta.signal });
    return await r.json();
  } catch (e) {
    return { ok: false, erro: 'Não deu para confirmar o envio. Confira a internet e toque em Tentar de novo. O registro não vai duplicar.' };
  } finally { clearTimeout(relogio); }
}

async function concluir() {
  const f = $('f');
  f.querySelectorAll('button,input,textarea,select').forEach(b => { b.disabled = true; });
  $('segue').textContent = 'Enviando...';
  if (Object.values(s.arq).flat().reduce((n, a) => n + a.dados.length, 0) > 3e6) {
    const espera = el('p', { className: 'suave espera', textContent: 'O arquivo é grande e pode levar alguns minutos. Não feche esta página.' });
    espera.setAttribute('role', 'status'); f.querySelector('.botoes').after(espera);
  }
  const r = await enviar();
  if (r.ok) return pronto(r);
  desenhar();
  const falha = el('p', { className: 'falha', textContent: r.erro || 'Não foi possível enviar. Tente de novo.' });
  falha.setAttribute('role', 'alert');
  f.querySelector('.botoes').before(falha);
  $('segue').textContent = 'Tentar de novo';
  falha.scrollIntoView({ block: 'center' });
}

function pronto(r) {
  const guardado = {};
  for (const k of ['nome', 'placa', 'operacao']) guardado[nomeDe(k)] = valor(k);
  const pediu = valor('retorno') === 'Sim';
  $('andamento').style.width = '100%';
  $('f').replaceChildren(
    el('h1', { textContent: 'Recebemos o seu registro', tabIndex: -1 }),
    ...(r.protocolo ? [el('p', { className: 'suave', textContent: 'Seu protocolo:' }), el('p', { className: 'protocolo', id: 'protocolo', textContent: r.protocolo })] : []),
    el('p', { textContent: pediu ? 'Vamos falar com você em até 2 dias úteis.' + (r.protocolo ? ' Tire um print desta tela para guardar o número.' : '') : 'Obrigado por contar para nós.' }),
    ...(r.semArquivo ? [el('p', { textContent: 'O texto chegou, mas o arquivo não foi salvo. Guarde o arquivo para mandar se pedirmos.' })] : []),
    el('div', { className: 'botoes' }, el('button', { type: 'button', id: 'outro', textContent: 'Registrar outro assunto', onclick() { s = novo(guardado); desenhar({}, true); } })));
  $('f').querySelector('h1').focus({ preventScroll: true });
  scrollTo(0, 0);
}

/** Página do canal oficial de denúncias. Abre pelo botão abaixo do Continuar e não apaga o que já foi preenchido. */
function denuncia() {
  const d = FORM.denuncia, sair = { target: '_blank', rel: 'noopener' };
  const voltar = () => { desenhar(); $('denuncia').scrollIntoView({ block: 'center' }); $('denuncia').focus({ preventScroll: true }); };
  $('f').replaceChildren(el('h1', { textContent: d.t, tabIndex: -1 }),
    el('section', { className: 'denuncia' }, el('p', { textContent: d.m }), el('ul', {}, ...d.l.map(x => el('li', { textContent: x }))),
      el('a', { href: d.link, textContent: 'Abrir o Contato Seguro', ...sair }), el('a', { href: 'tel:' + d.fone.replace(/ /g, ''), textContent: 'Ligar para ' + d.fone })),
    el('div', { className: 'botoes' }, el('button', { type: 'button', id: 'volta', textContent: 'Voltar', onclick: voltar })));
  scrollTo(0, 0);
  $('f').querySelector('h1').focus({ preventScroll: true });
}

function desenhar(erros = {}, mover) {
  const P = paginas(), pag = P[s.passo], f = $('f');
  const ultima = s.passo > 1 && s.passo === P.length - 1;
  $('andamento').style.width = (s.passo + 1) * 22 + '%';
  const botoes = el('div', { className: 'botoes' });
  if (s.passo) botoes.append(el('button', { type: 'button', id: 'volta', textContent: 'Voltar', onclick() { s.passo--; desenhar({}, true); } }));
  botoes.append(el('button', { className: 'principal', id: 'segue', textContent: ultima ? 'Enviar' : 'Continuar' }));
  f.replaceChildren(el('h1', { textContent: pag.t, tabIndex: -1 }));
  if (pag.m) f.append(el('p', { className: 'suave' }, ...comLinks(pag.m)));
  f.append(...pag.p.map((p, n) => campo(p, n, erros[p.q])), botoes);
  if (!s.passo) f.append(el('button', { type: 'button', id: 'denuncia', className: 'canal', textContent: FORM.denuncia.b, onclick: denuncia }));
  // O botão final muda conforme a pessoa quer ou não retorno.
  if (s.passo === 2) f.onchange = () => { if ($('segue')) $('segue').textContent = valor('retorno') === 'Sim' ? 'Continuar' : 'Enviar'; }; else f.onchange = null;
  if (!mover) return;
  const e = f.querySelector('.erro');
  if (e) { e.parentNode.scrollIntoView({ block: 'center' }); const c = e.parentNode.querySelector('input,textarea,select'); if (c) c.focus({ preventScroll: true }); }
  else { scrollTo(0, 0); f.querySelector('h1').focus({ preventScroll: true }); }
}

$('f').addEventListener('submit', ev => {
  ev.preventDefault();
  if ($('segue').disabled) return;
  const erros = {};
  paginas()[s.passo].p.forEach(p => { const e = erroDe(p); if (e) erros[p.q] = e; });
  if (Object.keys(erros).length) return desenhar(erros, true);
  if (s.passo > 1 && s.passo === paginas().length - 1) return concluir();
  s.passo++;
  desenhar({}, true);
});
$('teste').hidden = !!RECEBIMENTO_URL;
desenhar();
