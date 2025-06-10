export function generateQRCodeDataURL(text: string): string {
  // In a real implementation, you would use a proper QR code library
  // For now, we'll return a mock SVG QR code
  const size = 200;
  const modules = 21; // Standard QR code size
  const moduleSize = size / modules;
  
  // Create a simple pattern based on the text
  const pattern = text.split('').map(char => char.charCodeAt(0)).join('');
  
  let svg = `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">`;
  svg += `<rect width="${size}" height="${size}" fill="white"/>`;
  
  // Generate a simple pattern
  for (let i = 0; i < modules; i++) {
    for (let j = 0; j < modules; j++) {
      const shouldFill = (i + j + parseInt(pattern[i % pattern.length])) % 3 === 0;
      if (shouldFill) {
        const x = i * moduleSize;
        const y = j * moduleSize;
        svg += `<rect x="${x}" y="${y}" width="${moduleSize}" height="${moduleSize}" fill="black"/>`;
      }
    }
  }
  
  // Add corner markers
  const cornerSize = moduleSize * 7;
  const corners = [
    { x: 0, y: 0 },
    { x: size - cornerSize, y: 0 },
    { x: 0, y: size - cornerSize },
  ];
  
  corners.forEach(corner => {
    svg += `<rect x="${corner.x}" y="${corner.y}" width="${cornerSize}" height="${cornerSize}" fill="black"/>`;
    svg += `<rect x="${corner.x + moduleSize}" y="${corner.y + moduleSize}" width="${cornerSize - 2 * moduleSize}" height="${cornerSize - 2 * moduleSize}" fill="white"/>`;
    svg += `<rect x="${corner.x + 2 * moduleSize}" y="${corner.y + 2 * moduleSize}" width="${cornerSize - 4 * moduleSize}" height="${cornerSize - 4 * moduleSize}" fill="black"/>`;
  });
  
  svg += '</svg>';
  
  return `data:image/svg+xml;base64,${btoa(svg)}`;
}

export function generateAlphanumericCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}
