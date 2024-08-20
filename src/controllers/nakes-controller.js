import deleteFile from "../helpers/delete-file.js";
import NotFoundException from "../errors/notfound-exception.js";
import NakesService from "../services/nakes-service.js";
import { faskes_uuid_dummy } from "../helpers/faskes-uuid.js";

export default class NakesController {
  static async createNakes(req, res, nextFunction) {
    try {
      // const faskes_uuid = res.locals.jwtData.faskesUuid;
      const body = { ...req.body, faskes_uuid: faskes_uuid_dummy };
      const newNakes = await NakesService.createNakes(body);
      res.status(201).json(newNakes);
    } catch (error) {
      console.log(error);
      nextFunction(error);
    }
  }

  static async updateNakes(req, res, nextFunction) {
    try {
      const updatedNakes = await NakesService.updateNakes(
        req.params.uuid,
        req.body
      );
      res.status(200).json(updatedNakes);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllNakes(req, res, nextFunction) {
    try {
      const page = parseInt(req.query.page) || 1;
      const pageSize = parseInt(req.query.limit) || 10;
      const query = req.query.name;

      if (query) {
        const nakesList = await NakesService.searchNakes(query, page, pageSize);
        res.status(200).json(nakesList);
      } else {
        const nakesList = await NakesService.getAllNakes(page, pageSize);
        res.status(200).json(nakesList);
      }
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getNakesAktif(req, res, nextFunction) {
    try {
      const nakesList = await NakesService.getAllNakesAktif();
      res.status(200).json(nakesList);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getNakesById(req, res, nextFunction) {
    try {
      const nakes = await NakesService.getNakesById(req.params.uuid);
      res.status(200).json(nakes);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async importNakes(req, res, nextFunction) {
    try {
      // Periksa apakah req.file ada dan memiliki path yang valid
      if (!req.file || !req.file.path) {
        // Kembalikan pesan error jika file tidak ditemukan
        throw new NotFoundException("File tidak ditemukan dalam request.", 404);
      }

      // Proses file dengan layanan
      const result = await NakesService.importNakes(req.file.path);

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

  static async exportNakes(req, res, nextFunction) {
    try {
      const data = await NakesService.exportNakes();
      res.status(200).json(data);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async deleteNakes(req, res, nextFunction) {
    try {
      const nakes = await NakesService.deleteNakes(req.params.uuid);
      res.status(200).send(nakes);
    } catch (error) {
      nextFunction(error);
    }
  }
}
