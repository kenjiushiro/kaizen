import { Component, inject, OnInit, signal } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { reservedSheets } from '../../../shared/utils';
import { FormsModule } from '@angular/forms';
import { GapiService } from '../../../google/services/gapi.service';
import { RouterLink } from '@angular/router';
import { JournalService } from '../../services/journal.service';

interface MonthTab {
  name: string;
  month: number;
  year: number;
  sheetId: number;
}

@Component({
  selector: 'app-tabs',
  imports: [FormsModule, ButtonModule, RouterLink],
  templateUrl: './tabs.component.html',
  styleUrl: './tabs.component.scss'
})
export class TabsComponent implements OnInit {
  sheets = signal<MonthTab[]>([]);
  private readonly gapiService = inject(GapiService);
  private readonly journalService = inject(JournalService);

  async ngOnInit() {
    await this.gapiService.ready();

    const sheets = (await this.journalService.getSpreadsheet())?.sheets || [];
    console.log({ sheets })

    this.sheets.set(sheets
      .filter(reservedSheets)
      .map(sheet => ({
        name: sheet.properties.title,
        month: parseInt(sheet.developerMetadata?.find(x => x.metadataKey === 'month')?.metadataValue || ''),
        year: parseInt(sheet.developerMetadata?.find(x => x.metadataKey === 'year')?.metadataValue || ''),
        sheetId: sheet.properties.sheetId,
      })));
  }

}
