# Relatório de Evidências — Projeto DOSI 2026/2027
**Unidade Curricular:** Desenvolvimento e Operações em Sistemas de Informação (DOSI)  
**Repositório GitHub:** `https://github.com/Nuno922/proj_freq`  
**Registo de Imagens (GHCR):** `ghcr.io/nuno922/proj_freq`  
**Tag Final de Entrega:** `entrega-v1.0`  
**SHA do Commit Final:** `c061f01a8d2eb3cb6f07d7131043ea3474d476ce`  
**Digest da Imagem Docker (GHCR):** `sha256:d7485c3a2c1fb4602518f105aad0cfdced7c0e01819d23da6600544d3d8e7f89`  

---

## 1. Identificação do Grupo e Destinos de Publicação

Nuno Melancia 27108
Luís Trindade 27104
Benjamim 27072

---

## 3. Experiência A — Teste a Falhar na PR $\rightarrow$ Correção $\rightarrow$ Deploy

### 3.1. Proposta de Alteração e Bloqueio por Falha nos Testes
* **Branch:** `feat/exp-a`
* **Pull Request:** `https://github.com/Nuno922/proj_freq/pull/[N]`
* **Execução da Pipeline (Falha):** `https://github.com/Nuno922/proj_freq/actions/runs/[ID_RUN_FALHA]`
* **Descrição:** Foi introduzida uma asserção inválida nos testes automáticos (`tests/app.test.js`). O GitHub Actions bloqueou o *merge* da PR e as VMs mantiveram inalterada a versão anterior.
  > *[Colar aqui captura de ecrã do GitHub Actions vermelho a bloquear a PR]*
  > *[Colar aqui captura de ecrã / saída HTTP de `/versao.json` das VMs a manter o SHA anterior]*

### 3.2. Correção, Aprovação e Publicação Automática
* **Execução da Pipeline (Sucesso):** `https://github.com/Nuno922/proj_freq/actions/runs/[ID_RUN_SUCESSO]`
* **Aprovação:** Aprovada por `[Nome do Colega Revisor]` na PR `#[N]`.
* **Verificação nas VMs:**
  * **VM01 (`http://192.168.5.143:3001/versao.json`):** HTTP `200 OK` — SHA `[NOVO_SHA]`
  * **VM02 (`http://192.168.5.xxx:3001/versao.json`):** HTTP `200 OK` — SHA `[NOVO_SHA]`
  * **VM03 (`http://192.168.5.xxx:3001/versao.json`):** HTTP `200 OK` — SHA `[NOVO_SHA]`
  > *[Colar aqui captura de ecrã da PR aprovada/merged e das respostas HTTP `/versao.json` de cada VM]*

---

## 4. Experiência B — Máquina Virtual Desligada Durante uma Entrega

### 4.1. Entrega com a VM02 Desligada
* **Branch:** `feat/exp-b`
* **Pull Request:** `https://github.com/Nuno922/proj_freq/pull/[N]` (Aprovada por `[Nome do Colega]`)
* **Execução da Pipeline:** `https://github.com/Nuno922/proj_freq/actions/runs/[ID_RUN]`
* **Estado durante a publicação:** A `VM02` encontrava-se desligada (`poweroff`), enquanto `VM01` e `VM03` atualizaram automaticamente para o commit `[SHA_EXP_B]`.
  > *[Colar aqui captura de ecrã da VM02 desligada no VirtualBox e das respostas HTTP da VM01/VM03 já atualizadas]*

### 4.2. Arranque da VM02 e Convergência Automática
* Após iniciar a `VM02`, o agendador `cron` executou o `scripts/updater.sh`, descarregou a imagem aprovada do GHCR e atualizou o contentor sem intervenção manual.
  > *[Colar aqui captura de ecrã do `deploy.log` da VM02 e do `curl http://192.168.5.xxx:3001/versao.json` mostrando o SHA `[SHA_EXP_B]`]*

---

## 5. Experiência C — Falha de Verificação de Saúde HTTP e Rollback Automático

### 5.1. Publicação de Imagem Defeituosa e Deteção de Falha
* **Branch:** `feat/exp-c`
* **Pull Request:** `https://github.com/Nuno922/proj_freq/pull/[N]` (Aprovada por `[Nome do Colega]`)
* **Execução da Pipeline:** `https://github.com/Nuno922/proj_freq/actions/runs/[ID_RUN]`
* **Descrição:** Foi publicada uma alteração no endpoint `/versao.json` que devolvia erro HTTP `500` em execução. Ao aplicar a imagem, o `updater.sh` detetou a falha na verificação HTTP e repôs automaticamente a imagem anterior funcional (`rollback-backup`).
  > *[Colar aqui captura de ecrã do `/opt/projeto-dosi/logs/deploy.log` com as linhas `Falha na verificação de saúde HTTP... A iniciar rollback... Rollback concluído`]*
  > *[Colar aqui captura de ecrã da resposta HTTP `200 OK` de `/versao.json` após a reposição]*

---

## 6. Observabilidade Centralizada com Stack ELK

### 6.1. Recolha Multi-VM e Pesquisa de Erro HTTP 404
* Logs recolhidos via Filebeat a partir da `VM01`, `VM02` e `VM03` para o Logstash (porta `5044`), indexados no Elasticsearch (`dosi-logs-*`) e analisados no Kibana.
  > *[Colar aqui captura de ecrã do Kibana Discover filtrando eventos das várias VMs e a pesquisa por `http_status: 404`]*

### 6.2. Painel (Dashboard) e Persistência após Reinício
* Painel configurado com contagem de eventos por VM de origem (`vm_origem`), histórico de publicações por commit (`commit_sha`) e distribuição de códigos HTTP.
* Os contentores Elasticsearch, Logstash e Kibana foram reiniciados (`docker compose restart`), comprovando a persistência integral dos índices e visualizações através do volume `es_data`.
  > *[Colar aqui captura de ecrã do Dashboard no Kibana antes e depois do reinício dos serviços]*