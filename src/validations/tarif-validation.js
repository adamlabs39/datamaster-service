import { z } from "zod";

const jenisTarifRequired = "Jenis tarif required";
const codeRequired = "Code required";
const nameRequired = "Name required";
const statusRequired = "Status required";
const unitPelayananRequired = "Unit pelayanan tidak boleh kosong";
const penjaminRequired = "Penjamin required";
const tindakanRequired = "Tindakan required";
const listKomponenTarifRequired = "List komponen tarif required";
const nameTarifKomponenUidRequired = "Name tarif komponen uid required";
const tarifPerKomponenRequired = "Tarif per komponen required";

export default class TarifValidation {
  static #message = [];
  static #path = [];

  static IMPORT = z.array(
    z.object({
      uuid: z.string().uuid({ required_error: "UUID is required" }),
      faskes_uuid: z.string().uuid({ required_error: "Faskes UUID is required" }),
      jenis_tarif: z.string({ required_error: jenisTarifRequired }).min(1, jenisTarifRequired).max(255),
      code: z.string({ required_error: codeRequired }).min(1, codeRequired).max(255),
      name: z.string().max(255),
      grand_total: z.number("Grand total required"),
      mode: z.enum(["Single", "Multiple"], { message: "mode tidak valid", required_error: "Mode required"}),
      is_mcu: z.boolean({message: "is_mcu tidak valid"}),
      status: z.boolean(statusRequired),
    })
  );

  static IMPORT_TARIF_KOMPONEN_TINDAKAN_POLI = z.array(
    z.object({
      uuid: z.string().uuid({ required_error: "UUID is required" }),
      faskes_uuid: z.string().uuid({ required_error: "Faskes UUID is required" }),
      tarif_uuid: z.string().uuid({ required_error: "Tarif UUID is required" }),
      tindakan_uuid: z.string({ required_error: "Tindakan UUID is required" }).uuid({ required_error: "Tindakan UUID is required" }),
      persen_per_komponen: z.number({ required_error: "Persen per komponen tidak boleh kosong" }),
      tarif_uuid: z.string({ required_error: "Tarif UUID is required" }).uuid({ required_error: "Tarif UUID is required" }),
      tarif_per_komponen: z.number({ required_error: "Tarif per komponen tidak boleh kosong" }),
      presentase: z.boolean({ required_error: "Presentase tidak boleh kosong" }),
    })
  );

  static #LIST_TINDAKAN_POLI = z.array(z.object({
    tindakan_uuid: z.string({required_error: "tindakan uuid tidak boleh kosong"}).uuid({message: "uuid tidak valid"}),
    komponen_tarif: z.array(z.object({
      tarif_komponen_uuid: z.string({required_error: "tarif_komponen_uuid tidak boleh kosong"}).uuid({message: "uuid tidak valid"}),
      tarif_per_komponen: z.number({required_error: "tarif_per_komponen tidak boleh kosong"}),
    })).min(1, listKomponenTarifRequired),
    total_harga: z.number({required_error: "total_harga tidak boleh kosong", invalid_type_error: "total_harga harus angka"}),
    presentase: z.boolean({required_error: "presentase tidak boleh kosong", invalid_type_error: "presentase "})
  }))

  static #UNIT_PELAYANAN = z.array(z.object({
    unit_pelayanan: z.enum(["IGD", "Rawat Inap", "Rawat Jalan"], {required_error: "unit pelayanan tidak boleh kosong", invalid_type_error: "unit_pelayanan hanya (IDD, Rawat Inap, Rawat Jalan)"})
  }));
  static #PENJAMIN = z.array(z.object({
    penjamin_uuid: z.string({required_error: "penajamin_uuid tidak boleh kosong"}).uuid({message: "penjamin_uuid tidak boleh kosong"})
  }));




  static IS_MCU_FALSE = z.object({
    faskes_uuid: z.string({required_error: "faskes_uuid tidak boleh kosong"}).uuid({message: "faskes_uuid tidak valid"}),
    jenis_tarif: z.string({ required_error: jenisTarifRequired }).min(1, jenisTarifRequired).max(255),
    code: z.string({ required_error: codeRequired }).min(1, codeRequired).max(255),
    name: z.string({required_error: "nama tidak boleh kosong"}).min(3, "name tidak boleh kurang dari 3 karakter").max(255),
    mode_pilihan_tarif: z.enum(["Single", "Multiple"], {required_error: "mode_pilihan_tarif tidak boleh kosong"}),
    tag_unit_pelayanan: this.#UNIT_PELAYANAN,
    tag_penjamin: this.#PENJAMIN,
    is_mcu: z.boolean({required_error: "is_mcu tidak boleh kosong"}),
    tindakan: this.#LIST_TINDAKAN_POLI,
    grand_total: z.number({required_error: "grand_total tidak boleh kosong"}),
    status: z.boolean({required_error: "status tidak boelh kosong", invalid_type_error: "status harus boolean"})
  })

  static UPDATE_IS_MCU_FALSE = z.object({
    uuid: z.string({required_error: "uuid tidak boleh kosong"}).uuid({message: "uuid tidak valid"}),
    faskes_uuid: z.string({required_error: "faskes_uuid tidak boleh kosong"}).uuid({message: "faskes_uuid tidak valid"}),
    jenis_tarif: z.string({ required_error: jenisTarifRequired }).min(1, jenisTarifRequired).max(255),
    code: z.string({ required_error: codeRequired }).min(1, codeRequired).max(255),
    name: z.string({required_error: "nama tidak boleh kosong"}).min(3, "name tidak boleh kurang dari 3 karakter").max(255),
    mode_pilihan_tarif: z.enum(["Single", "Multiple"], {required_error: "mode_pilihan_tarif tidak boleh kosong"}),
    tag_unit_pelayanan: this.#UNIT_PELAYANAN,
    tag_penjamin: this.#PENJAMIN,
    is_mcu: z.boolean({required_error: "is_mcu tidak boleh kosong"}),
    tindakan: this.#LIST_TINDAKAN_POLI,
    grand_total: z.number({required_error: "grand_total tidak boleh kosong"}),
    status: z.boolean({required_error: "status tidak boelh kosong", invalid_type_error: "status harus boolean"})
  })




  static IS_MCU_TRUE = z.object({
    jenis_tarif: z.string({ required_error: jenisTarifRequired }).min(1, jenisTarifRequired).max(255),
    code: z.string({ required_error: codeRequired }).min(1, codeRequired).max(255),
    name: z.string({required_error: "nama tidak boleh kosong"}).min(3, "name tidak boleh kurang dari 3 karakter").max(255),
    mode_pilihan_tarif: z.enum(["Single", "Multiple"], {required_error: "mode_pilihan_tarif tidak boleh kosong"}),
    unit_pelayanan: this.#UNIT_PELAYANAN,
    penjamin: this.#PENJAMIN,
    is_mcu: z.boolean({required_error: "is_mcu tidak boleh kosong"}),
    tindakan: this.#LIST_TINDAKAN_POLI,
    grand_total: z.number({required_error: "grand_total tidak boleh kosong"}),
    status: z.boolean({required_error: "status tidak boelh kosong", invalid_type_error: "status harus boolean"})
  })
















  static CREATE_TINDAKAN_IS_MCU_TRUE = z.object({
      jenis_tarif: z.string({ required_error: jenisTarifRequired }).min(1, jenisTarifRequired).max(255),
      code: z.string({ required_error: codeRequired }).min(1, codeRequired).max(255),
      name: z.string({required_error: "nama tidak boleh kosong"}).min(3, "name tidak boleh kurang dari 3 karakter").max(255),
      mode_pilihan_tarif: z.enum(["Single", "Multiple"], {required_error: "mode_pilihan_tarif tidak boleh kosong"}),
      is_mcu: z.boolean({required_error: "is_mcu tidak boleh kosong"}),
      tindakan_poli: z.array(
        z.object({
          tindakan_uuid: z.string({required_error: "tindakan uuid tidak boleh kosong"}).uuid({message: "uuid tidak valid"}),
          list_komponen_tarif: z.array(z.object({
            tarif_komponen_uuid: z.string({required_error: "tarif_komponen_uuid tidak boleh kosong"}).uuid({message: "uuid tidak valid"}),
            tarif_per_komponen: z.number({required_error: "tarif_per_komponen tidak boleh kosong"}),
          })).min(1, listKomponenTarifRequired),
      })).min(1, tindakanRequired),





      grand_total: z.number("Grand total required"),
      status: z.boolean(statusRequired),
      unit_pelayanan: z.array(
          z.object({
            unit_pelayanan: z.number().int(unitPelayananRequired),
            name: z.string(unitPelayananRequired).min(1).max(255).nullable().optional(),
          })
        ).min(1, unitPelayananRequired),
      penjamin: z.array(
          z.object({
            penjamin_uuid: z.string().uuid({ required_error: penjaminRequired }),
            harga: z.number().nullable().optional(),
            name: z.string({ required_error: penjaminRequired }).min(1).max(255).nullable().optional(),
          })
        ).min(1, penjaminRequired),
        tarif_lab: 
        z.array(
          z.object({
            tarif_lab_uuid: z.string().uuid("uuid tidak valid")
          })
        ),
    })
    .refine(values => {
      let totalWrong = 0;
      if(values.name){
        if(values.name.trim().length === 0){
          totalWrong++;
          this.#message.push("name tidak boleh kosong");
          this.#path.push("name");
        }
        return;
      }
      if(values.is_mcu) {
        if(values.tarif_lab && values.tarif_lab.length <= 0){
          totalWrong++;
          this.#message.push("tarif_lab tidak boleh kosong")
          this.#path.push("tarif_lab")
        }
        return;
      }
      return totalWrong >= 0 ? false : true;
    },{
      message: this.#message,
      path: this.#path
    });

  static CREATE_TINDAKAN_IS_MCU_FALSE = z
    .object({
      jenis_tarif: z.string({ required_error: jenisTarifRequired }).min(1, jenisTarifRequired).max(255),
      code: z.string({ required_error: codeRequired }).min(1, codeRequired).max(255),
      name: z.string({required_error: "name tidak boleh kosong"}).max(255).min(3, "nama harus lebih dari 3 karakter"),
      mode: z.string().min(1, "Mode required").max(255),
      grand_total: z.number("Grand total required"),
      is_mcu: z.boolean(),
      status: z.boolean(statusRequired),
      unit_pelayanan: z.array(
          z.object({
            unit_pelayanan: z.number().int(unitPelayananRequired),
            name: z.string(unitPelayananRequired).min(1).max(255).nullable().optional(),
          })).min(1, unitPelayananRequired),
      penjamin: z
        .array(
          z.object({
            penjamin_uuid: z.string().uuid({ required_error: penjaminRequired }),
            harga: z.number().nullable().optional(),
            name: z.string({ required_error: penjaminRequired }).min(1).max(255).nullable().optional(),
          })
        ).min(1, penjaminRequired),
      tindakan_poli: z.array(
          z.object({
            tindakan_uuid: z.string(tindakanRequired).uuid(),
            list_komponen_tarif: z.array(
                z.object({
                  tarif_komponen_uuid: z.string().uuid(nameTarifKomponenUidRequired),
                  tarif_per_komponen: z.number(tarifPerKomponenRequired),
                })
              ).min(1, listKomponenTarifRequired),
          })
        ).min(1, tindakanRequired),
      tarif_lab: z.array(
          z.object({
            tarif_lab_uuid: z.string().uuid("uuid tidak valid").nullable().optional()
          }).optional()
        ),
    })

  static CREATE_RUANGAN = z.object({
    jenis_tarif: z
      .string({ required_error: jenisTarifRequired })
      .min(1, jenisTarifRequired)
      .max(255),
    code: z
      .string({ required_error: codeRequired })
      .min(1, codeRequired)
      .max(255),
    name: z.string({required_error: "nama tidak boleh kosong"}),
    unit_pelayanan: z.number({ required_error: unitPelayananRequired }).int(),
    ruangan_uuid: z
      .string({ required_error: "Ruangan tidak boleh kosong" })
      .uuid(),
    tarif_penjamin: z
      .array(
        z.object({
          penjamin_uuid: z.string().uuid({ required_error: penjaminRequired }),
          harga: z.number({
            required_error: "Harga tarif penjamin tidak boleh kosong..",
          }),
          name: z
            .string({ required_error: penjaminRequired })
            .min(1)
            .max(255)
            .nullable()
            .optional()
        })
      )
      .min(1, penjaminRequired),
  }).refine(values => values.name.trim().length > 0, {
    message: "name tidak boleh kosong",
    path: [
      "name"
    ]
  });

  static UPDATE_TINDAKAN = z
    .object({
      jenis_tarif: z
        .string({ required_error: jenisTarifRequired })
        .min(1, jenisTarifRequired)
        .max(255)
        .optional(),
      code: z
        .string({ required_error: codeRequired })
        .min(1, codeRequired)
        .max(255)
        .optional(),
      name: z.string(),
      mode: z.string().min(1, "Mode required").max(255).optional(),
      grand_total: z.number("Grand total required").optional(),
      is_mcu: z.boolean().optional(),
      status: z.boolean(statusRequired).optional(),
      unit_pelayanan: z
        .array(
          z.object({
            unit_pelayanan: z.number().int(unitPelayananRequired).optional(),
            name: z
              .string(unitPelayananRequired)
              .min(1)
              .max(255)
              .nullable()
              .optional(),
          })
        )
        .min(1, unitPelayananRequired)
        .optional(),
      penjamin: z
        .array(
          z.object({
            penjamin_uuid: z
              .string()
              .uuid({ required_error: penjaminRequired }),
            harga: z.number().nullable().optional(),
            name: z
              .string({ required_error: penjaminRequired })
              .min(1)
              .max(255)
              .nullable()
              .optional(),
          })
        )
        .min(1, penjaminRequired)
        .optional(),
      tindakan_poli: z
        .array(
          z.object({
            tindakan_uuid: z.string(tindakanRequired).uuid().optional(),
            list_komponen_tarif: z
              .array(
                z.object({
                  tarif_komponen_uuid: z
                    .string()
                    .uuid(nameTarifKomponenUidRequired)
                    .optional(),
                  tarif_per_komponen: z
                    .number(tarifPerKomponenRequired)
                    .optional(),
                })
              )
              .min(1, listKomponenTarifRequired)
              .optional(),
          })
        )
        .min(1, tindakanRequired)
        .optional(),
      tarif_lab: z
        .array(
          z.object({
            tarif_lab_uuid: z
              .string()
              .uuid("Tarif lab UUID is required")
              .optional(),
          }).optional()
        )
        .optional(),
    })
    .refine(
      (data) => {
        if (data.is_mcu === true) {
          if(data.tarif_lab.length === 0){
            this.#message.push("Tarif lab tidak boleh kosong")
            this.#path.push("tarif_lab")
            return data.tarif_lab && data.tarif_lab.length > 0;
          }
          return;
        }
        if(data.name.trim().length > 0) {
          this.#message.push("nama tidak boleh kosong");
          this.#path.push("name")
          return false;
        }
        return true;
      },
      {
        message: "Tarif lab is required",
        path: ["tarif_lab"],
      }
    );

  static UPDATE_RUANGAN = z.object({
    jenis_tarif: z
      .string({ required_error: jenisTarifRequired })
      .min(1, jenisTarifRequired)
      .max(255)
      .optional(),
    code: z
      .string({ required_error: codeRequired })
      .min(1, codeRequired)
      .max(255)
      .optional(),
    unit_pelayanan: z
      .number({ required_error: unitPelayananRequired })
      .int()
      .optional(),
    ruangan_uuid: z
      .string({ required_error: "Ruangan tidak boleh kosong" })
      .uuid()
      .optional(),
    name: z.string(),
    tarif_penjamin: z
      .array(
        z.object({
          penjamin_uuid: z
            .string()
            .uuid({ required_error: penjaminRequired })
            .optional(),
          harga: z
            .number({
              required_error: "Harga tarif penjamin tidak boleh kosong..",
            })
            .optional(),
          name: z
            .string({ required_error: penjaminRequired })
            .min(1)
            .max(255)
            .nullable()
            .optional(),
        })
      )
      .min(1, penjaminRequired)
      .optional(),
  }).refine(values => values.name.trim().length > 0, 
  {
    message: "name tidak boleh kosong",
    path: [
      "name"
    ]
  });
}
