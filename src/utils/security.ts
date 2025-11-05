
// Security utilities for input sanitization and validation
export const sanitizeInput = (input: string): string => {
  // Basic HTML encoding to prevent XSS
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
};

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePassword = (password: string): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }
  
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  
  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

export const sanitizeSearchQuery = (query: string): string => {
  // Remove potentially dangerous characters from search queries
  return query
    .replace(/[<>\"'%;()&+]/g, '')
    .trim()
    .substring(0, 100); // Limit length
};

export const validateProductInput = (title: string, description: string): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  if (!title || title.trim().length < 3) {
    errors.push('Product title must be at least 3 characters long');
  }
  
  if (title.length > 100) {
    errors.push('Product title must be less than 100 characters');
  }
  
  if (!description || description.trim().length < 10) {
    errors.push('Product description must be at least 10 characters long');
  }
  
  if (description.length > 2000) {
    errors.push('Product description must be less than 2000 characters');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};
