FROM node:19.5.0-alpine
LABEL application="Api Datamaster"
WORKDIR /datamaster

# Application config
ENV APPLICATION_PORT=5000
ENV APPLICATION_HOST=0.0.0.0

COPY . .
RUN npm install
EXPOSE $APPLICATION_PORT/tcp
CMD ["npm" , "run", "start"]