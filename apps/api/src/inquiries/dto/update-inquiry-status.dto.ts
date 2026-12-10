import { IsIn } from 'class-validator';

export class UpdateInquiryStatusDto {
  @IsIn(['new', 'read', 'archived'])
  status!: 'new' | 'read' | 'archived';
}
