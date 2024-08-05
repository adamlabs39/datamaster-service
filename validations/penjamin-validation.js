import { z } from "zod";

export default class PenjaminValidation {
  static CREATE = z.object({
    faskes_uuid: z.string().uuid(),
    code: z.string().max(255),
    name: z.string().max(255),
    phone: z.string().max(15).optional().nullable(),
    address: z.string().max(255).optional().nullable(),
    status: z.boolean(),
  });

  static UPDATE = z.object({
    faskes_uuid: z.string().uuid().optional(),
    code: z.string().max(255).optional(),
    name: z.string().max(255).optional(),
    phone: z.string().max(15).optional().nullable(),
    address: z.string().max(255).optional().nullable(),
    status: z.boolean().optional(),
  });
}
