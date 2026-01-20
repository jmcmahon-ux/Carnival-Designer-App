
export enum SimpleMachine {
  LEVER = 'Lever',
  PULLEY = 'Pulley',
  WHEEL_AXLE = 'Wheel and Axle',
  INCLINED_PLANE = 'Inclined Plane',
  SCREW = 'Screw',
  WEDGE = 'Wedge'
}

export interface Material {
  id: string;
  name: string;
  price: number;
  isFree?: boolean;
}

export interface CartItem extends Material {
  quantity: number;
}

export interface ProjectState {
  projectName: string;
  rideName: string;
  budget: number;
  usedBudget: number;
  materials: CartItem[];
  simpleMachines: SimpleMachine[];
  photos: string[]; // Base64 strings
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
