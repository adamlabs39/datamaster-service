import { z } from "zod";

export default class RuanganValidation {
  static CREATE = z.object({
    faskes_uuid: z.string().uuid(),
    code: z.string().max(255),
    name: z.string().max(255),
    qty_bed: z.number().int(),
    no_room: z.number().int(),
    kategoriRuangan_uuid: z.string().uuid(),
    kelasRuangan: z.string().max(255),
    status: z.boolean(),
  });

  static UPDATE = z.object({
    faskes_uuid: z.string().uuid().optional(),
    code: z.string().max(255).optional(),
    name: z.string().max(255).optional(),
    qty_bed: z.number().int().optional(),
    no_room: z.number().int().optional(),
    kategoriRuangan_uuid: z.string().uuid().optional(),
    kelasRuangan: z.string().max(255).optional(),
    status: z.boolean().optional(),
  });
}
