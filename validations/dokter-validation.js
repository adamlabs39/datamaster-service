import { z } from "zod";

export default class DokterValidation {
  static CREATE = z
    .object({
      faskes_uuid: z.string().uuid(),
      code_bpjs: z.string().max(255).optional().nullable(),
      code_antrian: z.string().max(255),
      name: z.string().max(255),
      title: z.string().max(25).optional().nullable(),
      SIP: z.string().max(255),
      kuota_jkn: z.number().int(),
      kuota_nonJkn: z.number().int(),
      time_pelayanan: z.number().int(),
      durasi_pelayanan: z.number().int(),
      lokasi_uuid: z.string().uuid(),
      status: z.boolean(),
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
        message: "Kuota JKN harus ada jika Code BPJS ada",
        path: ["kuota_jkn"], // path error
      }
    );

  static UPDATE = z
    .object({
      faskes_uuid: z.string().uuid().optional(),
      code_bpjs: z.string().max(255).optional().nullable(),
      code_antrian: z.string().max(255).optional(),
      name: z.string().max(255).optional(),
      title: z.string().max(25).optional(),
      SIP: z.string().max(255).optional(),
      kuota_jkn: z.number().int().optional(),
      kuota_nonJkn: z.number().int().optional(),
      time_pelayanan: z.date().optional(),
      durasi_pelayanan: z.number().int().optional(),
      lokasi_uuid: z.string().uuid().optional(),
      status: z.boolean().optional(),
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
        message: "Kuota JKN harus ada jika Code BPJS ada",
        path: ["kuota_jkn"], // path error
      }
    );
}
