import { Component, inject, OnInit, signal } from '@angular/core';
import { DriveService } from '../../services/drive.service';
import { SheetsService } from '../../services/sheets.service';
import { getCurrentMonthSheetName, ReservedSheets, reservedSheets, rowToHabitMetadata } from '../../shared/utils';
import { FieldType, HabitMetadata } from '../../models/habit-metadata';
import { Spreadsheet } from '../../models/sheets';

@Component({
  selector: 'app-journal',
  imports: [],
  templateUrl: './journal.component.html',
  styleUrl: './journal.component.scss'
})
export class JournalComponent implements OnInit {
  private readonly driveService = inject(DriveService);
  private readonly sheetsService = inject(SheetsService);

  sheets = signal<string[]>([]);
  rows = signal<string[][]>([]);
  habitMetadata = signal<HabitMetadata[]>([]);
  spreadsheet = signal<Spreadsheet | null>(null);

  async ngOnInit() {
    await this.loadSpreadsheet();
    await this.fetchConfig();
    await this.fetchJournal(getCurrentMonthSheetName());
  }

  private async loadSpreadsheet() {
    const file = await this.driveService.getFiles('Bullet Journal');
    const ss = await this.sheetsService.getSpreadsheet(file.id);

    this.spreadsheet.set(ss);

    this.sheets.set(
      ss.sheets
        .filter(reservedSheets)
        .map(s => s.properties.title)
    );
  }

  async fetchJournal(month: string) {
    const ss = this.spreadsheet();
    if (!ss) return;

    const sheet = await this.sheetsService.getSheet(ss, month);

    if (month === getCurrentMonthSheetName()) {
      sheet.values = sheet.values.map(row => row.slice(0, new Date().getDate() + 1));
    }
    this.rows.set(sheet.values);
  }

  async fetchConfig() {
    const ss = this.spreadsheet();
    if (!ss) return;

    const sheet = await this.sheetsService.getSheet(ss, ReservedSheets.CONFIG);

    this.habitMetadata.set(
      sheet.values.map(rowToHabitMetadata)
    );
  }

  isBooleanRow(row: string[]) {
    return (
      this.habitMetadata().find(h => h.name === row[0])?.fieldType === 'Boolean'
    );
  }
}
