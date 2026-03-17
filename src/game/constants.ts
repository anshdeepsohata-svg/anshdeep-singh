/**
 * Game Constants
 */

export const LANE_WIDTH = 3;
export const LANES = [-LANE_WIDTH, 0, LANE_WIDTH];
export const INITIAL_SPEED = 20;
export const SPEED_INCREMENT = 0.1;
export const MAX_SPEED = 60;
export const TILE_LENGTH = 20;
export const TILES_ON_SCREEN = 15;
export const JUMP_FORCE = 14;
export const GRAVITY = 40;

export enum GameState {
  START,
  PLAYING,
  GAME_OVER
}
