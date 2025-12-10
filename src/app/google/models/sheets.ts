export interface SheetData {
  range: string;
  values: string[][];
}

export interface CreateSheetResult {
  result: {
    replies: {
      addSheet: Sheet
    }[]
  }
}

export interface Sheet {
  developerMetadata:
  {
    metadataKey: string,
    metadataValue: string,
  }[],
  properties: {
    sheetId: number;
    title: string;
    index: number;
    sheetType: 'grid',
    gridProperties: {
      rowCount: number;
      columnCount: number;
      frozenColumnCount: 1
    }
  }
}

export interface UpdatedRangeResult {
  spreadsheetId: string;
  updatedCells: number;
  updatedColumns: number;
  updatedRange: string;
  updatedRows: number;
}

export interface Color {
  red: number;
  green: number;
  blue: number;
  alpha?: number;
}

export enum ThemeColorStyle {
  'THEME_COLOR_TYPE_UNSPECIFIED',
  'TEXT',
  'BACKGROUND',
  'ACCENT1',
  'ACCENT2',
  'ACCENT3',
  'ACCENT4',
  'ACCENT5',
  'ACCENT6',
  'LINK'
}

export enum NumberFormatType {
  'NUMBER_FORMAT_TYPE_UNSPECIFIED',
  'TEXT',
  'NUMBER',
  'PERCENT',
  'CURRENCY',
  'DATE',
  'TIME',
  'DATE_TIME',
  'SCIENTIFIC'
}

export interface NumberFormat {
  type: NumberFormatType;
  pattern: string;
}

export interface CellFormat {
  numberFormat: NumberFormat;
  backgroundColorStyle: ColorStyle;
  borders: Borders;
}

export interface TextFormat {
  foregroundColorStyle?: ColorStyle;
  fontFamily?: string;
  fontSize?: number;
  bold?: boolean;
  italic?: boolean;
  strikethrough?: boolean;
  underline?: boolean;
}

export interface Cell {
  value: string | number | boolean;
  backgroundColor: Color;
  row: number;
  column: number;
  cellMask?: 'String' | 'Number' | 'Boolean' | 'Select';
  options?: string[];
  textFormat?: TextFormat;
}

export interface ColorStyle {
  rgbColor?: Color;
  themeColor?: ThemeColorStyle;
}

export enum Style {
  'STYLE_UNSPECIFIED',
  'DOTTED',
  'DASHED',
  'SOLID',
  'SOLID_MEDIUM',
  'SOLID_THICK',
  'NONE',
  'DOUBLE'
}

export interface Borders {
  top: Border;
  bottom: Border;
  left: Border;
  right: Border;
}

export interface Border {
  style: Style;
  width: number;
  color: Color;
  colorStyle: ColorStyle;
}

export interface Spreadsheet {
  spreadsheetId: string;
  properties: {
    title: string;
    locale: string;
  };
  sheets: Sheet[];
  spreadsheetUrl: string;
}
