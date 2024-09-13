import { z } from "zod";
import { statusRequired } from "./message-validation-error.js";

export default class GigiValidation {
  static CREATE = z.object({
    code: z
      .string({ required_error: "Code tidak boleh kosong" })
      .min(1)
      .max(255),
    display: z
      .string({ required_error: "Display tidak boleh kosong" })
      .min(1)
      .max(255),
    name: z.number({ required_error: "Name tidak boleh kosong" }).int(),
    status: z.boolean({ required_error: statusRequired }),
  });

  static UPDATE = z.object({
    code: z
      .string({ required_error: "Code tidak boleh kosong" })
      .min(1)
      .max(255)
      .optional(),
    display: z
      .string({ required_error: "Display tidak boleh kosong" })
      .min(1)
      .max(255)
      .optional(),
    name: z
      .number({ required_error: "Name tidak boleh kosong" })
      .int()
      .optional(),
    status: z.boolean({ required_error: statusRequired }).optional(),
  });
}
