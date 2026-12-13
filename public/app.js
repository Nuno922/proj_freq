async function carregarVersao() {
  const res = await fetch('/versao.json');
  const data = await res.json();
  document.getElementById('sha-info').textContent = data.sha;
}

async function carregarItens() {
  const res = await fetch('/api/itens');
  const data = await res.json();
  renderizar(data);
}

function renderizar({ itens, estatisticas }) {
  document.getElementById('stat-registos').textContent = estatisticas.totalRegistos;
  document.getElementById('stat-unidades').textContent = estatisticas.totalUnidades;
  document.getElementById('stat-disponiveis').textContent = estatisticas.disponiveis;

  const ul = document.getElementById('lista-itens');
  ul.innerHTML = '';
  itens.forEach((item) => {
    const li = document.createElement('li');
    li.innerHTML = `
      <span>
        <strong>${item.nome}</strong> (${item.quantidade} un.) — 
        <span class="${item.disponivel ? 'badge-ok' : 'badge-no'}">
          ${item.disponivel ? 'Disponível' : 'Requisitado'}
        </span>
      </span>
      <button onclick="alternarEstado('${item.id}')">Alterar Estado</button>
    `;
    ul.appendChild(li);
  });
}

document.getElementById('form-item').addEventListener('submit', async (e) => {
  e.preventDefault();
  const erroEl = document.getElementById('msg-erro');
  erroEl.textContent = '';

  const nome = document.getElementById('nome').value;
  const quantidade = document.getElementById('quantidade').value;

  const res = await fetch('/api/itens', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nome, quantidade })
  });

  const data = await res.json();
  if (!res.ok) {
    erroEl.textContent = data.erro;
    return;
  }
  e.target.reset();
  renderizar(data);
});

window.alternarEstado = async function (id) {
  const res = await fetch(`/api/itens/${id}/estado`, { method: 'PATCH' });
  if (res.ok) {
    renderizar(await res.json());
  }
};

carregarVersao();
carregarItens();