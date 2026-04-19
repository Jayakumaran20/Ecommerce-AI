export interface LoginDto { email: string; password: string; }
export interface RegisterDto { firstName: string; lastName: string; email: string; password: string; phoneNumber?: string; }
export interface UserProfile { id: number; firstName: string; lastName: string; email: string; role: string; phoneNumber?: string; address?: string; city?: string; country?: string; }
export interface TokenResponse { accessToken: string; refreshToken: string; expiresAt: string; user?: UserProfile; }
export interface ChangePasswordDto { currentPassword: string; newPassword: string; }
