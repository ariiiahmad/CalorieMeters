FROM node:22-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build && chown -R node:node /app
USER node
ENV PORT=7860 NODE_ENV=production
EXPOSE 7860
CMD ["npm", "start"]
