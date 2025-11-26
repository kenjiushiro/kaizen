import { Component, inject, OnInit, signal, WritableSignal } from '@angular/core';
import { DriveService } from '../../services/drive.service';
import { SheetsService } from '../../services/sheets.service';
import { switchMap, tap } from 'rxjs';
import { getCurrentMonthSheetName, reservedSheets } from '../../shared/utils';
import { FieldType, HabitMetadata, HabitType } from '../../models/habit-metadata';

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

  fetchJournal(month: string) {
    this.driveService.getFiles('Bullet Journal')
      .pipe(
        switchMap(file => this.sheetsService.getSpreadsheet(file.id)),
        tap(spreadsheet => this.sheets.set(spreadsheet.sheets
          .filter(reservedSheets)
          .map(sheet => sheet.properties.title))
        ),
        switchMap(spreadsheet => this.sheetsService.getSheet(spreadsheet, month)),
        tap(sheet => this.rows.set(sheet.values)),
      )
      .subscribe(sheet => console.log({ sheet }));
  }

  isBooleanRow(row: string[]) {
    return this.habitMetadata().find(h => h.name === row[0])?.fieldType === 'Boolean';
  }

  fetchConfig() {
    this.driveService.getFiles('Bullet Journal')
      .pipe(
        switchMap(file => this.sheetsService.getSpreadsheet(file.id)),
        tap(spreadsheet => this.sheets.set(spreadsheet.sheets
          .filter(reservedSheets)
          .map(sheet => sheet.properties.title))
        ),
        switchMap(spreadsheet => this.sheetsService.getSheet(spreadsheet, 'Config')),
      )
      .subscribe(sheet => this.habitMetadata.set(sheet.values.map(habit => ({
        name: habit[0],
        type: habit[1] as HabitType,
        fieldType: ['String', 'Boolean', 'Number'].includes(habit[2]) ? habit[2] as FieldType
          : habit[2].split(','),
      }))));
  }

  ngOnInit(): void {
    this.fetchConfig();
    this.fetchJournal(getCurrentMonthSheetName())
  }
}
