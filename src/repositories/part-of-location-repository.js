import { PartOfLokasi } from "@adameds/model-sdk/datamaster";

export class PartOfLocationRepository {
  static async save(partOfLocation, transaction) {
    await PartOfLokasi.create(partOfLocation, { transaction });
  }
}
