# Single container: builds the React app and serves it from the Express API
FROM node:20-alpine AS build
WORKDIR /app
COPY client/package*.json client/
COPY server/package*.json server/
RUN npm --prefix client ci && npm --prefix server ci
COPY client client
COPY server server
ARG VITE_SITE_URL=
ENV VITE_SITE_URL=$VITE_SITE_URL
RUN npm --prefix client run build && npm --prefix server run build && npm --prefix server prune --omit=dev

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production SERVE_CLIENT=true CLIENT_DIST=/app/client/dist UPLOAD_DIR=/app/uploads PORT=5000
COPY --from=build /app/server/dist server/dist
COPY --from=build /app/server/node_modules server/node_modules
COPY --from=build /app/server/package.json server/
COPY --from=build /app/client/dist client/dist
RUN mkdir -p /app/uploads && chown -R node:node /app/uploads
USER node
WORKDIR /app/server
EXPOSE 5000
CMD ["node", "dist/index.js"]
