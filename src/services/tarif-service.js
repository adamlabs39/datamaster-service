import TarifRepository from "../repositories/tarif-repository.js";
import TarifValidation from "../validations/tarif-validation.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import successResponse from "../response/result-response.js";
import {
  messageErrorConflict,
  messageErrorDataNotFound,
  messageErrorDelete,
  messageErrorEdit,
  messageErrorShow,
  messageErrorUuidNotValid,
  messageSuccessDelete,
  messageSuccessEdit,
  messageSuccessExport,
  messageSuccessSave,
  messageSuccessShow,
} from "../validations/message-validation-error.js";
import ConflictException from "../errors/conflict-exception.js";
import Utils from "../helpers/utils.js";
import BadRequestException from "../errors/bad_request-exception.js";
import NotFoundException from "../errors/notfound-exception.js";
// import TarifPelayananService from "./tarif_pelayanan-service.js";
// import TarifPenjaminService from "./tarif_penjamin-service.js";
import TarifKomponenTindakanPoliService from "./tarif_komponen_tindakan_poli-service.js";
import sequelizeInstance from "@adameds/model-sdk/instance";
import TarifLabService from "./tarif_lab-service.js";
import TarifRuanganService from "./tarif_ruangan-service.js";
import PenjaminService from "./penjamin-service.js";
import RuanganService from "./ruangan-service.js";
import KategoriRuanganService from "./kategori_ruangan-service.js";
import Result from "../response/result.js";
import TindakanService from "./tindakan-service.js";
import NameTarifKomponenService from "./name_tarif_komponen-service.js";
import { isCodeOrnameAlredyExist, isThereDuplicate, isUuidExist, parseExcel } from "../helpers/helper.js";
import { uuidv7 } from "uuidv7";
import TarifKomponenTindakanPoliRepository from "../repositories/tarif_komponen_tindakan_poli-repository.js";
import TindakanRepository from "../repositories/tindakan-repository.js";
import { HttpException, HttpStatus } from "../errors/http-exception.js";
import { generateErrorResponse, generateSuccessResponse } from "../helpers/generate-message.js";
import NameTarifKomponenRepository from "../repositories/name_tarif_komponen-repository.js";
import PenjaminRepository from "../repositories/penjamin-repository.js";
// import TarifPenjaminRepository from "../repositories/tarif_penjamin-repository.js";
// import TarifPelayananRepository from "../repositories/tarif_pelayanan-repository.js";
// import TarifPenjaminValidation from "../validations/tarif_penjamin-validation.js";
// import TarifPelayananValidation from "../validations/tarif_pelayanan-validation.js";
import { NameTarifKomponenModel, PenjaminModel, TarifModel, TindakanModel } from "@adameds/model-sdk/datamaster";

export default class TarifService {
  static async importTarif(pathFile, faskestUuid) {
    // const data = await parseExcel(pathFile);
    // let tarif = new Array();
    // const tarifKomponenTindakanPoliList = new Array();
    // const tarifPenjaminList = new Array();
    // const tarifPelayananList = new Array();
    // const isTarifAlredyExist = [];
    // const isTindakanAlredyExist = [];
    // const isPenjaminAlredyExist = [];
    // const isPelayananALredyExist = [];
    // data.eachRow((row, rowNumber) => {
    //   if (rowNumber === 1) return;
    //   let tarifuuid;
    //   let tarifTindakanPoliUuid = uuidv7();
    //   let tarifPenjaminUuid = uuidv7();
    //   let tarifPelayananUuid = uuidv7();
    //   if (!isTarifAlredyExist.includes(row.values[1])) {
    //     tarifuuid = uuidv7();
    //     tarif.push({
    //       uuid: tarifuuid,
    //       faskes_uuid: faskestUuid,
    //       jenis_tarif: row.values[2],
    //       code: row.values[3],
    //       name: row.values[4],
    //       mode: row.values[5],
    //       komponen_tarif: row.values[9],
    //       grand_total: this.stirngToDouble(row.values[13]),
    //       is_mcu: row.values[14].toLowerCase().trimEnd() === "true" ? true : false,
    //       list_tarif_lab: row.values[15],
    //       status: true,
    //     });
    //     isTarifAlredyExist.push(row.values[1]);
    //   }
    //   if(!isTindakanAlredyExist.includes(row.values[8])){
    //     tarifKomponenTindakanPoliList.push({
    //       uuid: tarifTindakanPoliUuid,
    //       code: row.values[3],
    //       faskes_uuid: faskestUuid,
    //       nama_tindakan: row.values[8],
    //       persen_per_komponen: row.values[11] === "-" ? 0 : row.values[11],
    //       komponen_tarif: row.values[9],
    //       tarif_per_komponen: this.stirngToDouble(row.values[12]),
    //       presentase: row.values[10].toLowerCase().trimEnd() == "true"? true : false,
    //     });
    //     isTindakanAlredyExist.push(row.values[8]);
    //   }

    //   if(!isPenjaminAlredyExist.includes(row.values[7])){
    //     tarifPenjaminList.push({
    //       uuid: tarifPenjaminUuid,
    //       faskes_uuid: faskestUuid,
    //       metode_pembayaran: row.values[7],
    //       code: row.values[3],
    //       harga: this.stirngToDouble(row.values[13]),
    //     });
    //     isPenjaminAlredyExist.push(row.values[7]);
    //   }

    //   let unitPelayanan;
    //   if(row.values[6].toLowerCase() === "igd") {
    //     unitPelayanan = 0;
    //   } else if(row.values[6].toLowerCase() === "rawat jalan") {
    //     unitPelayanan = 1;
    //   } else if(row.values[6].toLowerCase() === "rawat inap") {
    //     unitPelayanan = 2;
    //   }

    //   if(!isPelayananALredyExist.includes(unitPelayanan)){
    //     tarifPelayananList.push({
    //       uuid: tarifPelayananUuid,
    //       faskes_uuid: faskestUuid,
    //       code: row.values[3],
    //       unit_pelayanan: unitPelayanan,
    //     });
    //     isPelayananALredyExist.push(unitPelayanan);
    //   }
    // });

    // tarifKomponenTindakanPoliList.forEach((tkp, index) => {
    //   const trf = tarif.find(t => t.code == tkp.code);
    //   tarifKomponenTindakanPoliList[index].tarif_uuid = trf.uuid;
    //   delete tarifKomponenTindakanPoliList[index].code;
    // });
    
    // tarifPenjaminList.forEach((tp, index) => {
    //   const trf = tarif.find(t => t.code == tp.code);
    //   tarifPenjaminList[index].tarif_uuid = trf.uuid;
    //   delete tarifPenjaminList[index].code;
    // })

    // tarifPelayananList.forEach((tpl, index) => {
    //   const trf = tarif.find(t => t.code == tpl.code);
    //   tarifPelayananList[index].tarif_uuid = trf.uuid;
    //   delete tarifPelayananList[index].code;
    // });

    // // ADA KAITANYA DEGAN MODUL LAB (SGOT, SGPT, DLL)
    // // SET TINDAKAN UUID
    // const tindakanList = await TindakanRepository.findAllByNameIn(tarifKomponenTindakanPoliList.map((t) => t.nama_tindakan));
    // tarifKomponenTindakanPoliList.forEach((t, index) => {
    //   if (t === undefined) return;
    //   const tindakan = tindakanList.find((tindakan) => tindakan.name.toLowerCase() === t.nama_tindakan.toLowerCase());
    //   if (tindakan) {
    //     tarifKomponenTindakanPoliList[index].tindakan_uuid = tindakan.uuid;
    //     delete tarifKomponenTindakanPoliList[index].nama_tindakan;
    //   } else {
    //     delete tarifKomponenTindakanPoliList[index].nama_tindakan;
    //     throw new HttpException(generateErrorResponse("Gagal", "invalid", "tindakan tidak ditemukan"), HttpStatus.BAD_REQUEST);
    //   }
    // });

    // // SET KOMPONEN TARIF UUID
    // const komponenTarifList = await NameTarifKomponenRepository.findByNameIn(tarif.map((t) => t.komponen_tarif));
    // tarif.forEach((t, index) => {
    //   const komponenTarif = komponenTarifList.find((komponen) => komponen.name.toLowerCase() === t.komponen_tarif.toLowerCase());
    //   if (komponenTarif) {
    //     tarif[index].komponen_tarif_uuid = komponenTarif.uuid;
    //     delete tarif[index].komponen_tarif;
    //   } else {
    //     delete tarif[index].komponen_tarif;
    //     throw new HttpException(generateErrorResponse("Gagal", "invalid", "komponen tarif tidak ditemukan"), HttpStatus.BAD_REQUEST);
    //   }
    // });

    // // SET KOMPONEN TARIF UUID
    // tarifKomponenTindakanPoliList.forEach((t, index) => {
    //   const komponenTarif = komponenTarifList.find((komponen) => komponen.name.toLowerCase() === t.komponen_tarif.toLowerCase());
    //   if (komponenTarif) {
    //     tarifKomponenTindakanPoliList[index].tarif_komponen_uuid = komponenTarif.uuid;
    //     delete tarifKomponenTindakanPoliList[index].komponen_tarif;
    //   } else {
    //     delete tarifKomponenTindakanPoliList[index].komponen_tarif;
    //     throw new HttpException(generateErrorResponse("Gagal", "invalid", "tindakan tidak ditemukan"), HttpStatus.BAD_REQUEST);
    //   }
    // });

    // const tarifPenjamain = await PenjaminRepository.findAllByNameIn(tarifPenjaminList.map((t) => t.metode_pembayaran), faskestUuid);
    // tarifPenjaminList.forEach((t, index) => {
    //   const penjamin = tarifPenjamain.find((penjamin) => penjamin.name === t.metode_pembayaran);
    //   if (penjamin) {
    //     tarifPenjaminList[index].penjamin_uuid = penjamin.uuid;
    //     delete tarifPenjaminList[index].metode_pembayaran;
    //   } else {
    //     delete tarifPenjaminList[index].metode_pembayaran;
    //     throw new HttpException(generateErrorResponse("Gagal", "invalid", "Penjamin tidak ditemukan"), HttpStatus.BAD_REQUEST);
    //   }
    // });
    // isThereDuplicate(tarif.map(t => t.code.toLowerCase()), "code");
    // ZodValidator.validate(TarifValidation.IMPORT, tarif);
    // ZodValidator.validate(TarifPenjaminValidation.IMPORT, tarifPenjaminList);
    // ZodValidator.validate(TarifPelayananValidation.IMPORT, tarifPelayananList);
    // ZodValidator.validate(TarifValidation.IMPORT_TARIF_KOMPONEN_TINDAKAN_POLI, tarifKomponenTindakanPoliList);
    // await sequelizeInstance.transaction(async (transaction) => {
    //   await Promise.all([
    //     TarifRepository.saveAll(tarif, transaction),
    //     TarifKomponenTindakanPoliRepository.saveAll(tarifKomponenTindakanPoliList, transaction),
    //     TarifPenjaminRepository.saveAll(tarifPenjaminList, transaction),
    //     TarifPelayananRepository.saveAll(tarifPelayananList, transaction),
    //   ]);
    // });
    // return generateSuccessResponse("Berhasil import tarif");
  }

  static stirngToDouble(currency) {
    const cleanedString = currency.replace(/Rp\.|\s|,|(\.\d{2})$/g, "").replace(/\./g, "");
    const number = parseFloat(cleanedString);
    return isNaN(number) ? 0 : number;
  }



  static async createTarifTindakan(request) {
    if(request.is_mcu) {
      return this.createTindakanIsMcuTrue(request);
    }
    else {
      ZodValidator.validate(TarifValidation.IS_MCU_FALSE, request)
      request.uuid = uuidv7();
      let {tindakan, tag_unit_pelayanan, tag_penjamin} = request;
      let [, , , pnjmin] = await Promise.all([
        isUuidExist(tag_unit_pelayanan.map(u => u.tindakan_uuid), TindakanModel, "tindakan_uuid"),
        isUuidExist(tindakan.map(t => t.tindakan_uuid), TindakanModel, "tindakan_uuid"),
        isUuidExist(tindakan.map(t => t.komponen_tarif.map(k => k.tarif_komponen_uuid))[0], NameTarifKomponenModel, "tarif_komponen_uuid"),
        isUuidExist(tag_penjamin.map(p => p.penjamin_uuid), PenjaminModel, "penjamin_uuid")
      ]);
      pnjmin = pnjmin.map(p => ({ penjamin_uuid: p.uuid, penjamin_name: p.name }));
      tindakan = tindakan.map(t => t.komponen_tarif.map(k => {
        k.tarif_uuid = request.uuid;
        k.faskes_uuid = request.faskes_uuid;
        k.tindakan_uuid = t.tindakan_uuid
        k.presentase = t.presentase;
        return k;
      }))[0];
      const tarifTindakn =  {
        uuid: request.uuid,
        faskes_uuid: request.faskes_uuid,
        jenis_tarif: request.jenis_tarif,
        code: request.code,
        name: request.name,
        is_mcu: request.is_mcu,
        mode: request.mode_pilihan_tarif,
        grand_total: request.grand_total,
        tag_unit_pelayanan: JSON.stringify(request.tag_unit_pelayanan),
        tag_penjamin: JSON.stringify(pnjmin),
        status: request.status
      }
      await sequelizeInstance.transaction(async tr => {
        await Promise.all([
          TarifRepository.save(tarifTindakn, TarifModel, tr),
          TarifKomponenTindakanPoliRepository.saveAll(tindakan, tr),
        ]);
      })
      return generateSuccessResponse(`Berhasil membuat tarif ${request.name}`);
    };
  }


  static async updateTarifTindakan(request){
    request = ZodValidator.validate(TarifValidation.UPDATE_IS_MCU_FALSE, request);
    let {tag_penjamin, tag_unit_pelayanan} = request;
    let [, , , penjamin, tarif] = await Promise.all([
      isUuidExist(tag_unit_pelayanan.map(u => u.tindakan_uuid), TindakanModel, "tindakan_uuid"),
      isUuidExist(request?.tindakan.map(t => t.tindakan_uuid), TindakanModel, "tindakan_uuid"),
      isUuidExist(tindakan.map(t => t.komponen_tarif.map(k => k.tarif_komponen_uuid))[0], NameTarifKomponenModel, "tarif_komponen_uuid"),
      isUuidExist(tag_penjamin.map(p => p.penjamin_uuid), PenjaminModel, "penjamin_uuid"),
      TarifRepository.findByUuid({faskes_uuid: request.faskes_uuid, uuid: request.uuid}, TarifModel)
    ]);
    if(!tarif) throw new HttpException(
      generateErrorResponse("Gagal", "notfound", `tarif dengan uuid ${request.uuid} tidak ditemukan`), HttpStatus.NOT_FOUND
    )
    
    

  }



  static async createTindakanIsMcuTrue(request){
    ZodValidator.validate(TarifValidation.IS_MCU_TRUE, request)
  }
  

  static async createTarifRuangan(data) {
    return sequelizeInstance.transaction(async (transaction) => {
      const validationResult = ZodValidator.validate(TarifValidation.CREATE_RUANGAN, data);
      if (validationResult.errors) {
        throw new ValidationException({ errors: validationResult.errors });
      }
      const existingCodeTarif = await TarifRepository.findTarifByCode(data.code, data.faskes_uuid, data.name);
      if (existingCodeTarif) {
        throw new ConflictException();
      }

      const tarif = {
        faskes_uuid: data.faskes_uuid,
        name: data.name,
        jenis_tarif: data.jenis_tarif,
        code: data.code,
        tag_unit_pelayanan: data.tag_unit_pelayanan,
        ruangan_uuid: data.ruangan_uuid,
        status: data.status ?? true,
        tarif_penjamin: data.tarif_penjamin ?? [],
      };

      const { uuid: tarif_uuid, faskes_uuid } = await TarifRepository.addTarif(tarif, transaction);

      const tarifPenjamin = tarif.tarif_penjamin.map((tPenjamin) => ({
        ...tPenjamin,
        faskes_uuid,
        tarif_uuid,
      }));

      const tarifRuangan = {
        ruangan_uuid: tarif.ruangan_uuid,
        faskes_uuid,
        tarif_uuid,
      };

      const tarifPelayanan = {
        unit_pelayanan: tarif.unit_pelayanan,
        faskes_uuid,
        tarif_uuid,
      };

      await Promise.all([
        ...tarifPenjamin.map((penjamin) => TarifPenjaminService.createTarifPenjamin(penjamin, transaction)),
        TarifRuanganService.createTarifRuangan(tarifRuangan, transaction),
        TarifPelayananService.createTarifPelayanan(tarifPelayanan, transaction),
      ]);

      return successResponse(messageSuccessSave);
    });
  }

  static async updateTarifTindakan(uuid, data) {
    return sequelizeInstance.transaction(async (transaction) => {
      // 1. Validasi UUID
      const checkUUID = Utils.validateUUID(uuid);
      if (!checkUUID) {
        throw new BadRequestException(messageErrorEdit, messageErrorUuidNotValid);
      }

      // 2. Validasi Data
      const validationResult = ZodValidator.validate(TarifValidation.UPDATE_TINDAKAN, data);
      if (validationResult.errors) {
        throw new ValidationException({ errors: validationResult.errors });
      }

      // 3. Cek Existing Tarif
      const existingTarif = await TarifRepository.findTarifById(uuid);
      if (!existingTarif) {
        throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
      }

      if (data.code && data.code != existingTarif.code) {
        const existingCodeTarif = await TarifRepository.findTarifByCode(data.code);
        if (existingCodeTarif) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }

      const { faskes_uuid } = existingTarif;

      // 4. Update Data Tarif Utama
      const tarif = {
        code: data.code ?? existingTarif.code,
        name: data.name ?? existingTarif.name,
        grand_total: data.grand_total ?? existingTarif.grand_total,
        mode: data.mode ?? existingTarif.mode,
        status: data.status ?? existingTarif.status,
        is_mcu: data.is_mcu ?? existingTarif.is_mcu,
      };

      await TarifRepository.updateTarif(existingTarif, tarif, transaction);

      // 5. Update Data Relasi: unit_pelayanan, penjamin, tindakan_poli, tarif_lab
      const { unit_pelayanan, penjamin, tindakan_poli, tarif_lab } = data;

      if (unit_pelayanan) {
        await Promise.all(
          unit_pelayanan.map((pelayanan) => {
            if (pelayanan.is_deleted) {
              return TarifPelayananService.deleteTarifPelayanan(pelayanan.uuid, transaction);
            } else if (pelayanan.uuid) {
              return TarifPelayananService.updateTarifPelayanan(pelayanan.uuid, { unit_pelayanan: pelayanan.unit_pelayanan }, transaction);
            } else {
              return TarifPelayananService.createTarifPelayanan({ ...pelayanan, faskes_uuid, tarif_uuid: uuid }, transaction);
            }
          })
        );
      }

      if (penjamin) {
        await Promise.all(
          penjamin.map((p) => {
            if (p.is_deleted) {
              return TarifPenjaminService.deleteTarifPenjamin(p.uuid, transaction);
            } else if (p.uuid) {
              return TarifPenjaminService.updateTarifPenjamin(p.uuid, { penjamin_uuid: p.penjamin_uuid }, transaction);
            } else {
              return TarifPenjaminService.createTarifPenjamin({ ...p, faskes_uuid, tarif_uuid: uuid }, transaction);
            }
          })
        );
      }

      if (tindakan_poli) {
        const tindakanPoli = tindakan_poli.flatMap((tPoli) =>
          tPoli.list_komponen_tarif.map((komponen) => ({
            tindakan_uuid: tPoli.tindakan_uuid,
            ...komponen,
            tarif_uuid: uuid,
          }))
        );

        await Promise.all(
          tindakanPoli.map((tp) => {
            if (tp.is_deleted) {
              return TarifKomponenTindakanPoliService.deleteTarifKomponenTindakanPoli(tp.uuid, transaction);
            } else if (tp.uuid) {
              return TarifKomponenTindakanPoliService.updateTarifKomponenTindakanPoli(
                tp.uuid,
                {
                  tarif_komponen_uuid: tp.tarif_komponen_uuid,
                  tarif_per_komponen: tp.tarif_per_komponen,
                },
                transaction
              );
            } else {
              return TarifKomponenTindakanPoliService.createTarifKomponenTindakanPoli({ ...tp, faskes_uuid, tarif_uuid: uuid }, transaction);
            }
          })
        );

        // await TarifKomponenTindakanPoliService.updateTarifKomponenTindakanPoli(
        //   tindakanPoli,
        //   transaction
        // );
      }

      if (tarif_lab && tarif.is_mcu) {
        await Promise.all(
          tarif_lab.map((t) => {
            if (t.is_deleted) {
              return TarifLabService.deleteTarifLab(t.uuid, transaction);
            } else if (t.uuid) {
              return TarifLabService.updateTarifLab(t.uuid, { tarif_lab_uuid: t.tarif_lab_uuid }, transaction);
            } else {
              return TarifLabService.createTarifLab({ ...t, faskes_uuid, tarif_uuid: uuid }, transaction);
            }
          })
        );
      }

      return successResponse(messageSuccessEdit);
    });
  }

  static async updateTarifRuangan(uuid, data) {
    return sequelizeInstance.transaction(async (transaction) => {
      // 1. Validasi UUID
      const checkUUID = Utils.validateUUID(uuid);
      if (!checkUUID) {
        throw new BadRequestException(messageErrorEdit, messageErrorUuidNotValid);
      }

      // 2. Validasi Data
      const validationResult = ZodValidator.validate(TarifValidation.UPDATE_RUANGAN, data);
      if (validationResult.errors) {
        throw new ValidationException({ errors: validationResult.errors });
      }

      // 3. Cek Existing Tarif
      const existingTarif = await TarifRepository.findTarifById(uuid);
      if (!existingTarif) {
        throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
      }

      if (data.code && data.code != existingTarif.code) {
        const existingCodeTarif = await TarifRepository.findTarifByCode(data.code);
        if (existingCodeTarif) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }

      const { faskes_uuid } = existingTarif;

      // 4. Update Data Tarif Utama
      const tarif = {
        code: data.code ?? existingTarif.code,
        name: data.name ?? existingTarif.name,
        status: data.status ?? existingTarif.status,
        unit_pelayanan: data.unit_pelayanan,
        ruangan: data.ruangan_uuid,
      };

      await TarifRepository.updateTarif(existingTarif, tarif, transaction);

      // 5. Update Data Relasi: unit_pelayanan, penjamin, tindakan_poli, tarif_lab
      const { tarif_penjamin } = data;

      if (tarif_penjamin) {
        await Promise.all(
          tarif_penjamin.map((p) => {
            if (p.is_deleted) {
              return TarifPenjaminService.deleteTarifPenjamin(p.uuid, transaction);
            } else if (p.uuid) {
              return TarifPenjaminService.updateTarifPenjamin(p.uuid, { penjamin_uuid: p.penjamin_uuid, harga: p.harga }, transaction);
            } else {
              return TarifPenjaminService.createTarifPenjamin({ ...p, faskes_uuid, tarif_uuid: uuid }, transaction);
            }
          })
        );
      }

      if (tarif.unit_pelayanan) {
        await TarifPelayananService.updateTarifPelayananByTarifUuid(uuid, { unit_pelayanan: tarif.unit_pelayanan }, transaction);
      }

      if (tarif.ruangan) {
        await TarifRuanganService.updateTarifRuanganByTarifUuid(uuid, { ruangan_uuid: tarif.ruangan }, transaction);
      }

      return successResponse(messageSuccessEdit);
    });
  }

  // static async updateTarifTindakan(uuid, data) {
  //   return sequelizeInstance.transaction(async (transaction) => {
  //     const checkUUID = Utils.validateUUID(uuid);
  //     if (!checkUUID) {
  //       throw new BadRequestException(
  //         messageErrorEdit,
  //         messageErrorUuidNotValid
  //       );
  //     }

  //     const validationResult = ZodValidator.validate(
  //       TarifValidation.UPDATE_TINDAKAN,
  //       data
  //     );

  //     if (validationResult.errors) {
  //       throw new ValidationException({ errors: validationResult.errors });
  //     }

  //     const existingTarif = await TarifRepository.findTarifById(uuid);
  //     if (!existingTarif) {
  //       throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
  //     }

  //     if (data.code) {
  //       if (data.code != existingTarif.code) {
  //         const existingCodeTarif = await TarifRepository.findTarifByCode(
  //           data.code
  //         );
  //         if (existingCodeTarif) {
  //           throw new ConflictException(messageErrorEdit, messageErrorConflict);
  //         }
  //       }
  //     }

  //     const tarifUuid = existingTarif.uuid;
  //     const tarif = {
  //       code: data.code ?? existingTarif.code,
  //       name: data.name ?? existingTarif.name,
  //       grand_total: data.grand_total ?? existingTarif.grand_total,
  //       mode: data.mode ?? existingTarif.mode,
  //       status: data.status ?? existingTarif.status,
  //       is_mcu: data.is_mcu ?? existingTarif.is_mcu,
  //     };

  //     const updatedTarif = await TarifRepository.updateTarif(
  //       existingTarif,
  //       tarif,
  //       transaction
  //     );

  //     const [
  //       resultTarifPelayanan,
  //       resultTarifPenjamin,
  //       resultTarifRuangan,
  //       resultTarifLab,
  //     ] = await Promise.all([
  //       TarifPelayananService.getAllTarifPelayananByTarifUuid(tarifUuid),
  //       TarifPenjaminService.getTarifPenjaminByTarifId(tarifUuid),
  //       TarifRuanganService.getTarifRuanganByTarifUuid(tarifUuid),
  //       TarifLabService.getTarifLabByTarifUuid(tarifUuid),
  //     ]);

  //     const { unit_pelayanan, penjamin, tindakan_poli, tarif_lab } = data;

  //     console.log("pelayanan: ", unit_pelayanan);
  //     console.log("pelayanan 1: ", resultTarifPelayanan);
  //     console.log("penjamin", penjamin);
  //     console.log("penjamin 2", resultTarifPenjamin);
  //     console.log("tindakan_poli", tindakan_poli);
  //     console.log("tindakan_poli 2", resultTarifRuangan);
  //     console.log("tarif_lab", tarif_lab);
  //     console.log("tarif_lab 2", resultTarifLab);

  //     return successResponse(messageSuccessEdit);
  //   });
  // }

  static async getAllTarif(request) {
    const filters = { name: request.name, unit: request.unit, penjamin: request.penjamin };
    let result = await this.getAllGroupedTarifData(request.jenis, filters, request.faskes_uuid);
    result = this.applyFilters(result, { name: request.name, unit: request.unit, penjamin: request.penjamin });
    const { paginatedResult, paginationInfo } = this.paginateResults(result, request.page, request.pageSize);

    return Result.responseWithPaginate(messageSuccessShow, paginationInfo, paginatedResult);
  }

  // static async groupTarifData(
  //   tarifList = [],
  //   pelayananList = [],
  //   penjaminList = [],
  //   ruanganList = [],
  //   labList = []
  // ) {
  //   const name_pelayanan = ["IGD", "Rawat Jalan", "Rawat Inap"];
  //   const kelas_ruangan = ["kelas 1", "kelas 2", "kelas 3", "VIP", "VVIP"];

  //   const allPenjaminUuids = new Set(penjaminList.map((p) => p.penjamin_uuid));
  //   const allPenjaminModels = await PenjaminService.getAllPenjaminByUuids(
  //     allPenjaminUuids
  //   );
  //   const penjaminNameLookup = new Map(
  //     allPenjaminModels.map((p) => [p.uuid, p.name])
  //   );

  //   const allRuanganUuids = new Set(ruanganList.map((r) => r.ruangan_uuid));
  //   const allRuanganModels = await RuanganService.getAllRuanganByUuids(
  //     allRuanganUuids
  //   );
  //   const ruanganNameLookup = new Map(
  //     allRuanganModels.map((r) => [r.uuid, r.name])
  //   );

  //   const allKategoriRuanganUuids = new Set(
  //     allRuanganModels.map((r) => r.kategori_ruangan_uuid)
  //   );
  //   const allKategoriRuanganModels =
  //     await KategoriRuanganService.getAllKategoriRuanganByUuids(
  //       allKategoriRuanganUuids
  //     );
  //   const kategoriRuanganNameLookup = new Map(
  //     allKategoriRuanganModels.map((kr) => [kr.uuid, kr.name])
  //   );

  //   const groupedData = tarifList.map((tarif) => {
  //     const relatedPelayanan = pelayananList
  //       .filter((pelayanan) => pelayanan.tarif_uuid === tarif.uuid)
  //       .map((p) => ({
  //         uuid: p.uuid,
  //         unit_pelayanan_name:
  //           name_pelayanan[p.unit_pelayanan - 1] || "Unknown",
  //         unit_pelayanan: p.unit_pelayanan,
  //       }));

  //     const relatedPenjamin = penjaminList
  //       .filter((penjamin) => penjamin.tarif_uuid === tarif.uuid)
  //       .map((p) => ({
  //         uuid: p.uuid,
  //         penjamin_name: penjaminNameLookup.get(p.penjamin_uuid),
  //         penjamin_uuid: p.penjamin_uuid,
  //         harga: p.harga,
  //       }));

  //     const relatedRuangan = ruanganList
  //       .filter((ruangan) => ruangan.tarif_uuid === tarif.uuid)
  //       .map((r) => {
  //         const ruanganModel = allRuanganModels.find(
  //           (rm) => rm.uuid === r.ruangan_uuid
  //         );
  //         return {
  //           uuid: r.uuid,
  //           ruangan_name: ruanganNameLookup.get(r.ruangan_uuid),
  //           kelas_ruangan: ruanganModel
  //             ? kelas_ruangan[ruanganModel.kelas_ruangan]
  //             : null,
  //           kategori_ruangan_name: ruanganModel
  //             ? kategoriRuanganNameLookup.get(
  //                 ruanganModel.kategori_ruangan_uuid
  //               )
  //             : null,
  //           harga: r.harga,
  //         };
  //       });

  //     const relatedLab = labList
  //       .filter((lab) => lab.tarif_uuid === tarif.uuid)
  //       .map((p) => ({
  //         uuid: p.uuid,
  //         tarif_lab_uuid: p.tarif_lab_uuid,
  //       }));

  //     return {
  //       ...tarif,
  //       pelayanan: relatedPelayanan ? relatedPelayanan : null,
  //       penjamin: relatedPenjamin ? relatedPenjamin : null,
  //       ruangan: relatedRuangan ? relatedRuangan : null,
  //       lab: relatedLab ? relatedLab : null,
  //     };
  //   });

  //   return groupedData;
  // }

  static async groupTarifData(tarifList = [], pelayananList = [], penjaminList = [], ruanganList = [], tindakanPoliList = [], labList = []) {
    // Extract unique UUIDs
    const penjaminUuids = [...new Set(penjaminList.map((p) => p.penjamin_uuid))];
    const ruanganUuids = [...new Set(ruanganList.map((r) => r.ruangan_uuid))];
    const tindakanPoliUuids = [...new Set(tindakanPoliList.map((r) => r.tindakan_uuid))];
    const tarifKomponenUuids = [...new Set(tindakanPoliList.map((r) => r.tarif_komponen_uuid))];

    // Fetch additional data
    const { tindakanNameLookup, tarifKomponenNameLookup, penjaminNameLookup, ruanganNameLookup, kategoriRuanganNameLookup, allRuanganModels } = await this.fetchAdditionalData(
      penjaminUuids,
      ruanganUuids,
      tindakanPoliUuids,
      tarifKomponenUuids
    );

    // Group the data
    return tarifList.map((tarif) => {
      const relatedPelayanan = this.mapPelayanan(pelayananList.filter((pelayanan) => pelayanan.tarif_uuid === tarif.uuid));

      const relatedPenjamin = this.mapPenjamin(
        penjaminList.filter((penjamin) => penjamin.tarif_uuid === tarif.uuid),
        penjaminNameLookup
      );

      const relatedRuangan = this.mapRuangan(
        ruanganList.filter((ruangan) => ruangan.tarif_uuid === tarif.uuid),
        ruanganNameLookup,
        kategoriRuanganNameLookup,
        allRuanganModels
      );
      const relatedTindakanPoli = this.mapTindakanPoli(
        tindakanPoliList.filter((tPoli) => tPoli.tarif_uuid === tarif.uuid),
        tindakanNameLookup,
        tarifKomponenNameLookup
      );

      const relatedLab = this.mapLab(labList.filter((lab) => lab.tarif_uuid === tarif.uuid));

      return {
        ...tarif,
        pelayanan: relatedPelayanan.length > 0 ? relatedPelayanan : null,
        penjamin: relatedPenjamin.length > 0 ? relatedPenjamin : null,
        tindakan_poli: relatedTindakanPoli.length > 0 ? relatedTindakanPoli : null,
        lab: relatedLab.length > 0 ? relatedLab : null,
        ruangan: relatedRuangan.length > 0 ? relatedRuangan : null,
      };
    });
  }

  static async getAllGroupedTarifData(jenis, filters = {}, faskes_uuid) {
    const { name, unit, penjamin } = filters;

    // Fetch tarif data
    const resultTarif = await TarifRepository.getAllTarif(jenis, name, faskes_uuid);
    const tarifList = Utils.convertSequelizeResultToSnakeCase(resultTarif);
    const tarifUuids = resultTarif.map((tarif) => tarif.uuid);

    // Fetch related data in parallel
    const [resultUnitPelayanan, resultPenjamin, resultTarifRuangan, tarifTindakanPoli, tarifLab] = await Promise.all([
      TarifPelayananService.getTarifPelayananByTarifUuids(tarifUuids, unit),
      TarifPenjaminService.getTarifPenjaminByTarifUuids(tarifUuids, penjamin),
      TarifRuanganService.getTarifRuanganByTarifUuids(tarifUuids),
      TarifKomponenTindakanPoliService.getTarifTindakanPoliByTarifUuids(tarifUuids),
      TarifLabService.getTarifLabByTarifUuids(tarifUuids),
    ]);

    // Group the data
    return this.groupTarifData(tarifList, resultUnitPelayanan, resultPenjamin, resultTarifRuangan, tarifTindakanPoli, tarifLab);
  }

  static applyFilters(result, { name, unit, penjamin }) {
    if (name) {
      result = result.filter((tarif) => tarif.name.toLowerCase().includes(name.toLowerCase()));
    }

    if (unit) {
      result = result.filter((tarif) => tarif.pelayanan?.some((p) => p.unit_pelayanan === parseInt(unit)) ?? false);
    }

    if (penjamin) {
      result = result.filter((tarif) => tarif.penjamin?.some((p) => p.penjamin_uuid === penjamin) ?? false);
    }

    return result;
  }

  static paginateResults(result, page, pageSize) {
    const totalItems = result.length;
    const startIndex = (page - 1) * pageSize;
    const endIndex = page * pageSize;
    const paginatedResult = result.slice(startIndex, endIndex);
    const paginationInfo = { page, page_size: pageSize, total: totalItems };

    return { paginatedResult, paginationInfo };
  }

  static async getAllTarifAktif(faskes_uuid) {
    const result = await TarifRepository.getAllTarifAktif(faskes_uuid);
    return successResponse(messageSuccessShow, result);
  }

  static async exportTarif() {
    const result = await TarifRepository.exportTarif();
    return successResponse(messageSuccessExport, result);
  }

  // static async getTarifById(uuid) {
  //   const checkUUID = Utils.validateUUID(uuid);
  //   if (!checkUUID) {
  //     throw new BadRequestException(messageErrorShow);
  //   }

  //   const tarif = await TarifRepository.findTarifById(uuid);
  //   if (!tarif) {
  //     throw new NotFoundException(messageErrorShow, messageErrorDataNotFound);
  //   }

  //   const resultTarif = Utils.convertSequelizeResultToSnakeCase(tarif);

  //   const tarifUuid = resultTarif.uuid;

  //   // Parallel fetching of related data
  //   const [
  //     resultTarifPelayanan,
  //     resultTarifPenjamin,
  //     resultTarifRuangan,
  //     resultTarifLab,
  //   ] = await Promise.all([
  //     TarifPelayananService.getAllTarifPelayananByTarifUuid(tarifUuid),
  //     TarifPenjaminService.getTarifPenjaminByTarifId(tarifUuid),
  //     TarifRuanganService.getTarifRuanganByTarifUuid(tarifUuid),
  //     TarifLabService.getTarifLabByTarifUuid(tarifUuid),
  //   ]);

  //   const allPenjaminUuids = new Set(
  //     resultTarifPenjamin.map((p) => p.penjamin_uuid)
  //   );
  //   const allPenjaminModels = await PenjaminService.getAllPenjaminByUuids(
  //     allPenjaminUuids
  //   );
  //   const penjaminNameLookup = new Map(
  //     allPenjaminModels.map((p) => [p.uuid, p.name])
  //   );

  //   const allRuanganUuids = new Set(
  //     resultTarifRuangan.map((r) => r.ruangan_uuid)
  //   );
  //   const allRuanganModels = await RuanganService.getAllRuanganByUuids(
  //     allRuanganUuids
  //   );
  //   const ruanganNameLookup = new Map(
  //     allRuanganModels.map((r) => [r.uuid, r.name])
  //   );

  //   const allKategoriRuanganUuids = new Set(
  //     allRuanganModels.map((r) => r.kategori_ruangan_uuid)
  //   );
  //   const allKategoriRuanganModels =
  //     await KategoriRuanganService.getAllKategoriRuanganByUuids(
  //       allKategoriRuanganUuids
  //     );
  //   const kategoriRuanganNameLookup = new Map(
  //     allKategoriRuanganModels.map((kr) => [kr.uuid, kr.name])
  //   );

  //   const name_pelayanan = ["IGD", "Rawat Jalan", "Rawat Inap"];
  //   const kelas_ruangan = ["kelas 1", "kelas 2", "kelas 3", "VIP", "VVIP"];

  //   const relatedPelayanan = resultTarifPelayanan.map((p) => ({
  //     unit_pelayanan_name: name_pelayanan[p.unit_pelayanan - 1] || "Unknown",
  //     unit_pelayanan: p.unit_pelayanan,
  //   }));

  //   const relatedPenjamin = resultTarifPenjamin.map((p) => ({
  //     penjamin_name: penjaminNameLookup.get(p.penjamin_uuid),
  //     penjamin_uuid: p.penjamin_uuid,
  //     harga: p.harga,
  //   }));

  //   const relatedRuangan = resultTarifRuangan.map((r) => {
  //     const ruanganModel = allRuanganModels.find(
  //       (rm) => rm.uuid === r.ruangan_uuid
  //     );
  //     return {
  //       ruangan_name: ruanganNameLookup.get(r.ruangan_uuid),
  //       kelas_ruangan: ruanganModel
  //         ? kelas_ruangan[ruanganModel.kelas_ruangan]
  //         : null,
  //       kategori_ruangan_name: ruanganModel
  //         ? kategoriRuanganNameLookup.get(ruanganModel.kategori_ruangan_uuid)
  //         : null,
  //       harga: r.harga,
  //     };
  //   });

  //   const relatedLab = resultTarifLab.map((p) => ({
  //     tarif_lab_uuid: p.tarif_lab_uuid,
  //   }));

  //   const data = {
  //     ...resultTarif,
  //     pelayanan: relatedPelayanan ? relatedPelayanan : null,
  //     penjamin: relatedPenjamin ? relatedPenjamin : null,
  //     ruangan: relatedRuangan ? relatedRuangan : null,
  //     lab: relatedLab ? relatedLab : null,
  //   };

  //   return Result.responseMessagePayload(messageSuccessShow, data);
  // }

  // Create lookup maps for penjamin and ruangan
  // static async createPenjaminLookup(penjaminList) {
  //   const penjaminUuids = [
  //     ...new Set(penjaminList.map((p) => p.penjamin_uuid)),
  //   ];
  //   const penjaminModels = await PenjaminService.getAllPenjaminByUuids(
  //     penjaminUuids
  //   );
  //   return new Map(penjaminModels.map((p) => [p.uuid, p.name]));
  // }

  // static async createRuanganLookup(ruanganList) {
  //   const ruanganUuids = [...new Set(ruanganList.map((r) => r.ruangan_uuid))];
  //   const ruanganModels = await RuanganService.getAllRuanganByUuids(
  //     ruanganUuids
  //   );

  //   const ruanganNameLookup = new Map(
  //     ruanganModels.map((r) => [r.uuid, r.name])
  //   );
  //   const kategoriRuanganNameLookup = await this.createKategoriRuanganLookup(
  //     ruanganModels
  //   );

  //   return { ruanganNameLookup, kategoriRuanganNameLookup };
  // }

  // static async createKategoriRuanganLookup(ruanganModels) {
  //   const kategoriRuanganUuids = [
  //     ...new Set(ruanganModels.map((r) => r.kategori_ruangan_uuid)),
  //   ];
  //   const kategoriRuanganModels =
  //     await KategoriRuanganService.getAllKategoriRuanganByUuids(
  //       kategoriRuanganUuids
  //     );
  //   return new Map(kategoriRuanganModels.map((kr) => [kr.uuid, kr.name]));
  // }

  static getTarifById = async (uuid) => {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorShow);
    }

    const tarif = await TarifRepository.findTarifById(uuid);
    if (!tarif) {
      throw new NotFoundException(messageErrorShow, messageErrorDataNotFound);
    }

    const resultTarif = Utils.convertSequelizeResultToSnakeCase(tarif);

    const [resultTarifTindakanPoli, resultTarifPelayanan, resultTarifPenjamin, resultTarifRuangan, resultTarifLab] = await this.fetchRelatedData(resultTarif.uuid);

    const penjaminUuids = resultTarifPenjamin.map((p) => p.penjamin_uuid);
    const ruanganUuids = resultTarifRuangan.map((r) => r.ruangan_uuid);
    const tindakanPoliUuids = resultTarifTindakanPoli.map((t) => t.tindakan_uuid);
    const tarifKomponenUuids = resultTarifTindakanPoli.map((t) => t.tarif_komponen_uuid);
    const { tindakanNameLookup, tarifKomponenNameLookup, penjaminNameLookup, ruanganNameLookup, kategoriRuanganNameLookup, allRuanganModels } = await this.fetchAdditionalData(
      penjaminUuids,
      ruanganUuids,
      tindakanPoliUuids,
      tarifKomponenUuids
    );

    const data = {
      ...resultTarif,
      pelayanan: this.mapPelayanan(resultTarifPelayanan),
      penjamin: this.mapPenjamin(resultTarifPenjamin, penjaminNameLookup),
      ruangan: this.mapRuangan(resultTarifRuangan, ruanganNameLookup, kategoriRuanganNameLookup, allRuanganModels),
      lab: this.mapLab(resultTarifLab),
      tindakan_poli: this.mapTindakanPoli(resultTarifTindakanPoli, tindakanNameLookup, tarifKomponenNameLookup),
    };

    return Result.responseMessagePayload(messageSuccessShow, data);
  };

  static fetchRelatedData = async (tarifUuid) => {
    return Promise.all([
      TarifKomponenTindakanPoliService.getTarifTindakanPoliByTarifUuid(tarifUuid),
      TarifPelayananService.getAllTarifPelayananByTarifUuid(tarifUuid),
      TarifPenjaminService.getTarifPenjaminByTarifId(tarifUuid),
      TarifRuanganService.getTarifRuanganByTarifUuid(tarifUuid),
      TarifLabService.getTarifLabByTarifUuid(tarifUuid),
    ]);
  };

  static createLookupMap = (models, keyProp, valueProp) => {
    return new Map(models.map((model) => [model[keyProp], model[valueProp]]));
  };

  static fetchAdditionalData = async (penjaminUuids, ruanganUuids, tindakanPoliUuids, tarifKomponenUuids) => {
    const [allPenjaminModels, allRuanganModels, allTindakanModels, allTarifKomponenModels] = await Promise.all([
      PenjaminService.getAllPenjaminByUuids(new Set(penjaminUuids)),
      RuanganService.getAllRuanganByUuids(new Set(ruanganUuids)),
      TindakanService.getAllTindakanByUuids(new Set(tindakanPoliUuids)),
      NameTarifKomponenService.getAllTarifKomponenByUuids(new Set(tarifKomponenUuids)),
    ]);

    const kategoriRuanganUuids = new Set(allRuanganModels.map((r) => r.kategori_ruangan_uuid));
    const allKategoriRuanganModels = await KategoriRuanganService.getAllKategoriRuanganByUuids(kategoriRuanganUuids);

    return {
      tindakanNameLookup: this.createLookupMap(allTindakanModels, "uuid", "name"),
      tarifKomponenNameLookup: this.createLookupMap(allTarifKomponenModels, "uuid", "name"),
      penjaminNameLookup: this.createLookupMap(allPenjaminModels, "uuid", "name"),
      ruanganNameLookup: this.createLookupMap(allRuanganModels, "uuid", "name"),
      kategoriRuanganNameLookup: this.createLookupMap(allKategoriRuanganModels, "uuid", "name"),
      allRuanganModels,
    };
  };

  static mapPelayanan = (resultTarifPelayanan) => {
    const name_pelayanan = ["IGD", "Rawat Jalan", "Rawat Inap"];
    return resultTarifPelayanan.map((p) => ({
      uuid: p.uuid,
      unit_pelayanan_name: name_pelayanan[p.unit_pelayanan - 1] || "Unknown",
      unit_pelayanan: p.unit_pelayanan,
    }));
  };

  static mapPenjamin = (resultTarifPenjamin, penjaminNameLookup) => {
    return resultTarifPenjamin.map((p) => ({
      uuid: p.uuid,
      penjamin_name: penjaminNameLookup.get(p.penjamin_uuid),
      penjamin_uuid: p.penjamin_uuid,
      harga: p.harga,
    }));
  };

  static mapTindakanPoli = (tindakanPoliList, tindakanNameLookup, tarifKomponenNameLookup) => {
    return tindakanPoliList.reduce((acc, current) => {
      const tindakanUuid = current.tindakan_uuid;
      const listKomponenTarif = [
        {
          uuid: current.uuid,
          tarif_komponen_uuid: current.tarif_komponen_uuid,
          tarif_per_komponen_name: tarifKomponenNameLookup.get(current.tarif_komponen_uuid),
          tarif_per_komponen: current.tarif_per_komponen,
        },
      ];

      const existingTindakan = acc.find((t) => t.tindakan_uuid === tindakanUuid);
      if (existingTindakan) {
        existingTindakan.list_komponen_tarif.push(...listKomponenTarif);
      } else {
        acc.push({
          tindakan_uuid: tindakanUuid,
          tindakan_name: tindakanNameLookup.get(tindakanUuid) ?? "Unknown",
          list_komponen_tarif: listKomponenTarif,
        });
      }

      return acc;
    }, []);
  };

  static mapRuangan = (resultTarifRuangan, ruanganNameLookup, kategoriRuanganNameLookup, allRuanganModels) => {
    const kelas_ruangan = ["kelas 1", "kelas 2", "kelas 3", "VIP", "VVIP"];
    return resultTarifRuangan.map((r) => {
      const ruanganModel = allRuanganModels.find((rm) => rm.uuid === r.ruangan_uuid);
      return {
        uuid: r.uuid,
        ruangan_uuid: r.ruangan_uuid ?? null,
        ruangan_name: ruanganNameLookup.get(r.ruangan_uuid),
        kelas_ruangan: ruanganModel ? kelas_ruangan[ruanganModel.kelas_ruangan] : null,
        kategori_ruangan_name: ruanganModel ? kategoriRuanganNameLookup.get(ruanganModel.kategori_ruangan_uuid) : null,
        harga: r.harga,
      };
    });
  };

  static mapLab = (resultTarifLab) => {
    return resultTarifLab.map((p) => ({
      uuid: p.uuid,
      tarif_lab_uuid: p.tarif_lab_uuid,
    }));
  };

  static async searchTarif(request) {
    const result = await TarifRepository.searchTarif(request.query, request.page, request.pageSize, request.faskes_uuid);
    return successResponse(messageSuccessShow, result.tarifList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async deleteTarif(uuid) {
    return sequelizeInstance.transaction(async (transaction) => {
      const checkUUID = Utils.validateUUID(uuid);
      if (!checkUUID) {
        throw new BadRequestException(messageErrorDelete, messageErrorUuidNotValid);
      }
      const existingTarif = await TarifRepository.findTarifById(uuid);
      if (!existingTarif) {
        throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
      }

      const jenis = existingTarif.jenis_tarif;

      await Promise.all([
        TarifRepository.deleteTarif(existingTarif, transaction),
        TarifPelayananService.deleteTarifPelayananByTarifUuid(uuid, transaction),
        await TarifPenjaminService.deleteTarifPenjaminByTarifUuid(uuid, transaction),
      ]);

      if (jenis == "Tindakan") {
        await Promise.all([TarifKomponenTindakanPoliService.deleteTarifKomponenTindakanPoliByTarifUuid(uuid, transaction), TarifLabService.deleteTarifLabByTarifUuid(uuid, transaction)]);
      } else {
        await TarifRuanganService.deleteTarifRuanganByTarifUuid(uuid, transaction);
      }

      return successResponse(messageSuccessDelete);
    });
  }
}
