import { z } from "zod";
import { codeRequired, nameRequired } from "./message-validation-error.js";

export default class ActionMenuValidation {
  static CREATE = z.object({
    sub_menu_id: z
      .number({ required_error: "Sub menu id tidak boleh kosong" })
      .int("Sub menu id tidak boleh kosong"),
    code: z
      .string({ required_error: codeRequired })
      .min(1, codeRequired)
      .max(255),
    name: z
      .string({ required_error: nameRequired })
      .min(1, nameRequired)
      .max(255),
  });

  static UPDATE = z.object({
    sub_menu_id: z
      .number({ required_error: "Sub menu id tidak boleh kosong" })
      .int("Sub menu id tidak boleh kosong")
      .optional(),
    code: z
      .string({ required_error: codeRequired })
      .min(1, codeRequired)
      .max(255)
      .optional(),
    name: z
      .string({ required_error: nameRequired })
      .min(1, nameRequired)
      .max(255)
      .optional(),
  });
}
