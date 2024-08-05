import { z } from "zod";

export default class SuratValidation {
  static CREATE = z.object({
    faskes_uuid: z.string().uuid(),
    code: z.string().max(255),
    name: z.string().max(255),
    kategori_surat: z.string().max(255),
    isi_surat: z.string().max(500).optional().nullable(),
    organization_uuid: z.string().uuid(),
    status: z.boolean(),
  });

  static UPDATE = z.object({
    faskes_uuid: z.string().uuid().optional(),
    code: z.string().max(255).optional(),
    name: z.string().max(255).optional(),
    kategori_surat: z.string().max(255).optional(),
    isi_surat: z.string().max(500).optional().nullable(),
    organization_uuid: z.string().uuid().optional(),
    status: z.boolean().optional(),
  });
}
