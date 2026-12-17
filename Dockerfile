FROM node:22-alpine
WORKDIR /app
COPY package.json mcp-server.mjs ./
ENTRYPOINT ["node", "/app/mcp-server.mjs"]
