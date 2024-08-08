import TindakanService from "../services/tindakan-service.js";

export default class TindakanController {
  static async createTindakan(req, res, nextFunction) {
    try {
      const newTindakan = await TindakanService.createTindakan(req.body);
      res.status(201).json(newTindakan);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async updateTindakan(req, res, nextFunction) {
    try {
      const updatedTindakan = await TindakanService.updateTindakan(
        req.params.uuid,
        req.body
      );
      res.status(200).json(updatedTindakan);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllTindakan(req, res, nextFunction) {
    try {
      const page = parseInt(req.query.page) || 1;
      const pageSize = parseInt(req.query.pageSize) || 10;
      const query = req.query.name;

      if (query) {
        const tindakanList = await TindakanService.searchTindakan(query);
        res.status(200).json(tindakanList);
      } else {
        const tindakanList = await TindakanService.getAllTindakan(
          page,
          pageSize
        );
        res.status(200).json(tindakanList);
      }
    } catch (error) {
      nextFunction(error);
    }
  }
  static async getAllTindakanAktif(req, res, nextFunction) {
    try {
      const tindakanList = await TindakanService.getAllTindakanAktif();
      res.status(200).json(tindakanList);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async importTindakan(req, res, nextFunction) {
    try {
      // const data = await TindakanService.importTindakan(req.body.file);
      res.status(200).json({ message: "Ongoing..." });
    } catch (error) {
      nextFunction(error);
    }
  }

  static async exportTindakan(req, res, nextFunction) {
    try {
      const data = await TindakanService.exportTindakan();
      res.status(200).json(data);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getTindakanById(req, res, nextFunction) {
    try {
      const tindakan = await TindakanService.getTindakanById(req.params.uuid);
      res.status(200).json(tindakan);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async deleteTindakan(req, res, nextFunction) {
    try {
      const tindakan = await TindakanService.deleteTindakan(req.params.uuid);
      res.status(200).send(tindakan);
    } catch (error) {
      nextFunction(error);
    }
  }
}
