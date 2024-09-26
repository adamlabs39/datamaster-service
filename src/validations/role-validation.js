import { z } from "zod";

import {
  codeRequired,
  nameRequired,
  statusRequired,
  codeMaxLength,
  nameMaxLength,
} from "./message-validation-error.js";

export default class RoleValidation {
  static CREATE = z.object({
    code: z
      .string({ required_error: codeRequired })
      .min(1, codeRequired)
      .max(255, codeMaxLength),
    name: z
      .string({ required_error: nameRequired })
      .min(1, nameRequired)
      .max(255, nameMaxLength),
    status: z.boolean({ required_error: statusRequired }),
    permissions: z.record(z.any()).nullable().optional(),
  });

  static UPDATE = z.object({
    code: z.string().min(1, codeRequired).max(255, codeMaxLength).optional(),
    name: z.string().min(1, nameRequired).max(255, nameMaxLength).optional(),
    status: z
      .boolean({
        invalid_type_error: statusRequired,
      })
      .optional(),
    permissions: z.record(z.any()).nullable().optional(),
  });
}
