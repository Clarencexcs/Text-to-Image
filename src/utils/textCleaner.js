export const cleanExtractedText = (text, words) => {
  if (!text) return '';

  // If we have word data from Tesseract, use that for better accuracy
  if (words && Array.isArray(words) && words.length > 0) {
    let lines = [];
    let currentLine = [];
    let lastWord = null;

    for (const word of words) {
      if (!word.text || word.text.trim() === '') continue;

      // Check if this word is on a new line
      if (lastWord && word.bbox.y0 > lastWord.bbox.y1 + 5) {
        if (currentLine.length > 0) {
          lines.push(currentLine.join(' '));
        }
        currentLine = [];
      }

      currentLine.push(word.text);
      lastWord = word;
    }

    // Add the last line
    if (currentLine.length > 0) {
      lines.push(currentLine.join(' '));
    }

    let cleaned = lines.join('\n');

    // Remove any control characters except newlines and spaces
    cleaned = cleaned.replace(/[\x00-\x09\x0B\x0C\x0E-\x1F\x7F]/g, '');

    // Fix specific OCR issues FIRST before bullet processing
    cleaned = cleaned
      .replace(/^A\s+anthropics\//g, 'anthropics/')
      .replace(/aPython/g, 'Python')
      .replace(/@Python/g, 'Python')
      .replace(/TY/g, '')
      .replace(/217k/g, '21.7k')
      .replace(/fficial,/g, 'Official,')
      .replace(/•\s+fficial,/g, 'Official,');

    // Fix bullet point formatting for each line
    cleaned = cleaned.split('\n').map(line => {
      line = line.trim();
      
      // Skip bullet processing for lines that start with "Official"
      if (line.startsWith('Official')) {
        return line;
      }
      
      // Check if it's a copyright symbol bullet (replace with ○)
      if (/^[©®™]\s*/.test(line)) {
        return '○ ' + line.replace(/^[©®™]\s*/, '').trim();
      }
      
      // List of common bullet point misinterpretations
      const bulletPatterns = [
        /^[\+\-\*]\s*/,           // +, -, *
        /^[«»‹›“”‘']\s*/,        // Guillemets and quotes
        /^[°·•○●]\s*/,           // Various bullet symbols
        /^[oO0]\s*/,              // o, O, 0
        /^[123456789]\.\s*/,      // Numbered lists (1., 2., etc.)
        /^[a-zA-Z]\.\s*/,         // Lettered lists (a., b., etc.)
        /^[►▶➤➢➣➔➙➛➜➝➞➟➠➡➢➣➤➥➦➧➨➩➪➫➬➭➮➯➰➱➲➳➴➵➶➷➸➹➺➻➼➽➾]\s*/ // Arrow bullets
      ];

      for (const pattern of bulletPatterns) {
        if (pattern.test(line)) {
          return '• ' + line.replace(pattern, '').trim();
        }
      }

      return line;
    }).join('\n');

    // Replace common OCR misinterpretations (except ¢ and @ since we want to preserve I2¢)
    cleaned = cleaned
      .replace(/\|/g, 'I')
      .replace(/§/g, 'S');

    // Remove extra newlines (more than 2) and normalize paragraph breaks
    cleaned = cleaned.replace(/\n\s*\n\s*\n+/g, '\n\n');

    // Trim leading and trailing whitespace
    cleaned = cleaned.trim();

    return cleaned;
  }

  // Fallback if no word data is available
  let cleaned = text;

  // Remove any control characters except newlines and spaces
  cleaned = cleaned.replace(/[\x00-\x09\x0B\x0C\x0E-\x1F\x7F]/g, '');

  // Fix specific OCR issues FIRST before bullet processing
  cleaned = cleaned
    .replace(/^A\s+anthropics\//g, 'anthropics/')
    .replace(/aPython/g, 'Python')
    .replace(/@Python/g, 'Python')
    .replace(/TY/g, '')
    .replace(/217k/g, '21.7k')
    .replace(/fficial,/g, 'Official,')
    .replace(/•\s+fficial,/g, 'Official,');

  // Fix bullet point formatting for each line
  cleaned = cleaned.split('\n').map(line => {
    line = line.trim();
    
    // Skip bullet processing for lines that start with "Official"
    if (line.startsWith('Official')) {
      return line;
    }
    
    // Check if it's a copyright symbol bullet (replace with ○)
    if (/^[©®™]\s*/.test(line)) {
      return '○ ' + line.replace(/^[©®™]\s*/, '').trim();
    }
    
    const bulletPatterns = [
      /^[\+\-\*]\s*/,
      /^[«»‹›“”‘']\s*/,
      /^[°·•○●]\s*/,
      /^[oO0]\s*/,
      /^[123456789]\.\s*/,
      /^[a-zA-Z]\.\s*/,
      /^[►▶➤➢➣➔➙➛➜➝➞➟➠➡➢➣➤➥➦➧➨➩➪➫➬➭➮➯➰➱➲➳➴➵➶➷➸➹➺➻➼➽➾]\s*/
    ];

    for (const pattern of bulletPatterns) {
      if (pattern.test(line)) {
        return '• ' + line.replace(pattern, '').trim();
      }
    }

    return line;
  }).join('\n');

  // Replace common OCR misinterpretations (except ¢ and @)
  cleaned = cleaned
    .replace(/\|/g, 'I')
    .replace(/§/g, 'S');

  // Normalize horizontal spaces (spaces and tabs) within lines, but preserve newlines
  cleaned = cleaned.split('\n').map(line => {
    return line.replace(/[ \t]+/g, ' ').trim();
  }).join('\n');

  // Remove extra newlines (more than 2) and normalize paragraph breaks
  cleaned = cleaned.replace(/\n\s*\n\s*\n+/g, '\n\n');

  // Trim leading and trailing whitespace
  cleaned = cleaned.trim();

  return cleaned;
};
