import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { take } from 'rxjs';
import { MemberService } from '../../services/member';
import { NotificationService } from '../../services/notification';
import { Member } from '../../models/member.model';

@Component({
  selector: 'app-add-member',
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
  ],
  templateUrl: './add-member.html',
  styleUrl: './add-member.css',
  standalone: true,
})
export class AddMemberComponent implements OnInit {
  isEditMode = false;
  editMemberId = '';

  member: Partial<Member> = {
    name: '',
    email: '',
    phone: '',
  };

  private existingMember: Member | null = null;

  constructor(
    private memberService: MemberService,
    private notificationService: NotificationService,
    private router: Router,
    private route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.editMemberId = id;
      this.memberService.getMemberById(id).pipe(take(1)).subscribe((member) => {
        if (member) {
          this.existingMember = member;
          this.member = {
            name: member.name,
            email: member.email,
            phone: member.phone || '',
          };
        } else {
          this.notificationService.showError('Member not found.');
          this.router.navigate(['/members']);
        }
      });
    }
  }

  onSubmit(): void {
    if (this.isEditMode && this.existingMember) {
      const updatedMember: Member = {
        ...this.existingMember,
        name: this.member.name || '',
        email: this.member.email || '',
        phone: this.member.phone,
      };

      this.memberService.updateMember(updatedMember).subscribe(() => {
        this.notificationService.showSuccess(`Member "${updatedMember.name}" has been updated!`);
        this.router.navigate(['/members', this.editMemberId]);
      });
    } else {
      const newMember: Member = {
        id: Date.now().toString(),
        name: this.member.name || '',
        email: this.member.email || '',
        phone: this.member.phone,
        membershipDate: new Date().toISOString(),
        borrowedBooks: [],
      };

      this.memberService.addMember(newMember).subscribe(() => {
        this.notificationService.showSuccess(`Member "${newMember.name}" has been registered!`);
        this.router.navigate(['/members']);
      });
    }
  }
}
