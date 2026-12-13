function validarItem(nome, quantidade) {
  if (!nome || typeof nome !== 'string') {
    return { valido: false, erro: 'O nome é obrigatório.' };
  }
  const nomeLimpo = nome.trim();
  if (nomeLimpo.length < 3 || nomeLimpo.length > 50) {
    return { valido: false, erro: 'O nome deve ter entre 3 e 50 caracteres.' };
  }
  const qtd = Number(quantidade);
  if (!Number.isInteger(qtd) || qtd < 1 || qtd > 100) {
    return { valido: false, erro: 'A quantidade deve ser um inteiro entre 1 e 100.' };
  }
  return { valido: true, nome: nomeLimpo, quantidade: qtd };
}

function criarItem(lista, nome, quantidade) {
  const validacao = validarItem(nome, quantidade);
  if (!validacao.valido) {
    throw new Error(validacao.erro);
  }
  const novoItem = {
    id: Date.now().toString() + Math.floor(Math.random() * 1000),
    nome: validacao.nome,
    quantidade: validacao.quantidade,
    disponivel: true
  };
  return [...lista, novoItem];
}

function alternarEstadoItem(lista, id) {
  const existe = lista.some((item) => item.id === id);
  if (!existe) {
    throw new Error('Item não encontrado.');
  }
  return lista.map((item) =>
    item.id === id ? { ...item, disponivel: !item.disponivel } : item
  );
}

function calcularEstatisticas(lista) {
  const totalRegistos = lista.length;
  const totalUnidades = lista.reduce((acc, item) => acc + item.quantidade, 0);
  const disponiveis = lista.filter((item) => item.disponivel).length;
  return { totalRegistos, totalUnidades, disponiveis };
}

module.exports = {
  validarItem,
  criarItem,
  alternarEstadoItem,
  calcularEstatisticas
};