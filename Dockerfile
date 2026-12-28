# FROM node:18

# ENV MONGO_INITDB_ROOT_USERNAME=admin \
#     MONGO_INITDB_ROOT_PASSWORD=qwerty

# RUN mkdir -p testapp

# COPY . /testapp

# CMD ["node", "/testapp/server.js"]

# 2nd way
# FROM node:18

# WORKDIR /testapp

# COPY package*.json ./

# RUN npm install

# COPY . .

# EXPOSE 5050

# CMD ["node", "server.js"]

# 3rd way


FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 5050

CMD ["node","server.js"]