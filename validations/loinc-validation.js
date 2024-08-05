import { z } from "zod";

export default class LOINCValidation {
  static CREATE = z.object({
    code: z.string().max(255),
    name: z.string().max(255),
    status: z.boolean().optional().nullable(),
  });

  static UPDATE = z.object({
    code: z.string().max(255).optional(),
    name: z.string().max(255).optional(),
    status: z.boolean().optional().nullable(),
  });
}
