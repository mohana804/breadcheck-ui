# Fetching the latest node image on apline linux

FROM node:alpine AS server
ENV NODE_ENV development
ENV NODE_OPTIONS=--max_old_space_size=4096
WORKDIR /app/server
COPY . .
RUN npm install
# Start Node.js server
CMD ["node", "server.js"]
