import express from "express";
import "dotenv/config";
import db from "./configurations/database.js";
import router from "./routers/router.js";
import { errorMiddleware } from "./middlewares/error-middleware.js";
import syncDB from "./configurations/db-sync.js";
import cors from "cors";
import snakeCaseKeys from "./middlewares/snake_case-middleware.js";
import bodyParser from "body-parser";
import authorizationSdk from "@adameds/authorization-sdk";

const APPLICATION_PORT = process.env.APPLICATION_PORT;
const APPLICATION_HOST = process.env.APPLICATION_HOST;
const API_BASE = process.env.API_BASE;
const API_VERSION = process.env.API_VERSION;
const API_MODULE = process.env.API_MODULE;

const app = express();
app.use(cors());
app.use(authorizationSdk([]));
app.use(bodyParser.json({ limit: "2mb" }));
app.use(bodyParser.urlencoded({ limit: "2mb", extended: true }));
app.use(snakeCaseKeys);
app.use(`/${API_BASE}/${API_VERSION}/${API_MODULE}`, router);
app.use(errorMiddleware);
// syncDB();

app.get("/", (req, res) => {
  return res.status(200).send({
    message: "Hello World!",
  });
});

db.sync().then(() => {
  app.listen(APPLICATION_PORT, APPLICATION_HOST, () => {
    console.log(
      `The server running on http://${APPLICATION_HOST}:${APPLICATION_PORT}`
    );
  });
});

export default app;
