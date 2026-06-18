export type SceneState = {
  hasStage: boolean;
  sceneT: number;
  activeIdx: number;
  contactIdx: number;
};

export const sceneState: SceneState = {
  hasStage: false,
  sceneT: 0,
  activeIdx: 0,
  contactIdx: -1,
};
