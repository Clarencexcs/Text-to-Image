export const styles = [
  { value: '', label: 'No Style' },
  { value: 'cinematic', label: 'Cinematic' },
  { value: 'realistic', label: 'Realistic' },
  { value: 'anime', label: 'Anime' },
  { value: '3D render', label: '3D Render' },
  { value: 'oil painting', label: 'Oil Painting' },
  { value: 'watercolor', label: 'Watercolor' },
  { value: 'digital art', label: 'Digital Art' },
];

export const buildPrompt = (extractedText, style = '') => {
  if (!extractedText.trim()) {
    return '';
  }

  let prompt = extractedText.trim();
  
  if (style) {
    prompt += `, ${style} style`;
  }

  return prompt;
};
