# Estágio de build do frontend
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Estágio final do servidor
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY --from=build /app/dist ./dist
COPY --from=build /app/server.ts ./server.ts
COPY --from=build /app/firebase-applet-config.json ./firebase-applet-config.json

ENV NODE_ENV=production
ENV PORT=8080

EXPOSE 8080
CMD ["node", "server.ts"]
