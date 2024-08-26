import deleteFile from "../helpers/delete-file.js";
import NotFoundException from "../errors/notfound-exception.js";
import { faskes_uuid_dummy } from "../helpers/faskes-uuid.js";
import PegawaiService from "../services/pegawai-service.js";

export default class PegawaiController {
  static async createPegawai(req, res, nextFunction) {
    try {
      // const faskes_uuid = res.locals.jwtData.faskesUuid;
      const body = { ...req.body, faskes_uuid: faskes_uuid_dummy };
      const newPegawai = await PegawaiService.createPegawai(body);
      res.status(201).json(newPegawai);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async updatePegawai(req, res, nextFunction) {
    try {
      const updatedPegawai = await PegawaiService.updatePegawai(
        req.params.uuid,
        req.body
      );
      res.status(200).json(updatedPegawai);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllPegawai(req, res, nextFunction) {
    try {
      const page = parseInt(req.query.page) || 1;
      const pageSize = parseInt(req.query.limit) || 10;
      const query = req.query.name;

      if (query) {
        const pegawaiList = await PegawaiService.searchPegawai(query, page, pageSize);
        res.status(200).json(pegawaiList);
      } else {
        const pegawaiList = await PegawaiService.getAllPegawai(page, pageSize);
        res.status(200).json(pegawaiList);
      }
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getPegawaiAktif(req, res, nextFunction) {
    try {
      const pegawaiList = await PegawaiService.getAllPegawaiAktif();
      res.status(200).json(pegawaiList);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getPegawaiById(req, res, nextFunction) {
    try {
      const pegawai = await PegawaiService.getPegawaiById(req.params.uuid);
      res.status(200).json(pegawai);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async importPegawai(req, res, nextFunction) {
    try {
      // Periksa apakah req.file ada dan memiliki path yang valid
      if (!req.file || !req.file.path) {
        // Kembalikan pesan error jika file tidak ditemukan
        throw new NotFoundException();
      }

      // Proses file dengan layanan
      const result = await PegawaiService.importPegawai(req.file.path);

      // Hapus file setelah proses selesai
      await deleteFile(req.file.path);

      // Kirim respons berhasil
      res.status(200).json(result);
    } catch (error) {
      // Hapus file jika terjadi error
      if (req.file && req.file.path) {
        await deleteFile(req.file.path);
      }
      nextFunction(error);
    }
  }

  static async exportPegawai(req, res, nextFunction) {
    try {
      const data = await PegawaiService.exportPegawai();
      res.status(200).json(data);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async deletePegawai(req, res, nextFunction) {
    try {
      const pegawai = await PegawaiService.deletePegawai(req.params.uuid);
      res.status(200).send(pegawai);
    } catch (error) {
      nextFunction(error);
    }
  }
}
