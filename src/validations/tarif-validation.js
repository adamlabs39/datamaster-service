import { z } from "zod";
import {
  faskesUuidRequired,
  jenisTarifRequired,
  kelasRuanganRequired,
  komponenTarifRequired,
  nameRequired,
  organizationUuidInvalid,
  penjaminUuidInvalid,
  statusRequired,
  tindakanUuidRequired,
} from "./message-validation-error.js";

export default class TarifValidation {
  static CREATE = z.object({
    faskes_uuid: z.string().uuid(faskesUuidRequired),
    tindakan_uuid: z.string().uuid(tindakanUuidRequired),
    jenis_tarif: z.string().min(1, jenisTarifRequired).max(255),
    name: z.string().min(1, nameRequired).max(255),
    // organization_uuid: z.string().uuid(organizationUuidInvalid),
    penjamin_uuid: z.string().uuid(penjaminUuidInvalid),
    komponen_tarif: z.string().min(1, komponenTarifRequired).max(255),
    tarif_komponen: z.number("Tarif komponen required"),
    grand_total: z.number("Grand total required"),
    mode: z.string().min(1, "Mode required").max(255),
    ruangan_uuid: z.string().min(1, "Rangan UUID required").max(255),
    harga_bed: z.number("Harga bed required"),
    unit_pelayanan: z.number("Tarif Pelayanan required").int(),
    status: z.boolean(statusRequired),
  });

  static UPDATE = z.object({
    faskes_uuid: z.string().uuid(faskesUuidRequired).optional(),
    tindakan_uuid: z.string().uuid(tindakanUuidRequired).optional(),
    jenis_tarif: z.string().min(1, jenisTarifRequired).max(255).optional(),
    name: z.string().min(1, nameRequired).max(255).optional(),
    // organization_uuid: z.string().uuid(organizationUuidInvalid).optional(),
    penjamin_uuid: z.string().uuid(penjaminUuidInvalid).optional(),
    komponen_tarif: z
      .string()
      .min(1, komponenTarifRequired)
      .max(255)
      .optional(),
    tarif_komponen: z.number("Tarif komponen required").optional(),
    grand_total: z.number("Grand total required").optional(),
    mode: z.string().min(1, "Mode required").max(255).optional(),
    ruangan_uuid: z.string().min(1, "Rangan UUID required").max(255).optional(),
    harga_bed: z.number("Harga bed required").optional(),
    unit_pelayanan: z.number("Tarif Pelayanan required").int().optional(),
    status: z.boolean(statusRequired).optional(),
  });
}
