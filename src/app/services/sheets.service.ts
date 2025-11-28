import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Cell, Sheet, SheetData, Spreadsheet, UpdatedRangeResult } from '../models/sheets';
import { GapiService } from './gapi.service';

@Injectable({
  providedIn: 'root'
})
export class SheetsService {
  private readonly httpClient = inject(HttpClient)
  private readonly gapiService = inject(GapiService)


  async getSpreadsheet(spreadsheetId: string): Promise<Spreadsheet> {
    return await this.gapiService.sheets()
      .then(sheets => sheets.spreadsheets.get({
        spreadsheetId: spreadsheetId
      }))
      .then(response => response.result)
      .catch(error => console.log({ error }));
    // return await firstValueFrom(this.httpClient.get<Spreadsheet>(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}`));
  }

  async getSheet(spreadsheet: Spreadsheet, sheetName: string): Promise<SheetData> {
    return await this.gapiService.sheets()
      .then(sheets => sheets.spreadsheets.values.get({
        spreadsheetId: spreadsheet.spreadsheetId,
        range: `'${sheetName}'`
      }))
      .then(response => response.result)
      .catch(error => console.log({ error }));

    // return await firstValueFrom(this.httpClient.get<SheetData>(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheet.spreadsheetId}/values/'${sheetName}'`));
  }

  async writeRange(spreadsheet: Spreadsheet, sheetName: string, range: string, values: string[][]): Promise<UpdatedRangeResult> {
    return await this.gapiService.sheets()
      .then(sheets => sheets.spreadsheets.values.update({
        spreadsheetId: spreadsheet.spreadsheetId,
        range: `'${sheetName}'!${range}`,
        valueInputOption: 'USER_ENTERED',
        resource: { values }
      }))
      .then(response => response.result)
      .catch(error => console.log({ error }));

    // return firstValueFrom(this.httpClient
    //   .put<Sheet>(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheet.spreadsheetId}/values/'${sheetName}'!${range}`,
    //     {
    //       values
    //     },
    //     { params: { valueInputOption: 'USER_ENTERED' } }
    //   ));
  }

  mapCell(sheetId: number, cell: Cell) {
    return {
      repeatCell: {
        fields: '*',
        range: {
          sheetId,
          startRowIndex: cell.row,
          endRowIndex: cell.row + 1,
          startColumnIndex: cell.column,
          endColumnIndex: cell.column + 1,
        },
        cell: {
          userEnteredFormat: {
            backgroundColorStyle: {
              rgbColor: cell.backgroundColor
            },
            textFormat: cell.textFormat
          },
          userEnteredValue: {
            stringValue: cell.value
          }
        }
      }
    }

  }

  async updateRange(spreadsheet: Spreadsheet, sheetName: string, cell: Cell): Promise<UpdatedRangeResult> {
    const sheetId = spreadsheet.sheets.find(x => x.properties.title === sheetName)?.properties.sheetId;
    return await this.gapiService.sheets()
      .then(sheets => sheets.spreadsheets.batchUpdate({
        spreadsheetId: spreadsheet.spreadsheetId,
        requests: [
          this.mapCell(sheetId!, cell)
        ]
      }))
      .then(response => response.result)
      .catch(error => console.log({ error }));

    // return firstValueFrom(this.httpClient
    //   .put<Sheet>(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheet.spreadsheetId}/values/'${sheetName}'!${range}`,
    //     {
    //       values
    //     },
    //     { params: { valueInputOption: 'USER_ENTERED' } }
    //   ));
  }

  async createSheet(spreadsheet: Spreadsheet, sheetName: string): Promise<Sheet> {
    return await this.gapiService.sheets()
      .then(sheets => sheets.spreadsheets.batchUpdate({
        spreadsheetId: spreadsheet.spreadsheetId,
        requests: [
          {
            addSheet: {
              properties: {
                title: sheetName
              }
            }
          }
        ]
      }))
      .then(response => response.result.replies[0].addSheet)
      .catch(error => console.log({ error }));
    // return firstValueFrom(this.httpClient
    //   .post<Sheet>(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheet.spreadsheetId}:batchUpdate`,
    //     {
    //       "requests": [
    //         {
    //           "addSheet": {
    //             "properties": {
    //               "title": sheetName
    //             }
    //           }
    //         }
    //       ]
    //     }
    //   ));
  }
}
