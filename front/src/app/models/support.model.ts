export interface SupportTicket {
  id?: string;
  productUuid?: string;
  issueType: string;
  description: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'CLOSED';
  createdAt: Date;
}