import excel from "exceljs";
import { HttpException, HttpStatus } from "../errors/http-exception.js";
import { generateErrorResponse } from "./generate-message.js";

/**
 *
 * @param {string} pathFile
 * @returns {import('exceljs').Worksheet}
 */
export async function parseExcel(pathFile) {
  const workBook = new excel.Workbook();
  await workBook.xlsx.readFile(pathFile);
  const workSheet = workBook.getWorksheet(1);
  return workSheet;
}

/**
 *
 * @param {Array<string | number>} elements
 * @returns { Set<{}>}
 */
export function findDuplicateElement(elements) {
  const seen = new Set();
  const duplicates = [];
  elements.forEach((el) => {
    if (seen.has(el)) {
      duplicates.push(el);
    } else {
      seen.add(el);
    }
  });
  return duplicates;
}


/**
 * 
 * @param {Array<string>} data 
 * @param { string } keyName nama dari data yang tidak boleh duplikat
 */
export function isThereDuplicate(data, keyName){
  const duplicateElement = findDuplicateElement(data);
  if(duplicateElement.length !== 0) {
    throw new HttpException(
      generateErrorResponse("Gagal", "conflic", `${keyName} ${duplicateElement.toString().toUpperCase()} sudah ada, gunakan ${keyName} lain`), HttpStatus.BAD_REQUEST
    )
  }
}