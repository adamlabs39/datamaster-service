import { z } from "zod";

export default class TarifPelayananValidation {
  static CREATE = z.object({
    tarif_uuid: z
      .string({ required_error: "Tarif uuid tidak boleh kosong" })
      .uuid(),
    unit_pelayanan: z
      .number({ required_error: "Unit pelayanan tidak boleh kosong" })
      .int(),
  });

  static UPDATE = z.object({
    tarif_uuid: z
      .string({ required_error: "Tarif uuid tidak boleh kosong" })
      .uuid()
      .optional(),
    unit_pelayanan: z
      .number({ required_error: "Unit pelayanan tidak boleh kosong" })
      .int()
      .optional(),
  });
}
