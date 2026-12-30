FROM node:alpine

WORKDIR /usr/src/app

COPY package* ./

RUN npm ci --omit=dev

COPY . .

CMD ["npm", "start"]
