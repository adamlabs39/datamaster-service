import express from "express";
import "dotenv/config";
import db from "./config/database.js";
import router from "./routers/router.js";
import { errorMiddleware } from "./middlewares/error-middleware.js";
// import Faskes from "./models/faskes-model.js";
// import SNOMED from "./models/snomed-model.js";
// import LOINC from "./models/loinc-model.js";
// import ICD9 from "./models/icd9-model.js";
// import Organization from "./models/organization-model.js";
// import Lokasi from "./models/lokasi-model.js";
// import Penjamin from "./models/penjamin-model.js";
// import Dokter from "./models/dokter-model.js";
// import Diagnosis from "./models/diagnosis-model.js";
// import Tindakan from "./models/tindakan-model.js";
// import Tarif from "./models/tarif-model.js";
// import KategoriRuangan from "./models/kategori_ruangan-model.js";
// import Ruangan from "./models/ruangan-model.js";
// import Surat from "./models/surat-model.js";

const app = express();
app.use(express.json());
app.use(router);
app.use(errorMiddleware);

const port = process.env.PORT || 5000;

app.get("/", (req, res) => {
  return res.status(200).send({
    message: "Hello World!",
  });
});

// try {
//   await db.authenticate();
//   console.log("database connect...");
//   await SNOMED.sync();
//   await LOINC.sync();
//   await ICD9.sync();
//   await Faskes.sync();
//   await Organization.sync();
//   await Lokasi.sync();
//   await Penjamin.sync();
//   await Dokter.sync();
//   await Diagnosis.sync();
// await Tindakan.sync();
//   await Tarif.sync();
//   await KategoriRuangan.sync();
//   await Ruangan.sync();
//   await Surat.sync();
// } catch (error) {
//   console.log(error);
// }

db.sync().then(() => {
  app.listen(port, () => {
    console.log("Server is running on http://localhost:" + port);
  });
});

export default app;
