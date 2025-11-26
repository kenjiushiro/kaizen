export interface SheetData {
  range: string;
  values: string[][];
}

export interface Sheet {
  properties: {
    sheetid: number;
    title: string;
    index: number;
    sheettype: 'grid',
    gridproperties: {
      rowcount: number;
      columncount: number;
      frozencolumncount: 1
    }
  }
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
