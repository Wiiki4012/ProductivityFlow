/**
 * Creates a confetti celebration effect in the given container
 * @param container - The DOM element to create confetti in
 */
export default function confetti(container: HTMLElement) {
  const colors = ['#2C4BFF', '#00CF92', '#FFAB00'];
  const shapes = ['circle', 'square', 'triangle'];
  
  // Create a temporary container for the confetti
  const confettiContainer = document.createElement('div');
  confettiContainer.style.position = 'absolute';
  confettiContainer.style.top = '0';
  confettiContainer.style.left = '0';
  confettiContainer.style.width = '100%';
  confettiContainer.style.height = '100%';
  confettiContainer.style.overflow = 'hidden';
  confettiContainer.style.pointerEvents = 'none';
  container.appendChild(confettiContainer);
  
  // Generate confetti pieces
  const particleCount = 100;
  
  for (let i = 0; i < particleCount; i++) {
    createConfettiPiece(confettiContainer, colors, shapes);
  }
  
  // Clean up after animation completes
  setTimeout(() => {
    if (container.contains(confettiContainer)) {
      container.removeChild(confettiContainer);
    }
  }, 3000);
}

function createConfettiPiece(
  container: HTMLElement, 
  colors: string[], 
  shapes: string[]
) {
  const piece = document.createElement('div');
  
  // Randomize properties
  const color = colors[Math.floor(Math.random() * colors.length)];
  const shape = shapes[Math.floor(Math.random() * shapes.length)];
  const size = Math.random() * 10 + 5; // 5px to 15px
  const left = Math.random() * 100; // 0% to 100%
  const startDelay = Math.random() * 500; // 0ms to 500ms delay
  
  // Set styles
  piece.className = 'confetti';
  piece.style.backgroundColor = color;
  piece.style.width = `${size}px`;
  piece.style.height = `${size}px`;
  piece.style.left = `${left}%`;
  piece.style.top = '-10px';
  piece.style.animationDelay = `${startDelay}ms`;
  
  // Set shape
  if (shape === 'circle') {
    piece.style.borderRadius = '50%';
  } else if (shape === 'triangle') {
    piece.style.width = '0';
    piece.style.height = '0';
    piece.style.backgroundColor = 'transparent';
    piece.style.borderLeft = `${size / 2}px solid transparent`;
    piece.style.borderRight = `${size / 2}px solid transparent`;
    piece.style.borderBottom = `${size}px solid ${color}`;
  }
  
  container.appendChild(piece);
  
  // Remove the piece from DOM after animation completes
  setTimeout(() => {
    if (container.contains(piece)) {
      container.removeChild(piece);
    }
  }, 3000);
}
