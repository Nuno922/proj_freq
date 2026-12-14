const express = require('express');
const fs = require('fs');
const path = require('path');
const { criarItem, alternarEstadoItem, calcularEstatisticas } = require('./logic');

const app = express();
const PORT = process.env.PORT || 3001;
const GIT_SHA = process.env.GIT_SHA || 'desenvolvimento-local';
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'dados.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

// Garantir persistência em ficheiro
function lerDados() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([]), 'utf-8');
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
}

function guardarDados(dados) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DATA_FILE, JSON.stringify(dados, null, 2), 'utf-8');
}

// Endpoint obrigatório de versão / healthcheck
app.get('/versao.json', (req, res) => {
  res.status(200).json({
    aplicacao: 'projeto-dosi',
    sha: GIT_SHA,
    estado: 'ok',
    timestamp: new Date().toISOString()
  });
});

// Endpoints da aplicação
app.get('/api/itens', (req, res) => {
  const lista = lerDados();
  if (process.env.CONTAINER_NAME) {
    return res.status(500).json({ estado: 'erro_simulado' });
  }
  res.json({
    itens: lista,
    estatisticas: calcularEstatisticas(lista)
  });
});

app.post('/api/itens', (req, res) => {
  try {
    const lista = lerDados();
    const novaLista = criarItem(lista, req.body.nome, req.body.quantidade);
    guardarDados(novaLista);
    res.status(201).json({ itens: novaLista, estatisticas: calcularEstatisticas(novaLista) });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.patch('/api/itens/:id/estado', (req, res) => {
  try {
    const lista = lerDados();
    const novaLista = alternarEstadoItem(lista, req.params.id);
    guardarDados(novaLista);
    res.json({ itens: novaLista, estatisticas: calcularEstatisticas(novaLista) });
  } catch (err) {
    res.status(404).json({ erro: err.message });
  }
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Servidor ativo na porta ${PORT} | SHA: ${GIT_SHA}`);
  });
}

module.exports = app;