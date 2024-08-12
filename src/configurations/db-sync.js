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
import db from "./database.js";

export default async function syncDB() {
  try {
    await db.authenticate();
    // console.log("database connect...");
    await SNOMED.sync();
    await LOINC.sync();
    await ICD9.sync();
    await Faskes.sync();
    await Organization.sync();
    await Lokasi.sync();
    await Penjamin.sync();
    await Dokter.sync();
    await Diagnosis.sync();
    await Tindakan.sync();
    await Tarif.sync();
    await KategoriRuangan.sync();
    await Ruangan.sync();
    await Surat.sync();
    await User.sync();
    await Nakes.sync();
    await AntrianPoli.sync();
  } catch (error) {
    console.log(error);
  }
}
