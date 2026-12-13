#!/usr/bin/env bash
set -u

APP_DIR="${APP_DIR:-/opt/projeto-dosi}"
LOG_FILE="${APP_DIR}/logs/deploy.log"
LOCK_FILE="/tmp/projeto-dosi-updater.lock"

mkdir -p "${APP_DIR}/logs" "${APP_DIR}/data"
cd "${APP_DIR}" || exit 1

# Carregar variáveis de ambiente do .env
if [ -f ".env" ]; then
  set -a
  source .env
  set +a
fi

IMAGE_NAME="${IMAGE_NAME:-ghcr.io/nuno922/proj_freq}"
IMAGE_TAG="${IMAGE_TAG:-latest}"
APP_PORT="${APP_PORT:-3001}"
VM_NAME="${VM_NAME:-$(hostname)}"
FULL_IMAGE="${IMAGE_NAME}:${IMAGE_TAG}"
HEALTH_URL="http://localhost:${APP_PORT}/versao.json"

log_msg() {
  local level="$1"
  local msg="$2"
  local sha="${3:-desconhecido}"
  echo "$(date -u +"%Y-%m-%dT%H:%M:%SZ") [${VM_NAME}] [${level}] [commit=${sha}] ${msg}" | tee -a "${LOG_FILE}"
}

# Evitar atualizações concorrentes com flock
exec 200>"${LOCK_FILE}"
if ! flock -n 200; then
  log_msg "WARN" "Outra atualização já está em curso. Execução ignorada."
  exit 0
fi

# 1. Registar a imagem funcional atual (para eventual rollback)
PREV_IMAGE_ID=$(docker images -q "${FULL_IMAGE}" | head -n 1)
if [ -n "${PREV_IMAGE_ID}" ]; then
  docker tag "${PREV_IMAGE_ID}" "${IMAGE_NAME}:rollback-backup" 2>/dev/null || true
fi

# 2. Obter a imagem aprovada do GHCR
log_msg "INFO" "A verificar atualizações para ${FULL_IMAGE}..."
if ! docker compose pull -q web; then
  log_msg "ERROR" "Falha ao descarregar imagem ${FULL_IMAGE} do registo."
  exit 1
fi

NEW_IMAGE_ID=$(docker images -q "${FULL_IMAGE}" | head -n 1)

# Verificar se a imagem mudou ou se o contentor está parado
RUNNING_IMAGE_ID=$(docker inspect --format='{{.Image}}' "${CONTAINER_NAME:-projeto-dosi-app}" 2>/dev/null || echo "")

if [ "${NEW_IMAGE_ID}" = "${RUNNING_IMAGE_ID}" ] && [ -n "${NEW_IMAGE_ID}" ]; then
  HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "${HEALTH_URL}" || echo "000")
  if [ "${HTTP_CODE}" = "200" ]; then
    exit 0
  fi
  log_msg "WARN" "Serviço atual não respondeu HTTP 200 (HTTP ${HTTP_CODE}). A reiniciar..."
fi

# 3. Aplicar nova versão
log_msg "INFO" "Nova imagem detetada (${NEW_IMAGE_ID}). A atualizar contentor..."
docker compose up -d --remove-orphans

# 4. Verificação de saúde por HTTP e validação do SHA em /versao.json
MAX_TENTATIVAS=6
SUCESSO=0
DEPLOYED_SHA="desconhecido"

for i in $(seq 1 ${MAX_TENTATIVAS}); do
  sleep 3
  RESPONSE=$(curl -fsS "${HEALTH_URL}" 2>/dev/null)
  if [ $? -eq 0 ]; then
    DEPLOYED_SHA=$(echo "${RESPONSE}" | jq -r '.sha // empty')
    ESTADO=$(echo "${RESPONSE}" | jq -r '.estado // empty')
    if [ -n "${DEPLOYED_SHA}" ] && [ "${ESTADO}" = "ok" ]; then
      SUCESSO=1
      break
    fi
  fi
done

# 5. Confirmar sucesso ou executar Rollback
if [ "${SUCESSO}" -eq 1 ]; then
  log_msg "INFO" "Deploy concluído e verificado com sucesso via HTTP (${HEALTH_URL})." "${DEPLOYED_SHA}"
else
  log_msg "ERROR" "Falha na verificação de saúde HTTP da nova imagem (${NEW_IMAGE_ID}). A iniciar rollback..."
  if [ -n "${PREV_IMAGE_ID}" ]; then
    docker tag "${IMAGE_NAME}:rollback-backup" "${FULL_IMAGE}"
    docker compose up -d --remove-orphans
    sleep 4
    ROLLBACK_SHA=$(curl -fsS "${HEALTH_URL}" 2>/dev/null | jq -r '.sha // "desconhecido"')
    log_msg "WARN" "Rollback concluído para a última imagem funcional (${PREV_IMAGE_ID})." "${ROLLBACK_SHA}"
  else
    log_msg "CRITICAL" "Sem imagem anterior disponível para rollback!"
  fi
  exit 1
fi