import excel from 'exceljs';

/**
 * 
 * @param {string} pathFile 
 * @returns {import('exceljs').Worksheet}
 */
export async function parseExcel(pathFile){
    const workBook = new excel.Workbook();
    await workBook.xlsx.readFile(pathFile);
    const workSheet = workBook.getWorksheet(1);
    return workSheet;
}