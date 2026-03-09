import { Directive, ElementRef, Input, OnInit, OnChanges } from '@angular/core';

@Directive({
  selector: '[appHighlightOverdue]',
  standalone: true,
})
export class HighlightOverdueDirective implements OnInit, OnChanges {
  @Input() appHighlightOverdue: string | Date | undefined;

  constructor(private el: ElementRef) {}

  ngOnInit(): void {
    this.checkOverdue();
  }

  ngOnChanges(): void {
    this.checkOverdue();
  }

  private checkOverdue(): void {
    if (!this.appHighlightOverdue) {
      this.el.nativeElement.style.border = '';
      this.el.nativeElement.style.backgroundColor = '';
      return;
    }

    const dueDate = new Date(this.appHighlightOverdue);
    const now = new Date();

    if (dueDate < now) {
      this.el.nativeElement.style.border = '2px solid #f44336';
      this.el.nativeElement.style.backgroundColor = '#ffebee';
    } else {
      this.el.nativeElement.style.border = '';
      this.el.nativeElement.style.backgroundColor = '';
    }
  }
}
