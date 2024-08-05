import { z } from "zod";

export default class KategoriRuanganValidation {
  static CREATE = z.object({
    faskes_uuid: z.string().uuid(),
    code: z.string().max(255),
    name: z.string().max(255),
    status: z.boolean().optional().nullable(),
  });

  static UPDATE = z.object({
    faskes_uuid: z.string().uuid().optional(),
    code: z.string().max(255).optional(),
    name: z.string().max(255).optional(),
    status: z.boolean().optional().nullable(),
  });
}
