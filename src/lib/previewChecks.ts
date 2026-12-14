import { loginSchema, registerSchema, passwordSchema, recordSchema } from '@/lib/validations';
import { ROLES, slug, PROPERTIES } from '@/constants/data';
import { seedRecords } from '@/constants/workspace';
export interface CheckResult {name:string;passed:boolean;}
export function runPreviewChecks():CheckResult[]{const valid={username:'preview_tester',name:'Preview Tester',email:'tester@example.com',mobile:'9876543210',password:'SamplePass1',confirm:'SamplePass1',role:'buyer',terms:true};return [
 {name:'Eight distinct role configurations',passed:ROLES.length===8&&new Set(ROLES.map(r=>r.id)).size===8},
 {name:'Every sidebar module has a distinct route',passed:ROLES.every(r=>new Set(r.nav.map(slug)).size===r.nav.length)},
 {name:'Valid registration input accepted',passed:registerSchema.safeParse(valid).success},
 {name:'Public admin registration rejected by schema',passed:!registerSchema.safeParse({...valid,role:'admin'}).success},
 {name:'Public legal registration rejected by schema',passed:!registerSchema.safeParse({...valid,role:'legal'}).success},
 {name:'Password mismatch rejected',passed:!registerSchema.safeParse({...valid,confirm:'DifferentPass1'}).success},
 {name:'Invalid login email rejected',passed:!loginSchema.safeParse({email:'invalid name!',password:'SamplePass1'}).success},
 {name:'Short password rejected',passed:!passwordSchema.safeParse({password:'123',confirm:'123'}).success},
 {name:'Missing terms acceptance rejected',passed:!registerSchema.safeParse({...valid,terms:false}).success},
 {name:'All role modules have valid sample records',passed:ROLES.every(r=>r.nav.every(n=>seedRecords(slug(n)).every(x=>recordSchema.safeParse(x).success)))},
 {name:'Property detail identifiers are unique',passed:new Set(PROPERTIES.map(p=>p.id)).size===PROPERTIES.length}
 ];}
