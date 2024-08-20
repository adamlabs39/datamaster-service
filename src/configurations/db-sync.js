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
import { Op, where } from "sequelize";
import bcrypt from "bcrypt";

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
      User,
    ];

    await db.transaction(async (tr) => {
      await User.findOrCreate({
        transaction: tr,
        where: {
          [Op.and]: [
            {
              email: "alliano@gmail.com",
              username: "alliano-dev",
            },
          ],
        },
        defaults: {
          faskes_uuid: "01916de0-795c-7450-a68f-17f8bc5642fc",
          role_uuid: "9d403ufjh43ufh3uf8430ihf",
          // dokter_uuid: "coijr0i3nh0uc30hfjij3ci",
          name: "alliano",
          phone: "0811341082934",
          email: "alliano@gmail.com",
          username: "alliano-dev",
          password: await bcrypt.hash("secreet_pass", 10),
          inventory_medis: true,
          inventory_non_medis: true,
          token:
            "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlVXVpZCI6IjAxOTE1YTI2LWI0MjAtN2VjOC1hYzc4LWJiZjgwYTMxMjU2ZiIsInVzZXJuYW1lIjoiYWxsaWFuby1kZXYiLCJmYXNrZXNVdWlkIjoiOWQ0MDN1ZmpoNDN1ZmgzdWY4NDMwaWhmIiwidXNlclV1aWQiOiIwMTkxNWEyNi1iNDJlLTcyODAtOTc1ZC0yMGEwNjNjZDI1NDEiLCJpYXQiOjE3MjQxMzQ3NjMsImV4cCI6MTcyNDE0NTU2MywiaXNzIjoiYXV0aGVudGljYXRpb24tc2VyaXZpY2UifQ.VtxG20POdBL-EO9ImszuvQUFwbivLGd-SZfDD1Zjsg8vw5_LJkEmPFO5Kp9Re6nL3OCGpCl0UjjPYi2Wa4vtHaYZsoP_aS7ThImeg8KS920QqMc4u8Yzhj5IzNwEkON2tUEhugEeCghJgyq4fftMB89DsXwhwtkPSpRXXqG4Yh8O8k2-Mxittu_r_UkzZOZz9T0G7q3XmBaUSyAtr9SlSz7QuLIrhRfLBSKNQXf0GBKyIdTySbSU60Pg9T3Mrk1AzgNqCOOJryMGZUiKPZ05Sp4OgQT0qTo7Znr1wEV6if79CKt8kdG60v4DnkUzfWoVhOF3gRaSg7qMC-F4SOeb_g",
          status: true,
        },
      });
    });

    for (const model of models) {
      await model.sync();
    }
  } catch (error) {
    console.error("Terjadi kesalahan saat sinkronisasi:", error);
  }
}
