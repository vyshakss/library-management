import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MemberService } from '../../services/member';
import { Member } from '../../models/member.model';
import { Observable } from 'rxjs';

export interface BorrowDialogData {
  bookId: string;
  bookTitle: string;
}

@Component({
  selector: 'app-borrow-book',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './borrow-book.html',
  styleUrl: './borrow-book.css',
  standalone: true,
})
export class BorrowBookComponent {
  borrowForm: FormGroup;
  members$: Observable<Member[]>;

  constructor(
    public dialogRef: MatDialogRef<BorrowBookComponent>,
    @Inject(MAT_DIALOG_DATA) public data: BorrowDialogData,
    private fb: FormBuilder,
    private memberService: MemberService
  ) {
    this.members$ = this.memberService.getMembers();
    this.borrowForm = this.fb.group({
      memberId: ['', Validators.required],
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onSubmit(): void {
    if (this.borrowForm.valid) {
      this.dialogRef.close(this.borrowForm.value.memberId);
    }
  }

  get memberIdControl() {
    return this.borrowForm.get('memberId');
  }
}
