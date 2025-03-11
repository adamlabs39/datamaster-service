import TarifRepository from "../repositories/tarif-repository.js";
import TarifValidation from "../validations/tarif-validation.js";
import ZodValidator from "../validations/validator.js";
import successResponse from "../response/result-response.js";
import { messageSuccessExport, messageSuccessShow } from "../validations/message-validation-error.js";
import sequelizeInstance from "@adameds/model-sdk/instance";
import Result from "../response/result.js";
import { affectedRowMustBeOne, findPartOf, isUuidExist, parseAllSeets } from "../helpers/helper.js";
import { uuidv7 } from "uuidv7";
import { HttpException, HttpStatus } from "../errors/http-exception.js";
import { generateErrorResponse, generateSuccessResponse } from "../helpers/generate-message.js";
import { LokasiModel, NameTarifKomponenModel, PenjaminModel, TarifModel, TindakanModel } from "@adameds/model-sdk/datamaster";
import { GlobalValidation } from "../validations/global-validation.js";
import { LabRepository } from "../repositories/lab-repository.js";
import TindakanRepository from "../repositories/tindakan-repository.js";
import NameTarifKomponenRepository from "../repositories/name_tarif_komponen-repository.js";
import PenjaminRepository from "../repositories/penjamin-repository.js";
import RuanganRepository from "../repositories/ruangan-repository.js";

export default class TarifService {

  static async importTarif(pathFile, faskestUuid) {
    const data = await parseAllSeets(pathFile);
    const tindakan = data[0]; // ambil seet tindakan
    const ruangan = data[1]; // ambil seet ruangan
    let tarifTindakan = [];
    let komponenTarif = [];
    let ruanganList = [];

    let penjaminList = [];
    [tindakan, ruangan].flatMap(c => {
      c.eachRow((data, index) => {
        if(index === 1) return;
        const [, , , penjamin ] = data.values;
        penjaminList.push(penjamin);
      })
    });
    // menghilangkan duplikat element menggunakan set
    penjaminList = [...new Set(penjaminList)];

    tindakan.eachRow((t, index) => {
      if(index === 1) return;
      const uuid = uuidv7();
      let [, , jenis_tarif, , code, name, mode, pelayanan, tindakan, komponen_tarif, presentase, harga_tarif_persen, harga_tarif_rupiah, grand_total, is_mcu, tarif_lab] = t.values;
      let tindakanSame = tarifTindakan.find(t => t.code === code);
      if(tindakanSame) komponenTarif.push({code, komponen_tarif, harga_tarif_persen, harga_tarif_rupiah})
      else tarifTindakan.push({uuid, jenis_tarif, code, name, mode, pelayanan, tindakan, komponen_tarif, presentase, harga_tarif_persen, harga_tarif_rupiah, grand_total, is_mcu, tarif_lab})
    });

    ruangan.eachRow((r, index) => {
      if(index === 1) return;
      const uuid = uuidv7();
      let [, , jenis_ruangan, metode, code, name, pelayanan, ruangan, harga_bed] = r.values;
      ruanganList.push({uuid, jenis_ruangan, metode, code, name, pelayanan, ruangan, harga_bed});
    })

    const [result_tindakan, reuslt_penjamin, result_komponen, result_ruangan ] = await Promise.all([
      TindakanRepository.findAllByNameIn(tarifTindakan.map(tt => tt.tindakan), faskestUuid),
      PenjaminRepository.findAllByNameIn(penjaminList, faskestUuid),
      NameTarifKomponenRepository.findByNameIn(komponenTarif.map(kt => kt.komponen_tarif), faskestUuid),
      RuanganRepository.findAllByNameIn([...new Set(ruanganList.map(r => r.ruangan))], faskestUuid)
    ]);

    // console.log("tindakan ==> ", result_tindakan);
    // console.log("penjamin ==> ", reuslt_penjamin);
    // console.log("ruangan ==> ", result_ruangan);
    console.log("komponen ==> ", result_komponen);

    tarifTindakan.forEach((tt, index) => {
      const match = result_tindakan.find(t => t.name == tt.tindakan);
      if(!match) throw new HttpException(generateErrorResponse("Gagal", "notfound", `tindakan ${tt.name} tidak ditemukan`), HttpStatus.NOT_FOUND);
      tarifTindakan[index].tindakan_uuid = match.uuid;
    })

    /**
     * MEMBUAT STRUKTUR TINDAKAN pada tarif
     */

    komponenTarif.forEach((kt, index) => {
      const match = result_komponen.find(k => k.name == kt.komponen_tarif);
      if(!match) throw new HttpException(generateErrorResponse("Gagal", "notfound", `komponen ${kt.komponen_tarif} tidak ditemukan`), HttpStatus.NOT_FOUND);
      komponenTarif[index].k_code = kt.code;
      komponenTarif[index].uuid = match.uuid;
      komponenTarif[index].tarif_per_komponen = kt.harga_tarif_persen ?? kt.harga_tarif_rupiah;
      if(kt.harga_tarif_persen) komponenTarif[index].presentase = true
      else komponenTarif[index].presentase = false
    });
    
    tarifTindakan.forEach((tt, index) => {
      const match = komponenTarif.find()
    })


    /**
     * END
     */

    penjaminList.forEach((pj, index) => {
      const match = reuslt_penjamin.find(p => p.name == pj);
      if(!match) throw new HttpException(generateErrorResponse("Gagal", "notfound", `penjamin ${pj} tidak ditemukan`), HttpStatus.NOT_FOUND);
    })



    // data.eachRow((row, idx) => {
    //   if(idx === 1) return;
    //   const tarifUuid = uuidv7();
    //   const [, , jenis, code, name, mode, pelayanan, metode_pembayaran, tindakan, komponen_tarif, harga, ruangan] = row.values;
    //   if(jenis !== "Ruangan")tarifTindakanList.push({code: code, tindakan_name: tindakan});
    //   pelayananList.push({unit_pelayanan: pelayanan, code: code});
    //   metodePembayaranList.push({metode_pembayaran: metode_pembayaran, code: code});
    //   let tarifSame = tarifList.find(t => t.code === code && t.jenis !== "Ruangan");
    //   if(tarifSame && tarifSame.jenis === "Tindakan") {
    //     komponenTarifList.push({code: code, tarif_komponen_name: komponen_tarif, harga: harga});
    //   }
    //   else {
    //     tarifList.push({
    //       uuid: tarifUuid, jenis, code, name, mode, pelayanan: [], metode_pembayaran, tindakan: [], komponen_tarif: [], ruangan: ruangan ?? null, faskest_uuid: faskestUuid, status: true, is_mcu: false
    //     })
    //   }
    // });
    // let tarifTindakan = tarifList.filter(t => t.jenis === "Tindakan");
    // let tarifRuangan = tarifList.filter(t => t.jenis === "Ruangan");
    // metodePembayaranList = metodePembayaranList.filter((v, i, a) => a.findIndex(t => (t.code === v.code && t.metode_pembayaran === v.metode_pembayaran)) === i);
    // pelayananList = pelayananList.filter((v, i, a) => a.findIndex(t => (t.code === v.code && t.unit_pelayanan === v.unit_pelayanan)) === i);
    
    // const [result_tarif_komponen, result_penjamin, result_tindakan, result_ruangan] = await Promise.all([
    //   NameTarifKomponenRepository.findByNameIn(komponenTarifList.map(k => k.tarif_komponen_name), faskestUuid),
    //   PenjaminRepository.findAllByNameIn(metodePembayaranList.map(m => m.metode_pembayaran), faskestUuid),
    //   TindakanRepository.findAllByNameIn(tarifTindakanList.map(t => t.tindakan_name), faskestUuid),
    //   RuanganRepository.findAllByNameIn(tarifRuangan.map(r => r.ruangan), faskestUuid)
    // ]);
    // komponenTarifList.forEach((k, index) => {
    //   const match = result_tarif_komponen.find(t => t.name === k.tarif_komponen_name);
    //   if(!match) throw new HttpException(generateErrorResponse("Gagal", "notfound", `komponen tarif ${k.tarif_komponen_name} tidak ditemukan`), HttpStatus.NOT_FOUND);
    //   komponenTarifList[index].tarif_komponen_uuid = match.uuid;
    // });
    // metodePembayaranList.forEach((m, index) => {
    //   const match = result_penjamin.find(p => p.name === m.metode_pembayaran);
    //   if(!match) throw new HttpException(generateErrorResponse("Gagal", "notfound", `metode pembayaran ${m.metode_pembayaran} tidak ditemukan`), HttpStatus.NOT_FOUND);
    //   metodePembayaranList[index].penjamin_uuid = match.uuid;
    // });
    // tarifTindakanList.forEach((t, index) => {
    //   const match = result_tindakan.find(tn => tn.name === t.tindakan_name);
    //   if(!match) throw new HttpException(generateErrorResponse("Gagal", "notfound", `tindakan ${t.tindakan_name} tidak ditemukan`), HttpStatus.NOT_FOUND);
    //   tarifTindakanList[index].tindakan_uuid = match.uuid;
    // });

    // tarifRuangan.forEach((tr, index) => {
    //   const match = result_ruangan.find(r => r.name == tr.ruangan);
    //   if(!match) throw new HttpException(generateErrorResponse("Gagal", "notfound", `ruangan ${tr.ruangan} tidak ditemukan`), HttpStatus.NOT_FOUND);
    //   tarifRuangan[index].location_uuid = match.uuid;
    // })
    // tarifTindakan.forEach((tt, index) => {
    //   const matchKomponenTarif = komponenTarifList.filter(kt => kt.code == tt.code);
    //   const matchMetodePembayaran = metodePembayaranList.find(kt => kt.code == tt.code);
    //   const matchTarifTindakan = tarifTindakanList.find(kt => kt.code == tt.code);
    //   tarifTindakan[index].tindakan = JSON.stringify(matchKomponenTarif);
    // });
    // console.log(tarifTindakan);
    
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
        unit_pelayanan: JSON.stringify(request.tag_unit_pelayanan),
        penjamin: JSON.stringify(pnjmin),
        tindakan: JSON.stringify(request.tindakan),
        status: request.status
      }

      await sequelizeInstance.transaction(async tr => {
        await Promise.all([TarifRepository.save(tarifTindakn, TarifModel, tr)]);
      })
      return generateSuccessResponse(`Berhasil membuat tarif ${request.name}`);
    };
  }


  static async updateTindakan(request){
    request = ZodValidator.validate(TarifValidation.UPDATE_IS_MCU_FALSE, request);
    let {tag_penjamin, tag_unit_pelayanan, tindakan} = request;
    let komponenTarifuuidList = tindakan.map(t => {
      if(t.komponen_tarif){
        return t.komponen_tarif.map(k => k.tarif_komponen_uuid);
      }
    }).filter(d => d !== undefined)[0];

    let [, , penjamin, tarifTindakan] = await Promise.all([
      isUuidExist(request?.tindakan.map(t => t.tindakan_uuid), TindakanModel, "tindakan_uuid"),
      isUuidExist(komponenTarifuuidList, NameTarifKomponenModel, "tarif_komponen_uuid"),
      isUuidExist(tag_penjamin.map(p => p.penjamin_uuid), PenjaminModel, "penjamin_uuid"),
      TarifRepository.findByUuid({faskes_uuid: request.faskes_uuid, uuid: request.uuid}, TarifModel)
    ]);
    if(!tarifTindakan) throw new HttpException(
      generateErrorResponse("Gagal", "notfound", `tarif dengan uuid ${request.uuid} tidak ditemukan`), HttpStatus.NOT_FOUND
    )
    await sequelizeInstance.transaction(async tr => {
      tarifTindakan.jenis_tarif = request.jenis_tarif ?? tarifTindakan.jenis_tarif;
      tarifTindakan.code = request.code ?? tarifTindakan.code;
      tarifTindakan.name = request.name ?? tarifTindakan.name;
      tarifTindakan.grand_total = request.grand_total ?? tarifTindakan.grand_total;
      tarifTindakan.mode = request.mode ?? tarifTindakan.mode;
      tarifTindakan.is_mcu = request.is_mcu ?? tarifTindakan.is_mcu;
      tarifTindakan.status = request.status ?? tarifTindakan.status;
      tarifTindakan.penjamin = JSON.stringify(penjamin.map(p => ({penjamin_uuid: p.uuid, penjamin_name: p.name}))) ?? tarifTindakan.tag_penjamin;
      tarifTindakan.unit_pelayanan = JSON.stringify(tag_unit_pelayanan) ?? tarifTindakan.tag_unit_pelayanan;
      tarifTindakan.tindakan = JSON.stringify(tindakan) ?? tarifTindakan.tindakan;
      affectedRowMustBeOne(await TarifRepository.update(tarifTindakan, tr));
    })
    return generateSuccessResponse(`Berhasil memperbarui tarif tindakan`);
  }

  static async delete(request){
    request = ZodValidator.validate(GlobalValidation.UUID_FASKES_UUID, request);
    const tarif = await TarifRepository.findByUuid(request, TarifModel);
    if(!tarif) throw new HttpException(generateErrorResponse("Gagal", "notfound", `tarif dengan uuid ${request.uuid} tidak ditemukan`), HttpStatus.NOT_FOUND);
    await sequelizeInstance.transaction(async tr => {
      affectedRowMustBeOne(await TarifRepository.delete(tarif, TarifModel, tr));
    });
    return generateSuccessResponse(`Berhasil meghapus tarif`);
  }



  static async findAll(request){
    const result = await TarifRepository.findAll(request);
    return generateSuccessResponse("Berhasil menampilkan semua tarif", result);
  }



  static async createTindakanIsMcuTrue(request){
    request = ZodValidator.validate(TarifValidation.IS_MCU_TRUE, request)
    request.uuid = uuidv7();
    let {tindakan} = request;

    let tarifKomponenUuidList = tindakan.map(tn => {
      if(tn.komponen_tarif) return tn.komponen_tarif.map(k => k.tarif_komponen_uuid);
    }).filter(d => d !== undefined)[0];

    let tindakanUuidList = tindakan.map(t => {
      if(t.tindakan_uuid) return t.tindakan_uuid;
    }).filter(d => d !== undefined);

    let penjaminUuidList = request.tag_penjamin.map(p => p.penjamin_uuid);

    let [, , pnjmin] = await Promise.all([
      isUuidExist(tindakanUuidList, TindakanModel, "tindakan_uuid"),
      isUuidExist(tarifKomponenUuidList, NameTarifKomponenModel, "tarif_komponen_uuid"),
      isUuidExist(penjaminUuidList, PenjaminModel, "penjamin_uuid")
    ]);
       
    pnjmin = pnjmin.map(p => ({ penjamin_uuid: p.uuid, penjamin_name: p.name }));
    let tindakanList = [];
    let uuidTindakanLabList = tindakan.map(t => t.tarif_komponen_tindakan_lab_uuid).filter(d => d !== undefined);
    let komponenTindakanLabList = await LabRepository.findAllByUuidIn(uuidTindakanLabList, request.faskes_uuid);
    // let itemPemeriksaanOrKelompokPemeriksaan = await LabRepository.findItemPemeriksanOrKelompokPemeriksaanByUuid({faskes_uuid: request.faskes_uuid, uuid: komponenTindakanLabList.map(k => k.tarif_lab_item_uuid)});
    uuidTindakanLabList.forEach(u => {
      let isExist = komponenTindakanLabList.find(k => k.uuid == u);
      if(!isExist) throw new HttpException(generateErrorResponse("Gagal", "notfound", `komponen_tindakan_lab_uuid ${u} tidak ditemukan`), HttpStatus.NOT_FOUND);
      tindakanList.push({
        tarif_komponen_tindakan_lab_uuid: isExist.uuid,
        nama_tindakan: isExist.TarifLabModel.name,
        grand_total: isExist.TarifLabModel.grand_total,
        tarif_lab_item_uuid: isExist.tarif_lab_item_uuid,
      });
    });
    tindakan.forEach(t => {
      if(t.tindakan_uuid){
        tindakanList.push(t)
      }
    });
      const tarifTindakn =  {
        uuid: request.uuid,
        faskes_uuid: request.faskes_uuid,
        jenis_tarif: request.jenis_tarif,
        code: request.code,
        name: request.name,
        is_mcu: request.is_mcu,
        mode: request.mode_pilihan_tarif,
        grand_total: request.grand_total,
        unit_pelayanan: JSON.stringify(request.tag_unit_pelayanan),
        penjamin: JSON.stringify(pnjmin),
        tindakan: JSON.stringify(tindakanList),
        status: request.status
      }

      await sequelizeInstance.transaction(async tr => {
        await TarifRepository.save(tarifTindakn, TarifModel, tr);
      });
      return generateSuccessResponse(`Berhasil membuat tarif mcu true`);    
  }

  static async updateTarifMcuTrue(request){
     request = ZodValidator.validate(TarifValidation.UPDATE_IS_MCU_TRUE, request);
     let {tindakan, tag_unit_pelayanan, tag_penjamin} = request;
      let penjaminUuidList = tag_penjamin.map(p => p.penjamin_uuid);
      let tindakanUuidList = tindakan.map(t => {if(t.tindakan_uuid)return t.tindakan_uuid}).filter(d => d !== undefined);
      let tarifkomponenUuidList = tindakan.map(t => {
        if(t.komponen_tarif){
          return t.komponen_tarif.map(k => {
            return k.tarif_komponen_uuid;
          })
        }
      }).filter(d => d !== undefined).flat();

     let [penjaminList, , tarifKomponenList, tarif] = await Promise.all([
      isUuidExist(penjaminUuidList, PenjaminModel, "penjamin_uuid"),
      isUuidExist(tindakanUuidList, TindakanModel,  "tindakan_uuid"),
      isUuidExist(tarifkomponenUuidList, NameTarifKomponenModel, "tarif_komponen_uuid"),
      TarifRepository.findByUuid({faskes_uuid: request.faskes_uuid, uuid: request.uuid}, TarifModel)
     ]);
     if(!tarif) throw new HttpException(generateErrorResponse("Gagal", "notfound", `tarif dengan uuid ${request.uuid} tidak ditemukan`), HttpStatus.NOT_FOUND);
     await sequelizeInstance.transaction(async tr => {
      affectedRowMustBeOne(await TarifRepository.update({
        id: tarif.id,
        uuid: tarif.uuid,
        faskes_uuid: tarif.faskes_uuid,
        jenis_tarif: request.jenis_tarif ?? tarif.jenis_tarif,
        code: request.code ?? tarif.code,
        name: request.name ?? tarif.name,
        grand_total: request.grand_total ?? tarif.grand_total,
        mode: request.mode ?? tarif.mode,
        penjamin: JSON.stringify(penjaminList.map(p => ({penjamin_uuid: p.uuid, penjamin_name: p.name}))) ?? tarif.penjamin,
        unit_pelayanan: JSON.stringify(tag_unit_pelayanan) ?? tarif.unit_pelayanan,
        tindakan: JSON.stringify(request.tindakan) ?? tarif.tindakan,
        is_mcu: request.is_mcu ?? tarif.is_mcu,
        status: request.status ?? tarif.status
      }, tr));
     });
     return generateSuccessResponse(`Berhasil memperbaru tarif is mcu true`);
  }




  static async createTarifRuangan(request) {
    request = ZodValidator.validate(TarifValidation.CREATE_RUANGAN, request);
    let [penjaminList, ] = await Promise.all([
      isUuidExist(request.tarif_penjamin.map(t => t.penjamin_uuid), PenjaminModel, "penjamin_uuid"),
      findPartOf({faskes_uuid: request.faskes_uuid, uuid: request.location_uuid}, LokasiModel)
    ]);
    penjaminList = request.tarif_penjamin.map(tp => {
      const match = penjaminList.find(p => p.uuid == tp.penjamin_uuid);
      return {
        penjamin_uuid: match.uuid,
        harga: tp.harga
      }
    })
    request.unit_pelayanan = JSON.stringify(request.unit_pelayanan);
    request.penjamin = JSON.stringify(penjaminList);
    delete request.tarif_penjamin;
    await sequelizeInstance.transaction(async tr => {
      await TarifRepository.save(request, TarifModel, tr);
    });
    console.log(request);
    return generateSuccessResponse(`Berhasil menambahkan tarif ruangan`);
  }



  static async updateRuangan(request){
    request = ZodValidator.validate(TarifValidation.UPDATE_RUANGAN, request);
    let tarifRuangan = await TarifRepository.findByUuid({faskes_uuid: request.faskes_uuid, uuid: request.uuid}, TarifModel);
    if(!tarifRuangan) throw new HttpException(generateErrorResponse("Gagal", "notfound", `tarif ruangan dengan uuid ${request.uuid} tidak ditemukan`), HttpStatus.NOT_FOUND);
    let [penjaminList, ] = await Promise.all([
      isUuidExist(request.tarif_penjamin.map(t => t.penjamin_uuid), PenjaminModel, "penjamin_uuid"),
      findPartOf({faskes_uuid: request.faskes_uuid, uuid: request.location_uuid}, LokasiModel)
    ])
    penjaminList = request.tarif_penjamin.map(tp => {
      const match = penjaminList.find(p => p.uuid == tp.penjamin_uuid);
      return {
        penjamin_uuid: match.uuid,
        harga: tp.harga
      }
    })
    request.unit_pelayanan = JSON.stringify(request.unit_pelayanan);
    request.penjamin = JSON.stringify(penjaminList);
    delete request.tarif_penjamin;
    await sequelizeInstance.transaction(async tr => {
      await TarifRepository.update({
        id: tarifRuangan.id,
        uuid: tarifRuangan.uuid,
        faskes_uuid: tarifRuangan.faskes_uuid,
        name: request.name ?? tarifRuangan.name,
        code: request.code ?? tarifRuangan.code,
        jenis_tarif: request.jenis_tarif ?? tarifRuangan.jenis_tarif,
        penjamin: JSON.stringify(penjaminList) ?? tarifRuangan.penjamin,
        location_uuid: request.location_uuid ?? tarifRuangan.location_uuid,
        unit_pelayanan: JSON.stringify(request.unit_pelayanan) ?? tarifRuangan.unit_pelayanan,
        status: request.status ?? tarifRuangan.status
      }, tr);
    });
    return generateSuccessResponse(`Berhasil memperbarui tarif ruangan`);
  }

  static async getAllTarif(request) {
    const filters = { name: request.name, unit: request.unit, penjamin: request.penjamin };
    let result = await this.getAllGroupedTarifData(request.jenis, filters, request.faskes_uuid);
    result = this.applyFilters(result, { name: request.name, unit: request.unit, penjamin: request.penjamin });
    const { paginatedResult, paginationInfo } = this.paginateResults(result, request.page, request.pageSize);
    return Result.responseWithPaginate(messageSuccessShow, paginationInfo, paginatedResult);
  }


  static async getAllTarifAktif(faskes_uuid) {
    const result = await TarifRepository.getAllTarifAktif(faskes_uuid);
    return successResponse(messageSuccessShow, result);
  }

  static async exportTarif() {
    const result = await TarifRepository.exportTarif();
    return successResponse(messageSuccessExport, result);
  }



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
}

