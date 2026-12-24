# One image with the website and the API. Build it from the project folder:
#   docker build -f deploy/Dockerfile -t autoverse:current .
FROM node:24-bookworm-slim AS website
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM node:24-bookworm-slim
# Prisma needs OpenSSL to talk to the database.
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app/backend
COPY backend/package.json backend/package-lock.json ./
COPY backend/prisma ./prisma
# Development packages stay in: the prisma command updates the database at each deploy.
RUN npm ci && npx prisma generate
COPY backend/src ./src
# The API shares the business details and some cars with the website.
COPY frontend/src/config/*.json /app/frontend/src/config/
COPY --from=website /app/frontend/dist /app/frontend/dist
ENV NODE_ENV=production PORT=5000
USER node
EXPOSE 5000
CMD ["node", "src/server.js"]
