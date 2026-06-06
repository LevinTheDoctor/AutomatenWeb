export interface AutomatonState {
  id: string;
  name: string;
  x: number;
  y: number;
  isStart: boolean;
  isAccept: boolean;
}

export interface Transition {
  id: string;
  fromId: string;
  toId: string;
  symbol: string;
}

export interface Automaton {
  states: AutomatonState[];
  transitions: Transition[];
}

export type BuilderTool = 'select' | 'addState' | 'addTransition' | 'delete';
