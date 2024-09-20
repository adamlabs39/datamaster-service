import BadRequestException from "../errors/bad_request-exception.js";
import { messageErrorSave } from "../validations/message-validation-error.js";

function parseDateString(dateString) {
  const date = new Date(dateString);
  if (isNaN(date.getTime())) {
    throw new BadRequestException(messageErrorSave, "Tanggal tidak valid");
  }
  return date;
}

function parseData(data) {
  return {
    ...data,
    tanggal_lahir: parseDateString(data.tanggal_lahir),
  };
}

export { parseData };
