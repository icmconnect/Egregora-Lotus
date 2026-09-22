# Estágio de build do frontend + compilação do server
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
RUN npx esbuild server.ts --bundle --platform=node --format=cjs --outfile=dist/server.cjs --external:firebase-admin --external:express --external:@google/genai --external:cloudinary --external:dotenv

# Estágio final do servidor
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY --from=build /app/dist ./dist
COPY --from=build /app/firebase-applet-config.json ./firebase-applet-config.json

ENV NODE_ENV=production
ENV PORT=8080

EXPOSE 8080
CMD ["node", "dist/server.cjs"]