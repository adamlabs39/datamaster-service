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
    organization_uuid: z
      .string()
      .uuid(organizationUuidInvalid)
      .optional()
      .nullable(),
    penjamin_uuid: z.string().uuid(penjaminUuidInvalid),
    komponen_tarif: z.string().min(1, komponenTarifRequired).max(255),
    tarif_layanan: z.number().optional().nullable(),
    persentase: z.number().int().optional().nullable(),
    total: z.number().optional().nullable(),
    kelasRuangan: z.string().min(1, kelasRuanganRequired).max(255),
    status: z.boolean(statusRequired).optional().nullable(),
  });

  static UPDATE = z.object({
    faskes_uuid: z.string().uuid(faskesUuidRequired).optional(),
    tindakan_uuid: z.string().uuid(tindakanUuidRequired).optional(),
    jenis_tarif: z.string().min(1, jenisTarifRequired).max(255).optional(),
    name: z.string().min(1, nameRequired).max(255),
    organization_uuid: z
      .string()
      .uuid(organizationUuidInvalid)
      .optional()
      .nullable(),
    penjamin_uuid: z.string().uuid(penjaminUuidInvalid).optional(),
    komponen_tarif: z
      .string()
      .min(1, komponenTarifRequired)
      .max(255)
      .optional(),
    tarif_layanan: z.number().optional().nullable(),
    persentase: z.number().int().optional().nullable(),
    total: z.number().optional().nullable(),
    kelasRuangan: z.string().min(1, kelasRuanganRequired).max(255).optional(),
    status: z.boolean(statusRequired).optional().nullable(),
  });
}
