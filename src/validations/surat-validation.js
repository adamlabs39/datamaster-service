import { z } from "zod";
import {
  faskesUuidInvalid,
  codeRequired,
  nameRequired,
  kategoriSuratRequired,
  organizationUuidInvalid,
  statusRequired,
  codeMaxLength,
  nameMaxLength,
  kategoriSuratMaxLength,
  isiSuratMaxLength,
} from "./message-validation-error.js";

export default class SuratValidation {
  static CREATE = z.object({
    faskes_uuid: z.string().uuid(faskesUuidInvalid),
    code: z.string().min(1, codeRequired).max(255, codeMaxLength),
    name: z.string().min(1, nameRequired).max(255, nameMaxLength),
    kategori_surat: z
      .string()
      .min(1, kategoriSuratRequired)
      .max(255, kategoriSuratMaxLength),
    isi_surat: z.string().max(500, isiSuratMaxLength).optional().nullable(),
    organization_uuid: z.string().uuid(organizationUuidInvalid),
    status: z.boolean({
      required_error: statusRequired,
      invalid_type_error: statusRequired,
    }),
  });

  static UPDATE = z.object({
    faskes_uuid: z.string().uuid(faskesUuidInvalid).optional(),
    code: z.string().min(1, codeRequired).max(255, codeMaxLength).optional(),
    name: z.string().min(1, nameRequired).max(255, nameMaxLength).optional(),
    kategori_surat: z
      .string()
      .min(1, kategoriSuratRequired)
      .max(255, kategoriSuratMaxLength)
      .optional(),
    isi_surat: z.string().max(500, isiSuratMaxLength).optional().nullable(),
    organization_uuid: z.string().uuid(organizationUuidInvalid).optional(),
    status: z
      .boolean({
        invalid_type_error: statusRequired,
      })
      .optional(),
  });
}
