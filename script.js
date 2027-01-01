const botoes = document.querySelectorAll('.filtro');
const cards = document.querySelectorAll('.card');

botoes.forEach((botao) => {
  botao.addEventListener('click', () => {
    const filtro = botao.dataset.filtro;

    botoes.forEach((b) => b.classList.toggle('ativo', b === botao));
    cards.forEach((card) => {
      card.hidden = filtro !== 'todos' && card.dataset.categoria !== filtro;
    });
  });
});
