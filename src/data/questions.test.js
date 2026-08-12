import questionsData from './questions';

/* Invariantes do banco de itens. Se um bloco perder um tipo ou ganhar dois do
   mesmo, o escore final fica silenciosamente enviesado, e nada na tela avisa. */
test('24 blocos, cada um com um item de cada tipo', () => {
  expect(questionsData).toHaveLength(24);

  questionsData.forEach((block, i) => {
    expect(block).toHaveLength(4);

    const types = block.map((o) => o.type).sort();
    expect(types).toEqual(['A', 'C', 'D', 'I']);

    const texts = block.map((o) => o.text);
    expect(new Set(texts).size).toBe(4);
    texts.forEach((t) => expect(t.trim()).not.toBe(''));

    expect(i).toBeLessThan(24);
  });
});
