FROM node:19.5.0-alpine
LABEL application="Api Datamaster"
WORKDIR /datamaster
COPY . .
RUN npm install
EXPOSE 5000/tcp

CMD ["npm" , "run", "start"]