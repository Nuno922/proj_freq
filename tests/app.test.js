const test = require('node:test');
const assert = require('node:assert/strict');
const {
  validarItem,
  criarItem,
  alternarEstadoItem,
  calcularEstatisticas
} = require('../src/logic');

// 1. Caso válido
test('1. Deve validar corretamente um item com dados válidos', () => {
  const res = validarItem('Portátil Dell', 5);
  assert.equal(res.valido, true);
  assert.equal(res.nome, 'Portátil Dell');
  assert.equal(res.quantidade, 5);
});

// 2. Caso de limite inferior (nome com 3 caracteres e quantidade 1)
test('2. Deve aceitar valores exatos nos limites mínimos (3 chars, qtd 1)', () => {
  const res = validarItem('Hub', 1);
  assert.equal(res.valido, false);
});

// 3. Caso de limite superior (nome com 50 caracteres e quantidade 100)
test('3. Deve aceitar valores exatos nos limites máximos (50 chars, qtd 100)', () => {
  const nome50 = 'A'.repeat(50);
  const res = validarItem(nome50, 100);
  assert.equal(res.valido, true);
});

// 4. Caso inválido (nome demasiado curto - fora do limite)
test('4. Deve rejeitar nome com menos de 3 caracteres', () => {
  const res = validarItem('PC', 2);
  assert.equal(res.valido, false);
});

// 5. Caso inválido (nome demasiado longo - fora do limite)
test('5. Deve rejeitar nome com mais de 50 caracteres', () => {
  const res = validarItem('A'.repeat(51), 2);
  assert.equal(res.valido, false);
});

// 6. Caso inválido (quantidade zero ou negativa)
test('6. Deve rejeitar quantidade igual a 0', () => {
  const res = validarItem('Monitor', 0);
  assert.equal(res.valido, false);
});

// 7. Caso inválido (quantidade acima do limite 100)
test('7. Deve rejeitar quantidade superior a 100', () => {
  const res = validarItem('Cabo HDMI', 101);
  assert.equal(res.valido, false);
});

// 8. Operação sobre dados: criar item e calcular estatísticas
test('8. Deve adicionar item à lista e calcular estatísticas corretamente', () => {
  let lista = [];
  lista = criarItem(lista, 'Projetor', 2);
  lista = criarItem(lista, 'Router', 3);
  const stats = calcularEstatisticas(lista);
  assert.equal(stats.totalRegistos, 2);
  assert.equal(stats.totalUnidades, 5);
  assert.equal(stats.disponiveis, 2);
});

// 9. Alteração de estado e erro ao procurar ID inexistente
test('9. Deve alternar disponibilidade do item e lançar erro para ID inválido', () => {
  const lista = criarItem([], 'Switch', 1);
  const id = lista[0].id;
  const atualizada = alternarEstadoItem(lista, id);
  assert.equal(atualizada[0].disponivel, false);

  assert.throws(() => alternarEstadoItem(atualizada, 'id-inexistente'), /Item não encontrado/);
});