import { z } from "zod";

export default class TarifPenjaminValidation {
  static CREATE = z.object({
    penjamin_uuid: z
      .string({ required_error: "Penjamin uuid tidak boleh kosong" })
      .uuid(),
    harga: z
      .number({ required_error: "Harga tidak boleh kosong" })
      .nullable()
      .optional(),
  });

  static UPDATE = z.object({
    penjamin_uuid: z
      .string({ required_error: "Penjamin uuid tidak boleh kosong" })
      .uuid()
      .optional(),
    harga: z
      .number({ required_error: "Harga tidak boleh kosong" })
      .nullable()
      .optional(),
  });
}
