import { tally } from './app';

/* O bug que este teste tranca: com um contador corrente, voltar e trocar a
   resposta somava o ponto novo sem tirar o antigo, e o total passava de 24. */
test('trocar uma resposta anterior não soma duas vezes', () => {
  const answers = new Array(24).fill('D');
  answers[4] = 'I';

  const counts = tally(answers);
  const total = counts.D + counts.I + counts.C + counts.A;

  expect(total).toBe(24);
  expect(counts.D).toBe(23);
  expect(counts.I).toBe(1);
});

test('respostas em branco não entram na contagem', () => {
  const counts = tally(['D', null, 'A', undefined, 'X', 'C']);

  expect(counts).toEqual({ D: 1, I: 0, C: 1, A: 1 });
});
