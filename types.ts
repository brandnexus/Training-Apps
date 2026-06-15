export enum EmotionType {
  EXCITED = 'Excited',
  HAPPY = 'Happy',
  NEUTRAL = 'Neutral',
  FRUSTRATED = 'Frustrated',
  ANGRY = 'Angry',
  CONFUSED = 'Confused'
}

export interface Stage {
  id: string;
  name: string; // e.g., Awareness, Consideration
  description: string;
  touchpoints: string[];
  emotion: EmotionType;
  painPoints: string[];
  opportunities: string[]; // AI proposed improvements
}

export interface JourneyMapData {
  title: string;
  description: string;
  stages: Stage[];
}

export interface Template {
  id: string;
  name: string;
  description: string;
  icon: string;
  data: JourneyMapData;
}
