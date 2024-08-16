import Faskes from "../models/faskes-model.js";
import SNOMED from "../models/snomed-model.js";
import LOINC from "../models/loinc-model.js";
import ICD9 from "../models/icd9-model.js";
import Organization from "../models/organization-model.js";
import Lokasi from "../models/lokasi-model.js";
import Penjamin from "../models/penjamin-model.js";
import Dokter from "../models/dokter-model.js";
import Diagnosis from "../models/diagnosis-model.js";
import Tindakan from "../models/tindakan-model.js";
import Tarif from "../models/tarif-model.js";
import KategoriRuangan from "../models/kategori_ruangan-model.js";
import Ruangan from "../models/ruangan-model.js";
import Surat from "../models/surat-model.js";
import User from "../models/user-model.js";
import Nakes from "../models/nakes-model.js";
import AntrianPoli from "../models/antrian_poli-model.js";
import Bed from "../models/bed-model.js";
import db from "./database.js";

export default async function syncDB() {
  try {
    await db.authenticate();
    // console.log("database connect...");

    const models = [
      SNOMED,
      LOINC,
      ICD9,
      Faskes,
      Organization,
      Lokasi,
      Penjamin,
      Dokter,
      Diagnosis,
      Tindakan,
      Tarif,
      KategoriRuangan,
      Ruangan,
      Surat,
      User,
      Nakes,
      AntrianPoli,
      Bed,
    ];

    for (const model of models) {
      await model.sync({ force: true, alter: true });
    }
  } catch (error) {
    console.error("Terjadi kesalahan saat sinkronisasi:", error);
  }
}
