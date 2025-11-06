FROM node:25-alpine3.22
LABEL application="Api Datamaster"
WORKDIR /datamaster

# Application config
ENV APPLICATION_PORT=8086
ENV APPLICATION_HOST=0.0.0.0

COPY . .
RUN npm install
EXPOSE $APPLICATION_PORT/tcp
CMD ["npm", "run", "start"]