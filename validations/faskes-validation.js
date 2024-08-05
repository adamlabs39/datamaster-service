import { z } from "zod";

export default class FaskesValidation {
  static CREATE = z.object({
    code: z.string().min(3, "Code is required").max(255),
    name: z.string().min(3, "Name is required").max(255),
    status: z.boolean(),
  });

  static UPDATE = z.object({
    code: z.string().min(3, "Code is required").max(255).optional(),
    name: z.string().min(3, "Name is required").max(255).optional(),
    status: z.boolean().optional(),
  });
}
