import excel from "exceljs";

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
