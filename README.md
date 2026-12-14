# Projeto DOSI 2026/2027 — Aplicação Web com CI/CD, Contentores e Observabilidade

## Identificação do Grupo
* Elemento 1: Nuno Melancia 27108
* Elemento 2: Luís Trindade 27104
* Elemento 3: Benjamim 27072

* **Repositório GitHub:** `https://github.com/Nuno922/proj_freq`
* **Imagem Docker (GHCR):** `ghcr.io/nuno922/proj_freq`
* **Tag Final de Entrega:** `entrega-v1.0`
* **SHA do Commit Final:** `c061f01a8d2eb3cb6f07d7131043ea3474d476ce`
* **Digest da Imagem (GHCR):** `sha256:d7485c3a2c1fb4602518f105aad0cfdced7c0e01819d23da6600544d3d8e7f89`

---

## 1. Objetivo e Funcionalidades da Aplicação
Aplicação web desenvolvida em HTML, CSS, JavaScript e Node.js no âmbito da unidade curricular de **Desenvolvimento e Operações em Sistemas de Informação (DOSI)**, integrando um fluxo completo de entrega contínua (CI/CD) desde o GitHub até à publicação automática em máquinas virtuais Alpine Linux com verificação HTTP de integridade e *rollback* automático.

**Funcionalidades implementadas:**
1. **Registo de itens com validação:** Validação de campos obrigatórios, limites de comprimento e intervalos numéricos (retornando erros claros em caso de dados inválidos).
2. **Operação sobre dados e estatísticas:** Cálculo automático de totais e indicadores de disponibilidade em tempo real.
3. **Gestão de estado com persistência:** Alteração de estado dos registos com armazenamento persistente em ficheiro JSON (`/app/data/dados.json`) mapeado em volume Docker.
4. **Identificação de versão em execução:** Endpoint `GET /versao.json` que expõe o SHA completo do commit publicado e o estado de saúde da instância (`"estado": "ok"`).

---

## 2. Arquitetura e Estrutura do Repositório

```text
├── .github/workflows/ci-cd.yml   # Pipeline CI (lint, testes, build) e CD (multi-arch GHCR)
├── elk/                          # Configuração Logstash e Docker Compose da stack ELK
│   ├── docker-compose.elk.yml    # Orquestração Elasticsearch, Logstash e Kibana com persistência
│   └── logstash.conf             # Pipeline de parsing dos logs das VMs e pedidos HTTP
├── public/                       # Interface web (HTML, CSS e JavaScript cliente)
├── scripts/
│   └── updater.sh                # Script periódico de atualização automática com rollback
├── src/
│   ├── logic.js                  # Lógica de negócio e validações
│   └── server.js                 # Servidor HTTP Node.js (porta 3001) e endpoint /versao.json
├── tests/
│   └── app.test.js               # Suite de testes automáticos (casos válidos, inválidos e limite)
├── Dockerfile                    # Imagem multi-arquitetura (linux/amd64 e linux/arm64)
├── docker-compose.yml            # Definição do serviço, healthcheck, variáveis e volumes
└── package.json                  # Dependências e scripts de execução/validação