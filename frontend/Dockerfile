# ============================================================
# ⚠️ CHÚ Ý: FILE NÀY KHÔNG ĐƯỢC DÙNG KHI DEPLOY LÊN VERCEL
# Vercel có quy trình build riêng của mình. 
# File này chỉ dành cho việc đóng gói Docker image hoặc Deploy lên VPS/Railway.
# ============================================================

# Stage 1: Build the Vite React app
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install --legacy-peer-deps

# Copy the rest of the application
COPY . .

# Build the app to "dist" folder
RUN npm run build

# Stage 2: Serve the app with Nginx
FROM nginx:alpine

# Copy built files from previous stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Replace default Nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
