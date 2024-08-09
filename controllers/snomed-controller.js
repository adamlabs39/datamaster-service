import SNOMEDService from "../services/snomed-service.js";

export default class SNOMEDController {
  static async createSNOMED(req, res, nextFunction) {
    try {
      const newSNOMED = await SNOMEDService.createSNOMED(req.body);
      res.status(201).json(newSNOMED);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async updateSNOMED(req, res, nextFunction) {
    try {
      const updatedSNOMED = await SNOMEDService.updateSNOMED(
        req.params.uuid,
        req.body
      );
      res.status(200).json(updatedSNOMED);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllSNOMED(req, res, nextFunction) {
    try {
      const page = parseInt(req.query.page) || 1;
      const pageSize = parseInt(req.query.pageSize) || 10;
      const query = req.query.name;

      if (query) {
        const snomedList = await SNOMEDService.searchSNOMED(query);
        res.status(200).json(snomedList);
      } else {
        const snomedList = await SNOMEDService.getAllSNOMED(page, pageSize);
        res.status(200).json(snomedList);
      }
    } catch (error) {
      nextFunction(error);
    }
  }
  static async getAllSNOMEDAktif(req, res, nextFunction) {
    try {
      const snomedList = await SNOMEDService.getAllSNOMEDAktif();
      res.status(200).json(snomedList);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async importSNOMED(req, res, nextFunction) {
    try {
      console.log(res);
      // const data = await SNOMEDService.importSNOMED(req.body.file);
      res.status(200).json({ message: "Ongoing..." });
    } catch (error) {
      nextFunction(error);
    }
  }

  static async exportSNOMED(req, res, nextFunction) {
    try {
      const data = await SNOMEDService.exportSNOMED();
      res.status(200).json(data);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getSNOMEDById(req, res, nextFunction) {
    try {
      const snomed = await SNOMEDService.getSNOMEDById(req.params.uuid);
      res.status(200).json(snomed);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async deleteSNOMED(req, res, nextFunction) {
    try {
      const snomed = await SNOMEDService.deleteSNOMED(req.params.uuid);
      res.status(200).send(snomed);
    } catch (error) {
      nextFunction(error);
    }
  }
}
