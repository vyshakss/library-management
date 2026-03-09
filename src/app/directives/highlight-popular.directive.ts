import { Directive, ElementRef, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';

@Directive({
  selector: '[appHighlightPopular]',
  standalone: true,
})
export class HighlightPopularDirective implements OnInit, OnChanges {
  @Input() appHighlightPopular = false;

  constructor(private el: ElementRef) {}

  ngOnInit(): void {
    this.applyStyles();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['appHighlightPopular']) {
      this.applyStyles();
    }
  }

  private applyStyles(): void {
    if (this.appHighlightPopular) {
      this.el.nativeElement.style.border = '2px solid #ffc107';
      this.el.nativeElement.style.boxShadow = '0 0 8px rgba(255, 193, 7, 0.4)';
      this.el.nativeElement.style.position = 'relative';
    } else {
      this.el.nativeElement.style.border = '';
      this.el.nativeElement.style.boxShadow = '';
    }
  }
}
