import SuratService from "../services/surat-service.js";

export default class SuratController {
  static async createSurat(req, res, nextFunction) {
    try {
      const newSurat = await SuratService.createSurat(req.body);
      res.status(201).json(newSurat);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async updateSurat(req, res, nextFunction) {
    try {
      const updatedSurat = await SuratService.updateSurat(
        req.params.uuid,
        req.body
      );
      res.status(200).json(updatedSurat);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllSurat(req, res, nextFunction) {
    try {
      const page = parseInt(req.query.page) || 1;
      const pageSize = parseInt(req.query.pageSize) || 10;
      const query = req.query.name;

      if (query) {
        const suratList = await SuratService.searchSurat(query);
        res.status(200).json(suratList);
      } else {
        const suratList = await SuratService.getAllSurat(page, pageSize);
        res.status(200).json(suratList);
      }
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllSuratAktif(req, res, nextFunction) {
    try {
      const suratList = await SuratService.getAllSuratAktif();
      res.status(200).json(suratList);
    } catch (error) {
      nextFunction(error);
    }
  }
  static async importSurat(req, res, nextFunction) {
    try {
      // const data = await SuratService.importSurat(req.body.file);
      res.status(200).json({ message: "Ongoing..." });
    } catch (error) {
      nextFunction(error);
    }
  }

  static async exportSurat(req, res, nextFunction) {
    try {
      const data = await SuratService.exportSurat();
      res.status(200).json(data);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getSuratById(req, res, nextFunction) {
    try {
      const surat = await SuratService.getSuratById(req.params.uuid);
      res.status(200).json(surat);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async deleteSurat(req, res, nextFunction) {
    try {
      const surat = await SuratService.deleteSurat(req.params.uuid);
      res.status(200).send(surat);
    } catch (error) {
      nextFunction(error);
    }
  }
}
