# Fase de compilación (contexto raíz del repositorio)
FROM node:20 AS build
WORKDIR /workspace/luxman-frontend
COPY luxman-frontend/package*.json ./
RUN npm install
COPY assets/ /workspace/assets/
COPY luxman-frontend/ ./
RUN npm run build

# Fase de producción con Nginx
FROM nginx:alpine
RUN rm -rf /usr/share/nginx/html/*
COPY luxman-frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /workspace/luxman-frontend/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
