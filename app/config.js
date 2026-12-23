/* Boleia: configuração.
   1) Nuvem (Supabase): cole a "Project URL" e a chave pública ("anon public" ou "Publishable key").
      A chave pública pode aparecer no site: quem protege os dados são as regras do banco (supabase.sql).
      NUNCA coloque aqui a chave "service_role" / "Secret key".
      Com os dois campos vazios, o app funciona só no celular, sem login.
   2) Cobrança: deixe cobranca: false até a hora de vender. Com false, todo mundo tem tudo.
      Para ligar: cobranca: true e os links de pagamento da Hotmart em checkout. */
window.BOLEIA_CONFIG = {
  supabaseUrl: '',
  supabaseKey: '',
  cobranca: false,
  checkout: { anual: '', mensal: '' },
  precos: { anual: 'R$ 179,00', mensal: 'R$ 19,90 por mês' },
  botoesPagamentoNaLoja: true
};

/* preenchido pelo site.json */
window.BOLEIA_CONFIG.site = 'https://boleiaapp.com.br/';
window.BOLEIA_CONFIG.contato = "eng.trevis@gmail.com";
