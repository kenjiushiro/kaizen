import { FieldType, HabitMetadata, HabitType } from "../journal/models/habit-metadata";
import { Sheet } from "../google/models/sheets";

export function getMonthName(month: string) {
  switch (month) {
    case '1':
      return 'Enero';
    case '2':
      return 'Febrero';
    case '3':
      return 'Marzo';
    case '4':
      return 'Abril';
    case '5':
      return 'Mayo';
    case '6':
      return 'Junio';
    case '7':
      return 'Julio';
    case '8':
      return 'Agosto';
    case '9':
      return 'Septiembre';
    case '10':
      return 'Octubre';
    case '11':
      return 'Noviembre';
    case '12':
      return 'Diciembre';
    default:
      throw `Month ${month} out of bounds`;
  }
}

export function getSheetName(month: string, year: string) {
  return `${getMonthName(month)} ${year}`
}

export function getCurrentMonthSheetName() {
  const today = new Date();
  return getSheetName(`${today.getMonth() + 1}`, `${today.getFullYear()}`)
}

export function indexToA1(row: number, col: number): string {
  let column = "";
  col += 1;

  while (col > 0) {
    const mod = (col - 1) % 26;
    column = String.fromCharCode(65 + mod) + column;
    col = Math.floor((col - mod) / 26);
  }
  const rowNum = row + 1;
  return `${column}${rowNum}`;
}

export enum ReservedSheets {
  CONFIG = 'Config',
  TEMPLATE = 'Template',
}

export function reservedSheets(sheet: Sheet) {
  return !(Object.values(ReservedSheets) as string[]).includes(sheet.properties.title)
}

export function rowToHabitMetadata(row: string[]): HabitMetadata {
  return {
    name: row[0],
    type: row[1] as HabitType,
    fieldType: row[2] as FieldType,
    options: row[3]?.split(',')
  };
}
