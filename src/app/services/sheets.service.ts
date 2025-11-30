import { inject, Injectable } from '@angular/core';
import { Cell, Sheet, SheetData, Spreadsheet, UpdatedRangeResult } from '../models/sheets';
import { GapiService } from './gapi.service';
import { DriveService } from './drive.service';

@Injectable({
  providedIn: 'root'
})
export class SheetsService {
  private readonly gapiService = inject(GapiService)
  private readonly driveService = inject(DriveService);
  private readonly spreadsheetMimetype: string = 'application/vnd.google-apps.spreadsheet';

  async createSpreadsheet(spreadsheetName: string) {
    return await this.driveService.createFile(spreadsheetName, this.spreadsheetMimetype)
      .then(response => response.result)
      .catch(error => console.error({ error }))
  }

  async getSpreadsheet(spreadsheetName: string): Promise<Spreadsheet> {
    return await this.driveService.getFiles(spreadsheetName)
      .then(file =>
        this.gapiService.sheets()
          .then(sheets => sheets.spreadsheets.get({
            spreadsheetId: file.id
          }))
      )
      .then(response => response.result)
      .catch(error => console.error({ error }))
  }

  async getSheet(spreadsheet: Spreadsheet, sheetName: string): Promise<SheetData> {
    return await this.gapiService.sheets()
      .then(sheets => sheets.spreadsheets.values.get({
        spreadsheetId: spreadsheet.spreadsheetId,
        range: `'${sheetName}'`
      }))
      .then(response => response.result)
      .catch(error => console.error({ error }));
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
      .catch(error => console.error({ error }));
  }

  private mapCell(sheetId: number, cell: Cell) {
    const mapped: any = {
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
    if (cell.cellMask === 'Boolean') {
      mapped.repeatCell.cell.dataValidation = {
        condition: {
          type: 'BOOLEAN'
        },
        strict: true,
        showCustomUi: true,
      }
      mapped.repeatCell.cell.userEnteredValue = {
        boolValue: cell.value
      }
    }

    else if (cell.cellMask === 'Select') {
      mapped.repeatCell.cell.dataValidation = {
        condition: {
          type: 'ONE_OF_LIST',
          values: cell.options?.map(option => ({
            userEnteredValue: option

          })),
        },
        strict: true,
        showCustomUi: true,
      }
    }

    return mapped;
  }

  async updateRange(spreadsheet: Spreadsheet, sheetName: string, cells: Cell[]): Promise<UpdatedRangeResult> {
    const sheetId = spreadsheet.sheets.find(x => x.properties.title === sheetName)?.properties.sheetId;
    return await this.gapiService.sheets()
      .then(sheets => sheets.spreadsheets.batchUpdate({
        spreadsheetId: spreadsheet.spreadsheetId,
        requests:
          cells.map(cell => this.mapCell(sheetId!, cell))
      }))
      .then(response => response.result)
      .catch(error => console.error({ error }));
  }

  async createSheet(spreadsheet: Spreadsheet, sheetName: string, rowCount?: number, columnCount?: number): Promise<Sheet> {
    return await this.gapiService.sheets()
      .then(sheets => sheets.spreadsheets.batchUpdate({
        spreadsheetId: spreadsheet.spreadsheetId,
        requests: [{
          addSheet: {
            properties: {
              title: sheetName,
              gridProperties: {
                rowCount,
                columnCount
              }
            }
          }
        }],
      }))
      .then(response => response.result.replies[0].addSheet)
      .catch(error => console.error({ error }));
  }

  async addSheetMetadata(spreadsheet: Spreadsheet, sheetName: string, metadata: {
    metadataKey: string,
    metadataValue: string
  }[]
  ): Promise<Sheet> {
    const sheetId = spreadsheet.sheets.find(x => x.properties.title === sheetName)?.properties.sheetId;
    const requests = metadata.map(x => (
      {
        createDeveloperMetadata: {
          developerMetadata: {
            metadataKey: x.metadataKey,
            metadataValue: x.metadataValue,
            visibility: "DOCUMENT",
            location: {
              sheetId,
            }
          }
        }
      }
    ));

    return await this.gapiService.sheets()
      .then(sheets => sheets.spreadsheets.batchUpdate({
        spreadsheetId: spreadsheet.spreadsheetId,
        requests,
      }))
      .then(response => response.result.replies[0].addSheet)
      .catch(error => console.error({ error }));

  }
}
