import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom, Observable } from 'rxjs';
import { Sheet, SheetData, Spreadsheet } from '../models/sheets';

@Injectable({
  providedIn: 'root'
})
export class SheetsService {
  private readonly httpClient = inject(HttpClient)
  constructor() {
  }

  getSpreadsheet(spreadsheetId: string): Promise<Spreadsheet> {
    // console.log({ gapi });
    // console.log(gapi.client);
    // console.log(gapi.client.sheets);
    // gapi.client.sheets.spreadsheets.values.get
    //   ({
    //     spreadsheetId: spreadsheetId,
    //     range: 'A1',
    //   }).then((x: any) => console.log({ x }));

    return firstValueFrom(this.httpClient.get<Spreadsheet>(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}`));
  }

  getSheet(spreadsheet: Spreadsheet, sheetName: string): Promise<SheetData> {
    return firstValueFrom(this.httpClient.get<SheetData>(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheet.spreadsheetId}/values/'${sheetName}'`));
  }

  writeRange(spreadsheet: Spreadsheet, sheetName: string, range: string, values: string[][]): Promise<Sheet> {
    return firstValueFrom(this.httpClient
      .put<Sheet>(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheet.spreadsheetId}/values/'${sheetName}'!${range}`,
        {
          values
        },
        { params: { valueInputOption: 'USER_ENTERED' } }
      ));
  }

  createSheet(spreadsheet: Spreadsheet, sheetName: string): Promise<Sheet> {
    return firstValueFrom(this.httpClient
      .post<Sheet>(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheet.spreadsheetId}:batchUpdate`,
        {
          "requests": [
            {
              "addSheet": {
                "properties": {
                  "title": sheetName
                }
              }
            }
          ]
        }
      ));
  }
}
