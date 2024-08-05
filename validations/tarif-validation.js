import { z } from "zod";

export default class TarifValidation {
  static CREATE = z.object({
    faskes_uuid: z.string().uuid(),
    tindakan_uuid: z.string().uuid(),
    jenis_tarif: z.string().max(255),
    name: z.string().max(255),
    organization_uuid: z.string().uuid().optional().nullable(),
    penjamin_uuid: z.string().uuid(),
    komponen_tarif: z.string().max(255),
    tarif_layanan: z.number().optional().nullable(),
    persentase: z.number().int().optional().nullable(),
    total: z.number().optional().nullable(),
    kelasRuangan: z.string().max(255),
    status: z.boolean().optional().nullable(),
  });

  static UPDATE = z.object({
    faskes_uuid: z.string().uuid().optional(),
    tindakan_uuid: z.string().uuid().optional(),
    jenis_tarif: z.string().max(255).optional(),
    name: z.string().max(255).optional(),
    organization_uuid: z.string().uuid().optional().nullable(),
    penjamin_uuid: z.string().uuid().optional(),
    komponen_tarif: z.string().max(255).optional(),
    tarif_layanan: z.number().optional().nullable(),
    persentase: z.number().int().optional().nullable(),
    total: z.number().optional().nullable(),
    kelasRuangan: z.string().max(255).optional(),
    status: z.boolean().optional().nullable(),
  });
}
