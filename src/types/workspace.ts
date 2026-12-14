export interface SampleRecord { id:string; title:string; detail:string; status:'Pending'|'In progress'|'Completed'|'Approved'|'Rejected'; updated:string; }
export interface AuditEntry { id:string; role:string; action:string; module:string; timestamp:string; }
