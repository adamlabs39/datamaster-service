import { z } from "zod";
import {
  durasiPelayananRequired,
  faskesUuidRequired,
  kuotaJknRequired,
  kuotaJknRequiredIfBpjs,
  kuotaNonJknRequired,
  statusRequired,
  timePelayananRequired,
} from "./message-validation-error.js";

export default class AntrianPoliValidation {
  static CREATE = z
    .object({
      lokasi_uuid: z.string().min(1, faskesUuidRequired).uuid().optional(),
      dokter_uuid: z.string().min(1, "Dokter UUID Required").uuid().optional(),

      kuota_jkn: z.number().int(kuotaJknRequired),
      kuota_nonJkn: z.number().int(kuotaNonJknRequired),
      time_pelayanan: z.number().int(timePelayananRequired),
      durasi_pelayanan: z.number().int(durasiPelayananRequired),
      // status: z.boolean(statusRequired),
    })
    .refine(
      (data) => {
        // Validasi: jika code_bpjs ada, maka kuota_jkn juga harus ada
        if (data.code_bpjs && data.kuota_jkn === undefined) {
          return false;
        }
        return true;
      },
      {
        message: kuotaJknRequiredIfBpjs,
        path: ["kuota_jkn"], // path error
      }
    );

  static UPDATE = z
    .object({
      lokasi_uuid: z.string().min(1, faskesUuidRequired).uuid().optional(),
      dokter_uuid: z.string().min(1, "Dokter UUID Required").uuid().optional(),
      kuota_jkn: z.number().int(kuotaJknRequired).optional(),
      kuota_nonJkn: z.number().int(kuotaNonJknRequired).optional(),
      time_pelayanan: z.number().int(timePelayananRequired).optional(),
      durasi_pelayanan: z.number().int(durasiPelayananRequired).optional(),
    })
    .refine(
      (data) => {
        // Validasi: jika code_bpjs ada, maka kuota_jkn juga harus ada
        if (data.code_bpjs && data.kuota_jkn === undefined) {
          return false;
        }
        return true;
      },
      {
        message: kuotaJknRequiredIfBpjs,
        path: ["kuota_jkn"],
      }
    );
}
