import { FieldType, HabitMetadata, HabitType } from "../models/habit-metadata";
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
