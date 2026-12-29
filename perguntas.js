// Perguntas da página. Se mudar aqui, mude também no recebimento.gs (o mesmo bloco está lá).
const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const QUINZENAS = ['1ª quinzena (dia 1 a 15)', '2ª quinzena (dia 16 em diante)'];
const FORM = {
  titulo: 'Fale com a Imediato',
  descricao: 'Conte um problema, uma dúvida ou uma sugestão. Escolha o assunto e o seu registro vai para o setor responsável, que responde em até 2 dias úteis. Leva cerca de 2 minutos. Um assunto por envio.',
  fim: 'Recebemos o seu registro. Se você pediu retorno, vamos falar com você em até 2 dias úteis.',
  inicio: [
    { k: 'nome', t: 'texto', q: 'Nome completo', req: true },
    { k: 'placa', t: 'texto', q: 'Placa do veículo', ajuda: 'Confira no documento do veículo: 7 letras e números. Exemplo: ABC1D23', req: true, regra: '^\\s*[A-Za-z]{3}[- ]?[0-9][A-Za-z0-9][0-9]{2}\\s*$', erro: 'Confira a placa: são 7 letras e números.' },
    { k: 'operacao', t: 'opcao', q: 'Em qual operação você roda?', o: ['XD - Cross', 'FF - Full', 'LM - Last'], req: true },
    { k: 'tipo', t: 'opcao', q: 'O que você quer registrar?', o: ['Tive um problema', 'Reclamação', 'Dúvida', 'Sugestão'], req: true },
    { k: 'assunto', t: 'opcao', q: 'Qual é o assunto?', req: true }
  ],
  assuntos: [
    { c: 'Falta de rotas / distribuição', p: [
      { t: 'opcao', q: 'Como estão as suas rotas hoje?', o: ['Estou rodando, mas com frequência abaixo do esperado', 'Sem rota há 1 a 3 dias', 'Sem rota há 4 a 7 dias', 'Sem rota há mais de 7 dias', 'Estou rodando normalmente'], req: true },
      { t: 'opcao', q: 'Você já falou com a escala?', o: ['Sim', 'Não'], req: true }] },
    { c: 'Pagamento (valor, atraso, pedágio)', p: [
      { t: 'opcao', q: 'O que aconteceu com o pagamento?', o: ['Não caiu', 'Veio menor', 'Faltou pedágio', 'Faltou o pagamento do ajudante', 'Pago com o perfil errado', 'Outro'], req: true },
      { t: 'lista', q: 'Mês do pagamento', o: MESES, req: true },
      { t: 'opcao', q: 'Quinzena do pagamento', o: QUINZENAS, req: true },
      { t: 'data', q: 'Data da rota com erro', ajuda: 'Se você já viu no espelho qual rota veio errada.', req: false },
      { t: 'data', q: 'Segunda data, se houver', req: false },
      { t: 'data', q: 'Terceira data, se houver', ajuda: 'Se forem mais de três, escreva as outras no relato da próxima página.', req: false },
      { t: 'arquivo', q: 'Print do espelho ou do pagamento', req: false }] },
    { c: 'Espelho de pagamento', p: [
      { t: 'opcao', q: 'O que aconteceu com o espelho?', o: ['Não chegou', 'Chegou atrasado', 'Não abre', 'Outro'], req: true },
      { t: 'lista', q: 'Mês do espelho', o: MESES, req: true },
      { t: 'opcao', q: 'Quinzena do espelho', o: QUINZENAS, req: true }] },
    { c: 'Valor do frete', p: [
      { t: 'texto', q: 'Quais cidades a rota atende?', req: true },
      { t: 'numero', q: 'Quantos km tem a rota?', ajuda: 'Só o número. Pode ser aproximado.', req: true },
      { t: 'texto', q: 'Qual valor seria justo para essa rota?', ajuda: 'Exemplo: R$ 900', req: true },
      { t: 'arquivo', q: 'Evidência de frete na região', ajuda: 'Se tiver: foto da tabela de fretes ou print de uma proposta por WhatsApp.', req: false }] },
    { c: 'Rota (paradas, km, horário)', p: [
      { t: 'opcao', q: 'Qual foi o problema da rota?', o: ['Muitas paradas', 'Km maior que o previsto', 'Horário', 'Distância até o CD', 'Outro'], req: true },
      { t: 'data', q: 'Em que dia foi a rota?', ajuda: 'Se foi em mais de um dia, escreva as outras datas no relato da próxima página.', req: true }] },
    { c: 'Apoio em outras coletas', p: [
      { t: 'data', q: 'Em que dia foi o apoio?', ajuda: 'Se foi em mais de um dia, escreva as outras datas no relato da próxima página.', req: true },
      { t: 'opcao', q: 'Quantos apoios você fez nessa semana?', o: ['1', '2', '3 ou mais'], req: true }] },
    { c: 'Descarregamento / tempo de coleta', p: [
      { t: 'texto', q: 'Em qual CD ou seller?', req: true },
      { t: 'opcao', q: 'Quanto tempo você esperou?', o: ['Até 2 horas', '2 a 4 horas', 'Mais de 4 horas'], req: true }] },
    { c: 'Monitoramento / comunicação', p: [
      { t: 'opcao', q: 'Por onde você tentou falar?', o: ['WhatsApp', 'Ligação', 'Pessoalmente'], req: true },
      { t: 'datahora', q: 'Em que dia e horário você tentou falar?', ajuda: 'O horário pode ser aproximado. Se foi em mais de um dia, escreva as outras datas no relato da próxima página.', req: true }] },
    { c: 'Cadastro / documentos', p: [
      { t: 'opcao', q: 'O que está travado no cadastro?', o: ['Documento vencido', 'Documento recusado', 'Cadastro em análise há dias', 'Troca de veículo ou placa', 'Troca ou inclusão de motorista', 'Dados errados no cadastro', 'Outro'], req: true }] },
    { c: 'Cartão de pagamento', p: [
      { t: 'opcao', q: 'Qual é o problema com o cartão?', o: ['O cartão não chegou', 'Não consigo desbloquear o cartão', 'Esqueci ou bloqueei a senha', 'Não consigo entrar no aplicativo do cartão', 'Não consigo sacar', 'Não consigo transferir o saldo', 'O saldo não aparece ou está diferente', 'A compra foi recusada', 'Perdi o cartão ou fui roubado', 'O cartão está danificado', 'Outro'], req: true },
      { t: 'data', q: 'Desde quando o problema acontece?', req: true },
      { t: 'arquivo', q: 'Print da mensagem de erro do cartão', ajuda: 'Não envie a senha nem o número completo do cartão.', req: false }] },
    { c: 'Aplicativo', p: [
      { t: 'texto', q: 'O que não funciona no aplicativo?', req: true },
      { t: 'arquivo', q: 'Print da tela do aplicativo', req: false }] },
    { c: 'Conduta de colaborador', sigilo: true, ajuda: 'Corrupção, assédio, discriminação ou fraude: use o Contato Seguro, o canal oficial da companhia, onde você pode denunciar de forma anônima. Acesse https://contatoseguro.com.br/imediatonexway ou ligue grátis para 0800 810 8136, 24 horas por dia. Este formulário não é anônimo: ele leva o seu nome e a sua placa. Se continuar por aqui, o relato vai só para a equipe de Driver Experience, e não para a operação envolvida.', p: [
      { t: 'datahora', q: 'Em que dia e horário aconteceu?', ajuda: 'O horário pode ser aproximado. Se foi em mais de um dia, escreva as outras datas no relato da próxima página.', req: true },
      { t: 'texto', q: 'Onde aconteceu?', ajuda: 'Exemplo: no CD, no seller ou por telefone.', req: true },
      { t: 'texto', q: 'Quem estava envolvido?', ajuda: 'Se não souber o nome, descreva a função.', req: false },
      { t: 'arquivo', midia: true, q: 'Evidência do que aconteceu', ajuda: 'Se tiver: foto, print, PDF, áudio ou vídeo. Só a equipe de Driver Experience vai ver.', req: false }] },
    { c: 'Experiência ruim / falar com a Driver Experience', sigilo: true, ajuda: 'A Driver Experience cuida da sua experiência na Imediato. Conte o que não foi bem, mesmo que não se encaixe nos outros assuntos.', p: [
      { t: 'opcao', q: 'Em que momento foi essa experiência?', o: ['Entrada na Imediato', 'Coleta no seller', 'Durante a rota', 'Descarregamento no CD', 'Atendimento da equipe', 'Quero só conversar com a Driver Experience', 'Outro'], req: true }] },
    { c: 'Outro', p: [
      { t: 'texto', q: 'Resuma o assunto em poucas palavras', req: true }] }
  ],
  final: [
    { k: 'relato', t: 'longo', q: 'Conte o que aconteceu ou qual é a sua sugestão', req: true },
    { k: 'impede', t: 'opcao', q: 'Isso impede você de rodar?', o: ['Sim', 'Não'], req: true },
    { k: 'retorno', t: 'opcao', q: 'Você quer receber um retorno?', o: ['Sim', 'Não'], req: true }
  ],
  contato: { k: 'whats', t: 'texto', q: 'WhatsApp com DDD', ajuda: 'Só números. Exemplo: 16999998888', req: true, regra: '^\\s*\\(?[0-9]{2}\\)?[ -]*9[ -]*[0-9]{4}[ -]*[0-9]{4}\\s*$', erro: 'Confira o número: são 11 dígitos, com DDD e o 9 na frente.' }
};
