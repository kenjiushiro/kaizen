import { Sheet } from "../models/sheets";

export function getMonthName(month: number) {
  switch (month) {
    case 0:
      return 'Enero';
    case 1:
      return 'Febrero';
    case 2:
      return 'Marzo';
    case 3:
      return 'Abril';
    case 4:
      return 'Mayo';
    case 5:
      return 'Junio';
    case 6:
      return 'Julio';
    case 7:
      return 'Agosto';
    case 8:
      return 'Septiembre';
    case 9:
      return 'Octubre';
    case 10:
      return 'Noviembre';
    case 11:
      return 'Diciembre';
  }
  throw 'Month out of bounds';
}

export function getSheetName(month: number, year: number) {
  return `${getMonthName(month)} ${year}`
}

export function getCurrentMonthSheetName() {
  const today = new Date();
  return getSheetName(today.getMonth(), today.getFullYear())
}

export function reservedSheets(sheet: Sheet) {
  return !['Config', 'Template'].includes(sheet.properties.title)
}

