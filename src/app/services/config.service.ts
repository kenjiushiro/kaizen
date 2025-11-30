import { inject, Injectable, signal } from '@angular/core';
import { FieldType, HabitMetadata } from '../models/habit-metadata';
import environment from '../../environments/environment';
import { Spreadsheet } from '../models/sheets';
import { SheetsService } from './sheets.service';
import { ReservedSheets, rowToHabitMetadata } from '../shared/utils';

@Injectable({
  providedIn: 'root'
})
export class ConfigService {
  sheetsService = inject(SheetsService);
  journalSpreadsheet = signal<Spreadsheet | null>(null);
  habitMetadata = signal<HabitMetadata[]>([]);

  private async loadSpreadsheet() {
    return await this.sheetsService
      .getSpreadsheet(environment.journal.journalSpreadsheetName)
      .then(journalSpreadsheet => {
        this.journalSpreadsheet.set(journalSpreadsheet);
        return journalSpreadsheet;
      });
  }

  constructor() { }

  public getHabitColor(habit?: HabitMetadata, accent: boolean = false) {
    let color;
    switch (habit?.type) {
      case 'Positive':
        color = environment.journal.backgroundColors.positive;
        break;
      case 'Negative':
        color = environment.journal.backgroundColors.negative;
        break;
      case 'Control':
        color = environment.journal.backgroundColors.control;
        break;
      default:
        color = environment.journal.backgroundColors.header;
        break;
    }
    if (accent) {
      return {
        red: color.red - 0.1,
        green: color.green - 0.1,
        blue: color.blue - 0.1,
      }
    }
    return color;
  }

  public getHabitDefaultValue(habit: HabitMetadata) {
    return habit.fieldType === 'Boolean' ? false
      : habit.fieldType === 'Number' ? '0'
        : '';
  }

  private async fetchConfig() {
    this.loadSpreadsheet()
      .then(ss => this.sheetsService.getSheet(ss, ReservedSheets.CONFIG))
      .then(habitMetadata => this.habitMetadata.set(
        habitMetadata.values.map(rowToHabitMetadata)
      ))
  }

  public rowIs(row: string[], fieldType: FieldType) {
    return this.habitMetadata().find(h => h.name === row[0])?.fieldType === fieldType
  }

  public getRowOptions(row: string[]) {
    return this.habitMetadata().find(h => h.name === row[0])?.options;
  }

  async habits(forceFetch = false) {
    if (forceFetch || this.habitMetadata().length === 0) {
      await this.fetchConfig()
    }
    console.log('hmeta', this.habitMetadata())
    return this.habitMetadata();
  }

}
