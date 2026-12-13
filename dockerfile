FROM node:20-alpine

# Instalar curl para o healthcheck
RUN apk add --no-cache curl

WORKDIR /app

# Copiar ficheiros de dependências e instalar
COPY package*.json ./
RUN npm ci

# Copiar o resto do código fonte
COPY . .

# Executar validação de sintaxe e construção dentro do build
RUN npm run lint && npm run build

# Argumento de build para registar o SHA completo do commit
ARG GIT_SHA=local-build
ENV GIT_SHA=${GIT_SHA}
ENV NODE_ENV=production
ENV PORT=3001
ENV DATA_DIR=/app/data

# Criar pasta de dados persistentes
RUN mkdir -p /app/data

EXPOSE 3001

CMD ["npm", "start"]