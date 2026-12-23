/* Boleia: configuração.
   1) Nuvem (Firebase): os três valores são públicos e podem aparecer no site.
      Quem protege os dados são as regras do banco (firestore.rules).
      NUNCA coloque aqui chave secreta nem arquivo de conta de serviço.
      Com os campos vazios, o app funciona só no celular, sem login.
   2) Cobrança: deixe cobranca: false até a hora de vender. Com false, todo mundo tem tudo.
      Para ligar: cobranca: true e os links de pagamento da Hotmart em checkout. */
window.BOLEIA_CONFIG = {
  firebase: { apiKey: 'AIzaSyCVFjYWNKc9sIj8UA-rsPbzqQcUAazU7gw', projeto: 'boleia-518612', googleId: '571105024129-u9klvs2r5gvf1ib56f7r0t2bbb58vdfm.apps.googleusercontent.com' },
  /* Caminho da viagem: serviço aberto e voluntário (termos: poucos acessos, uso extra). '' desliga; o motorista digita os km. */
  rotas: 'https://valhalla1.openstreetmap.de',
  cobranca: false,
  checkout: { anual: '', mensal: '' },
  precos: { anual: 'R$ 179,00', mensal: 'R$ 19,90 por mês' },
  botoesPagamentoNaLoja: true
};

/* preenchido pelo site.json */
window.BOLEIA_CONFIG.site = 'https://boleia.pages.dev/';
window.BOLEIA_CONFIG.contato = "eng.trevis@gmail.com";
window.BOLEIA_CONFIG.mudou = "https://boleia.pages.dev/";
