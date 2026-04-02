# Stage 1: Build
FROM node:20-alpine3.18 AS builder
WORKDIR /app
COPY backend/package*.json ./
RUN apk add --no-cache python3 make g++ cairo-dev jpeg-dev pango-dev giflib-dev pixman-dev pkgconfig
RUN npm install
COPY backend .
COPY classes.json ./classes.json
RUN npm run build

# Stage 2: Production
FROM node:20-alpine3.18 AS production
WORKDIR /app
ENV NODE_ENV=production
RUN apk add --no-cache python3 make g++ cairo-dev jpeg-dev pango-dev giflib-dev pixman-dev pkgconfig
COPY backend/package*.json ./
RUN npm install --omit=dev
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/classes.json ./classes.json
EXPOSE 3000
CMD ["node", "dist/main.js"]