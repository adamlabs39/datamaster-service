import express from "express";
import "dotenv/config";
import db from "./config/database.js";
import router from "./routers/router.js";
import Faskes from "./models/faskes-model.js";

const app = express();
app.use(express.json());
app.use(router);

const port = process.env.PORT || 5000;

app.get("/", (req, res) => {
  return res.status(200).send({
    message: "Hello World!",
  });
});

try {
  //   await db.authenticate();
  //   console.log("database connect...");
  //   await SNOMED.sync();
  //   await LOINC.sync();
  //   await ICD9.sync();
  await Faskes.sync();
  //   await Organization.sync();
  //   await Lokasi.sync();
  //   await Penjamin.sync();
  //   await Dokter.sync();
  //   await Diagnosis.sync();
  //   await Tindakan.sync({ alter: true });
  //   await Tarif.sync();
  //   await KategoriRuangan.sync();
  //   await Ruangan.sync();
  //   await Surat.sync();
} catch (error) {
  console.log(error);
}

db.sync().then(() => {
  app.listen(port, () => {
    console.log("Server is running on http://localhost:" + port);
  });
});

export default app;
