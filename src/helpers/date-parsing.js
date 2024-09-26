import BadRequestException from "../errors/bad_request-exception.js";
import { messageErrorSave } from "../validations/message-validation-error.js";

function parseDateString(dateString) {
  // Check if the dateString matches the format DD/MM/YYYY
  const dateRegex = /^(\d{2})\/(\d{2})\/(\d{4})$/;
  const match = dateString.match(dateRegex);

  if (!match) {
    throw new BadRequestException(
      messageErrorSave,
      "Format tanggal harus DD/MM/YYYY"
    );
  }

  const [, day, month, year] = match;

  // JavaScript months are 0-indexed, so we subtract 1 from the month
  const date = new Date(year, month - 1, day);

  // Check if the date is valid
  if (
    isNaN(date.getTime()) ||
    date.getDate() != day ||
    date.getMonth() != month - 1 ||
    date.getFullYear() != year
  ) {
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

export { parseData, parseDateString };
