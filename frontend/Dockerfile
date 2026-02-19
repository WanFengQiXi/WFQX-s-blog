# 第一阶段：构建
# 修改点：把 node:18-alpine 改为 node:20-alpine
FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json* ./
# 安装依赖
RUN npm install
COPY . .
# 这一步会读取 config.ts 里的配置进行打包
RUN npm run build

# 第二阶段：运行
# 修改点：这里也要改为 node:20-alpine
FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/package.json ./
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules

EXPOSE 3000
CMD ["npm", "start"]