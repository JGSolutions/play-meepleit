import { Component, input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-logo',
  standalone: true,
  templateUrl: './logo.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['./logo.scss'],
})
export class Logo {
  public width = input<number>(110);
}
