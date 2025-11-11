/**
 * Utility functions for input sanitization and security
 */

/**
 * Sanitizes a string by removing potentially dangerous HTML/script tags
 * Angular's built-in sanitization handles most cases, but this provides an extra layer
 */
export function sanitizeInput(input: string | null | undefined): string {
  if (!input) return '';
  
  // Remove HTML tags
  const withoutTags = input.replace(/<[^>]*>/g, '');
  
  // Remove script-related content
  const withoutScripts = withoutTags.replace(/javascript:/gi, '');
  
  // Remove event handlers
  const withoutEvents = withoutScripts.replace(/on\w+\s*=/gi, '');
  
  // Trim whitespace
  return withoutEvents.trim();
}

/**
 * Validates email format
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validates task title/description length
 */
export function validateTaskText(text: string, maxLength: number = 500): boolean {
  return text.length > 0 && text.length <= maxLength;
}

/**
 * Escapes HTML special characters
 */
export function escapeHtml(text: string): string {
  const map: { [key: string]: string } = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

