import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.REACT_APP_JWT_SECRET || 'your-secret-key';

export interface TokenPayload {
  userId: string;
  email: string;
  role: 'patient' | 'doctor';
  iat?: number;
  exp?: number;
}

export const generateToken = (payload: Omit<TokenPayload, 'iat' | 'exp'>): string => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
};

export const verifyToken = (token: string): TokenPayload | null => {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch (error) {
    console.error('Token verification failed:', error);
    return null;
  }
};

export const decodeToken = (token: string): TokenPayload | null => {
  try {
    return jwt.decode(token) as TokenPayload;
  } catch (error) {
    console.error('Token decode failed:', error);
    return null;
  }
};

export const isTokenExpired = (token: string): boolean => {
  const decoded = decodeToken(token);
  if (!decoded || !decoded.exp) return true;
  
  return Date.now() >= decoded.exp * 1000;
};

export const getTokenFromStorage = (): string | null => {
  return localStorage.getItem('authToken');
};

export const setTokenInStorage = (token: string): void => {
  localStorage.setItem('authToken', token);
};

export const removeTokenFromStorage = (): void => {
  localStorage.removeItem('authToken');
};