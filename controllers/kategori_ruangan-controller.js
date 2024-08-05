import KategoriRuanganService from "../services/kategori_ruangan-service.js";

export default class KategoriRuanganController {
  static async createKategoriRuangan(req, res) {
    try {
      const newKategoriRuangan =
        await KategoriRuanganService.createKategoriRuangan(req.body);
      res.status(201).json(newKategoriRuangan);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async updateKategoriRuangan(req, res) {
    try {
      const updatedKategoriRuangan =
        await KategoriRuanganService.updateKategoriRuangan(
          req.params.uuid,
          req.body
        );
      res.status(200).json(updatedKategoriRuangan);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async getAllKategoriRuangan(req, res) {
    try {
      const query = req.query.name;
      if (query) {
        const kategoriRuanganList =
          await KategoriRuanganService.searchKategoriRuangan(query);
        res.status(200).json(kategoriRuanganList);
      } else {
        const kategoriRuanganList =
          await KategoriRuanganService.getAllKategoriRuangan();
        res.status(200).json(kategoriRuanganList);
      }
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async getKategoriRuanganById(req, res) {
    try {
      const kategoriRuangan =
        await KategoriRuanganService.getKategoriRuanganById(req.params.uuid);
      res.status(200).json(kategoriRuangan);
    } catch (error) {
      res.status(404).json({ error: error.message });
    }
  }

  static async deleteKategoriRuangan(req, res) {
    try {
      await KategoriRuanganService.deleteKategoriRuangan(req.params.uuid);
      res.status(204).send();
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
}
