import { z } from 'zod';
export const loginSchema=z.object({email:z.string().trim().min(3,'Enter your email or username').max(254).refine(v=>z.string().email().safeParse(v).success||/^[a-zA-Z0-9_]{3,32}$/.test(v),'Enter a valid email or username'),password:z.string().min(6,'Enter your password (at least 6 characters)').max(128),remember:z.boolean().optional()});
export const registrationPasswordSchema = z.string()
 .regex(/^[A-Za-z0-9]*$/, 'Password can only contain letters and numbers (no special characters)')
 .length(8, 'Password must be exactly 8 characters')
 .regex(/[A-Za-z]/, 'Password must include at least one letter')
 .regex(/[0-9]/, 'Password must include at least one number');
export const registerSchema = z.object({
 name: z.string().trim().min(2, 'Enter your full name (at least 2 letters)').max(100, 'Full name must be 100 characters or fewer').regex(/^[A-Za-z]+(?: +[A-Za-z]+)*$/, 'Full name can only contain letters (A–Z, a–z) and spaces between names'),
 username: z.string().regex(/^[A-Za-z]{3,32}$/, 'Username must be 3–32 alphabetic characters (A–Z, a–z) with no numbers, spaces, or special characters').toLowerCase(),
 email: z.string().trim().toLowerCase().max(254, 'Email address is too long').email('Enter a valid email address'),
 mobile: z.string().regex(/^[0-9]{10}$/, 'Mobile number must contain exactly 10 digits (0–9 only)'),
 password: registrationPasswordSchema,
 confirm: registrationPasswordSchema,
 role: z.enum(['owner', 'developer', 'buyer', 'investor', 'broker', 'contractor']),
 terms: z.boolean().refine(v => v, 'Accept the terms to continue'),
}).refine(v => v.password === v.confirm, { message: 'Passwords do not match', path: ['confirm'] });
export const emailSchema=z.object({email:z.string().email('Enter a valid email address')});
export const passwordSchema=z.object({password:z.string().min(8,'Use at least 8 characters').max(128).regex(/[A-Z]/,'Include an uppercase letter').regex(/[0-9]/,'Include a number'),confirm:z.string()}).refine(v=>v.password===v.confirm,{message:'Passwords do not match',path:['confirm']});
export const contactSchema=z.object({name:z.string().min(2,'Enter your name'),email:z.string().email('Enter a valid email'),message:z.string().min(10,'Please enter at least 10 characters').max(5000,'Keep messages under 5,000 characters')});
export const recordSchema=z.object({title:z.string().min(3,'Use at least three characters'),detail:z.string().min(3,'Add a description'),status:z.enum(['Pending','In progress','Completed','Approved','Rejected'])});
