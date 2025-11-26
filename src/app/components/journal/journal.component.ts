import { Component, inject, OnInit, signal, WritableSignal } from '@angular/core';
import { DriveService } from '../../services/drive.service';
import { SheetsService } from '../../services/sheets.service';
import { firstValueFrom, switchMap, tap } from 'rxjs';
import { getCurrentMonthSheetName, reservedSheets, rowToHabitMetadata } from '../../shared/utils';
import { FieldType, HabitMetadata, HabitType } from '../../models/habit-metadata';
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
  sheets: WritableSignal<string[]> = signal([]);
  rows: WritableSignal<string[][]> = signal([]);
  habitMetadata: WritableSignal<HabitMetadata[]> = signal([]);
  spreadsheet: WritableSignal<Promise<Spreadsheet> | null> = signal(null);

  async fetchJournal(month: string) {
    await this.spreadsheet()?.then(ss => {
      this.sheetsService.getSheet(ss, month).subscribe(
        sheet => this.rows.set(sheet.values))
    })

  }

  isBooleanRow(row: string[]) {
    return this.habitMetadata().find(h => h.name === row[0])?.fieldType === 'Boolean';
  }

  async fetchConfig() {
    await this.spreadsheet()?.then(ss => {
      this.sheetsService.getSheet(ss, 'Config')
        .subscribe(sheet => this.habitMetadata.set(
          sheet.values.map(rowToHabitMetadata)));
    })
  }

  async ngOnInit(): Promise<void> {
    this.spreadsheet.set(firstValueFrom(this.driveService.getFiles('Bullet Journal')
      .pipe(
        switchMap(file => this.sheetsService.getSpreadsheet(file.id)),
        tap(spreadsheet => {
          this.sheets.set(spreadsheet.sheets
            .filter(reservedSheets)
            .map(sheet => sheet.properties.title))
        }))));

    await this.fetchConfig();
    await this.fetchJournal(getCurrentMonthSheetName())
  }
}
