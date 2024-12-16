import express from "express";
import "dotenv/config";
import router from "./routers/router.js";
import { errorMiddleware } from "./middlewares/error-middleware.js";
import cors from "cors";
import snakeCaseKeys from "./middlewares/snake_case-middleware.js";
import bodyParser from "body-parser";
import authorizationSdk from "@adameds/authorization-sdk";
import db from "./configurations/database.js";
import morgan from "morgan";
import { globalValidationMiddleware } from "./middlewares/global-validation-middleware.js";
const APPLICATION_PORT = process.env.APPLICATION_PORT || 5000;
const APPLICATION_HOST = process.env.APPLICATION_HOST ||'127.0.0.1';
const API_BASE = process.env.API_BASE || 'api';
const API_VERSION = process.env.API_VERSION || 'v3';
const API_MODULE = process.env.API_MODULE || 'datamaster';

const app = express();
app.use(morgan("dev"))
app.use(cors());
app.use(authorizationSdk([]));
app.use(bodyParser.json({ limit: "2mb" }));
app.use(bodyParser.urlencoded({ limit: "2mb", extended: true }));
app.use(snakeCaseKeys);
app.use(globalValidationMiddleware);
app.use(`/${API_BASE}/${API_VERSION}/${API_MODULE}`, router);
app.use(errorMiddleware);

app.listen(APPLICATION_PORT, APPLICATION_HOST, async () => {
  // await db.sync({force: true});
  console.log(`The server running on http://${APPLICATION_HOST}:${APPLICATION_PORT}`);
});

export default app;