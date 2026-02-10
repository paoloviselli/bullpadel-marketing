export interface StyleReference {
  id: string;
  name: string;
  description: string;
  imagePath: string;
  promptModifier: string;
  tags: string[];
  gradient: string;
  isCustom?: boolean;
}
