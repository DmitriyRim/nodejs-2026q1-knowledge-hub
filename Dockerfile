FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json .
RUN npm ci
COPY . .
RUN npm run build

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production
EXPOSE 4000
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
COPY package*.json .
RUN npm ci --omit=dev
COPY --from=build --chown=appuser:appgroup /app/dist ./dist
USER appuser
CMD [ "npm", "run", "start:prod" ]