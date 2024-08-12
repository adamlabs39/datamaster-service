import express from "express";
import "dotenv/config";
import db from "./src/configurations/database.js";
import router from "./src/routers/router.js";
import { errorMiddleware } from "./src/middlewares/error-middleware.js";
// import syncDB from "./src/configurations/db-sync.js";

const APPLICATION_PORT = process.env.APPLICATION_PORT;
const APPLICATION_HOST = process.env.APPLICATION_HOST;
const API_BASE = process.env.API_BASE;
const API_VERSION = process.env.API_VERSION;
const API_MODULE = process.env.API_MODULE;

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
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
