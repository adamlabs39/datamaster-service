import { z } from "zod";
import {
  codeAntrianRequired,
  codeBpjsInvalid,
  durasiPelayananRequired,
  faskesUuidRequired,
  kuotaJknRequired,
  kuotaJknRequiredIfBpjs,
  kuotaNonJknRequired,
  lokasiUuidRequired,
  nameRequired,
  sipRequired,
  statusRequired,
  timePelayananRequired,
  titleInvalid,
} from "./message-validation-error.js";

export default class DokterValidation {
  static CREATE = z
    .object({
      faskes_uuid: z.string().min(1, faskesUuidRequired).uuid(),
      code_bpjs: z.string().max(255, codeBpjsInvalid).optional().nullable(),
      code_antrian: z.string().min(1, codeAntrianRequired).max(255),
      name: z.string().min(1, nameRequired).max(255),
      title: z.string().max(25, titleInvalid).optional().nullable(),
      SIP: z.string().min(1, sipRequired).max(255),
      kuota_jkn: z.number().int(kuotaJknRequired),
      kuota_nonJkn: z.number().int(kuotaNonJknRequired),
      time_pelayanan: z.number().int(timePelayananRequired),
      durasi_pelayanan: z.number().int(durasiPelayananRequired),
      lokasi_uuid: z.string().uuid(lokasiUuidRequired),
      status: z.boolean(statusRequired),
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
      faskes_uuid: z.string().min(1, faskesUuidRequired).uuid().optional(),
      code_bpjs: z.string().max(255, codeBpjsInvalid).optional().nullable(),
      code_antrian: z.string().min(1, codeAntrianRequired).max(255).optional(),
      name: z.string().min(1, nameRequired).max(255).optional(),
      title: z.string().max(25, titleInvalid).optional().nullable(),
      SIP: z.string().min(1, sipRequired).max(255).optional(),
      kuota_jkn: z.number().int(kuotaJknRequired).optional(),
      kuota_nonJkn: z.number().int(kuotaNonJknRequired).optional(),
      time_pelayanan: z.number().int(timePelayananRequired).optional(),
      durasi_pelayanan: z.number().int(durasiPelayananRequired).optional(),
      lokasi_uuid: z.string().uuid(lokasiUuidRequired).optional(),
      status: z.boolean(statusRequired).optional(),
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
