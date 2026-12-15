export type TerraRole = 'owner' | 'developer' | 'buyer' | 'investor' | 'broker' | 'contractor' | 'legal' | 'admin';
export type PublicTerraRole = 'owner' | 'developer' | 'buyer' | 'investor' | 'broker' | 'contractor';
export interface AccountContext { user_id: string; role: TerraRole; username: string; full_name: string; mobile: string | null; city: string; is_demo: boolean; }
export interface TerraSession { id: string; role: TerraRole; name: string; username: string; email: string; mobile: string; city: string; expires: number; demo: boolean; }
export interface CaptchaProof { id: string; answer: string; }
export interface CaptchaChallenge { id: string; image: string; expiresAt: string; }
export interface LoginCredentials { identifier: string; password: string; remember?: boolean; captcha: CaptchaProof; expectedRole?: TerraRole; demoOnly?: boolean; }
export interface RegistrationDetails { name: string; email: string; username: string; mobile: string; role: PublicTerraRole; password?: string; confirm?: string; }
export interface RegistrationFormValues extends RegistrationDetails { password: string; confirm: string; terms: boolean; }
