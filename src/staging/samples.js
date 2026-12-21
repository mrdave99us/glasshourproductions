// Exported constants
export const EMPTY_SAMPLES = {
  graphic: [],
  photo: [],
  song: [],
  web: []
};

// Helper to validate if an item is well-formed
function isValidItem(item) {
  // Must be an object with a non-empty string src property
  return typeof item === 'object' && 
         item !== null && 
         typeof item.src === 'string' && 
         item.src.length > 0;
}

// Main function to parse samples
export function parseSamples(input) {
  // Return EMPTY_SAMPLES if input is not a proper object
  if (typeof input !== 'object' || input === null) {
    return {
      graphic: [],
      photo: [],
      song: [],
      web: []
    };
  }
  
  const result = {
    graphic: [],
    photo: [],
    song: [],
    web: []
  };
  
  // Process each valid key
  for (const key of ['graphic', 'photo', 'song', 'web']) {
    if (Array.isArray(input[key])) {
      result[key] = input[key]
        .filter(isValidItem)
        .map(item => ({
          src: item.src,
          alt: item.alt || '',
          ...(item.caption && { caption: item.caption })
        }));
    }
  }
  
  return result;
}