const ALLOWED_CHARACTERS = 'abcdefghijklmnopqrstuvwxyz0123456789_-';
const DEFAULT_LENGTH = 6;

export function generateRandomShorturl(length: number = DEFAULT_LENGTH): string {
  let result = '';
  for (let i = 0; i < length; i++) {
    result += ALLOWED_CHARACTERS.charAt(Math.floor(Math.random() * ALLOWED_CHARACTERS.length));
  }
  return result;
}

export function generateUniqueShorturl(existingShorturls: string[], length: number = DEFAULT_LENGTH): string {
  let shorturl: string;
  let attempts = 0;
  const maxAttempts = 1000;
  
  do {
    shorturl = generateRandomShorturl(length);
    attempts++;
    
    // If we can't find a unique one after many attempts, increase length
    if (attempts >= maxAttempts) {
      length++;
      attempts = 0;
    }
  } while (existingShorturls.includes(shorturl) || shorturl === 'admin');
  
  return shorturl;
}

export function isValidShorturlCharacters(shorturl: string): boolean {
  return /^[a-z0-9_-]+$/.test(shorturl);
}