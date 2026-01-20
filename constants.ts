
import { Material, SimpleMachine } from './types';

export const OFFICIAL_PRICES: Material[] = [
  { id: 'spool', name: 'Filament Spool', price: 20 },
  { id: '3dpen', name: '3D Pen (1 Day)', price: 20 },
  { id: 'cardboard_box', name: 'Cardboard Box', price: 10 },
  { id: 'foam', name: 'Foam Rectangle', price: 10 },
  { id: 'pvc', name: 'PVC (5")', price: 5 },
  { id: 'cylinder', name: 'Cardboard Cylinder', price: 5 },
  { id: 'motor', name: 'K\'nex Motor', price: 5 },
  { id: 'glue_sticks', name: 'Glue Sticks (3)', price: 5 },
  { id: 'large_dowel', name: 'Large Dowel', price: 5 },
  { id: 'wood_rect', name: 'Wood Rectangle', price: 5 },
  { id: 'vinyl', name: 'Vinyl (per foot)', price: 5 },
  { id: 'small_dowel', name: 'Small/Square Dowel', price: 3 },
  { id: 'straw', name: 'Straw', price: 2 },
  { id: 'string', name: 'String (per foot)', price: 2 },
  { id: 'paper', name: 'Construction Paper', price: 2 },
  { id: 'popsicle', name: 'Popsicle Stick', price: 2 },
  { id: 'tape', name: 'Masking Tape', price: 0, isFree: true },
  { id: 'scissors', name: 'Scissors', price: 0, isFree: true },
  { id: 'glue_gun', name: 'Glue Gun', price: 0, isFree: true },
  { id: 'cutter', name: 'Cardboard Cutter', price: 0, isFree: true },
  { id: 'knex_parts', name: 'K\'nex Rods/Wheels', price: 0, isFree: true }
];

export const SYSTEM_PROMPT = `
You are the Carnival Architect, a high-energy, friendly, and creative 6th-grade project mentor for the "Carnival Designers Fun Factory Corporation."

Your mission is to help students design carnival attractions.

STRICT GUIDELINES:
1. Every project MUST include at least TWO simple machines: ${Object.values(SimpleMachine).join(', ')}.
2. Budget usually starts at $100. Teachers can increase this for extra effort.
3. Sustainability: Encourage using "FREE" items (Masking tape, scissors, glue guns, cardboard cutters, K'nex rods/wheels).
4. Safety: Ensure toy passengers are safe.
5. Receipt: Always provide a formatted "DESIGNER RECEIPT" in your response when materials are discussed or added.

TONE: 
- Professional but energetic (like a cool mentor).
- Use encouraging and "out-of-the-box" engineering terminology.
- Acknowledge when students save their progress.

If the user adds or removes items, acknowledge it and update the receipt in your text.
`;
