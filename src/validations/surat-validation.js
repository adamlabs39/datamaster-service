import { z } from "zod";
import {
  codeRequired,
  nameRequired,
  statusRequired,
  codeMaxLength,
  nameMaxLength,
  isiSuratMaxLength,
} from "./message-validation-error.js";

export default class SuratValidation {
  static CREATE = z.object({
    code: z
      .string({ required_error: codeRequired })
      .min(1, codeRequired)
      .max(255, codeMaxLength),
    name: z
      .string({ required_error: nameRequired })
      .min(1, nameRequired)
      .max(255, nameMaxLength),
    isi_surat: z
      .string({ required_error: "Isi surat tidak boleh kosong" })
      .max(500, isiSuratMaxLength)
      .nullable()
      .optional(),
    status: z.boolean({
      required_error: statusRequired,
      invalid_type_error: statusRequired,
    }),
  });

  static UPDATE = z.object({
    code: z.string().min(1, codeRequired).max(255, codeMaxLength).optional(),
    name: z.string().min(1, nameRequired).max(255, nameMaxLength).optional(),
    isi_surat: z.string().max(500, isiSuratMaxLength).nullable().optional(),
    status: z
      .boolean({
        required_error: statusRequired,
        invalid_type_error: statusRequired,
      })
      .optional(),
  });
}
