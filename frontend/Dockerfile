# Finasist frontend (CRA dev server, suitable for local development)
FROM node:20-alpine

WORKDIR /app

RUN apk add --no-cache git

COPY package.json yarn.lock* ./

RUN yarn install --frozen-lockfile || yarn install

COPY . /app

EXPOSE 3000

CMD ["yarn", "start"]
