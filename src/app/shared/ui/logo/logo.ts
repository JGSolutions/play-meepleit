import { Component, input } from '@angular/core';

@Component({
  selector: 'app-logo',
  standalone: true,
  templateUrl: './logo.html',
  styleUrls: ['./logo.scss'],
})
export class Logo {
  public width = input<number>(110);
}
