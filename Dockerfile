# syntax=docker/dockerfile:1

# ---------- Estágio 1: build do front-end (React + Vite) ----------
FROM node:20-alpine AS client-build
WORKDIR /app/client
COPY client/package*.json ./
RUN npm install
COPY client/ ./
RUN npm run build

# ---------- Estágio 2: dependências de produção do back-end ----------
FROM node:20-alpine AS server-deps
WORKDIR /app/server
COPY server/package*.json ./
RUN npm install --omit=dev

# ---------- Estágio 3: imagem final ----------
FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production

# back-end + dependências
COPY server/package*.json ./server/
COPY --from=server-deps /app/server/node_modules ./server/node_modules
COPY server/ ./server/

# front-end já compilado (servido como estático pelo Express)
COPY --from=client-build /app/client/dist ./client/dist

EXPOSE 3001
WORKDIR /app/server
CMD ["node", "src/index.js"]
