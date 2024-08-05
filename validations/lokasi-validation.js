import { z } from "zod";

export default class LokasiValidation {
  static CREATE = z.object({
    faskes_uuid: z.string().uuid(),
    code: z.string().max(255),
    code_bpjs: z.string().max(255).optional().nullable(),
    code_satuSehat: z.string().max(255).optional().nullable(),
    name: z.string().max(255),
    description: z.string().max(255),
    phone: z.string().max(255),
    status: z.boolean(),
  });

  static UPDATE = z.object({
    faskes_uuid: z.string().uuid().optional(),
    code: z.string().max(255).optional(),
    code_bpjs: z.string().max(255).optional().nullable(),
    code_satuSehat: z.string().max(255).optional().nullable(),
    name: z.string().max(255).optional(),
    description: z.string().max(255).optional(),
    phone: z.string().max(255).optional(),
    status: z.boolean().optional(),
  });
}
