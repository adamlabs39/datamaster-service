import { z } from "zod";

import {
  faskesUuidInvalid,
  codeRequired,
  nameRequired,
  qtyBedRequired,
  qtyBedInvalid,
  noRoomRequired,
  noRoomInvalid,
  kategoriRuanganUuidInvalid,
  kelasRuanganRequired,
  statusRequired,
  codeMaxLength,
  nameMaxLength,
  kelasRuanganMaxLength,
} from "./message-validation-error.js";

export default class RuanganValidation {
  static CREATE = z.object({
    faskes_uuid: z.string().uuid(faskesUuidInvalid),
    code: z.string().min(1, codeRequired).max(255, codeMaxLength),
    name: z
      .string()
      .min(1, nameRequired)
      .max(255, nameMaxLength)
      .optional()
      .nullable(),
    qty_bed: z
      .number()
      .int(qtyBedInvalid)
      .min(1, qtyBedRequired)
      .optional()
      .nullable(),
    no_room: z.number().int(noRoomInvalid).min(1, noRoomRequired),
    kategoriRuangan_uuid: z.string().uuid(kategoriRuanganUuidInvalid),
    kelasRuangan: z
      .string()
      .min(1, kelasRuanganRequired)
      .max(255, kelasRuanganMaxLength),
    status: z.boolean(statusRequired),
  });

  static UPDATE = z.object({
    faskes_uuid: z.string().uuid(faskesUuidInvalid).optional(),
    code: z.string().min(1, codeRequired).max(255, codeMaxLength).optional(),
    name: z.string().min(1, nameRequired).max(255, nameMaxLength).optional(),
    qty_bed: z.number().int(qtyBedInvalid).min(1, qtyBedRequired).optional(),
    no_room: z.number().int(noRoomInvalid).min(1, noRoomRequired).optional(),
    kategoriRuangan_uuid: z
      .string()
      .uuid(kategoriRuanganUuidInvalid)
      .optional(),
    kelasRuangan: z
      .string()
      .min(1, kelasRuanganRequired)
      .max(255, kelasRuanganMaxLength)
      .optional(),
    status: z
      .boolean({
        invalid_type_error: statusRequired,
      })
      .optional(),
  });
}
