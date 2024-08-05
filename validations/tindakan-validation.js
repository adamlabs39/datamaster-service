import { z } from "zod";

export default class TindakanValidation {
  static CREATE = z.object({
    faskes_uuid: z.string().uuid(),
    code: z.string().max(255),
    SNOMED_uuid: z.string().max(255).optional().nullable(),
    ICD9_uuid: z.string().max(255).optional().nullable(),
    name: z.string().max(255),
    mode: z.boolean(),
    status: z.boolean(),
  });

  static UPDATE = z.object({
    faskes_uuid: z.string().uuid().optional(),
    code: z.string().max(255).optional(),
    SNOMED_uuid: z.string().max(255).optional().nullable(),
    ICD9_uuid: z.string().max(255).optional().nullable(),
    name: z.string().max(255).optional(),
    mode: z.boolean().optional(),
    status: z.boolean().optional(),
  });
}
