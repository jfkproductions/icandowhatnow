import assert from 'node:assert/strict';
import {
  GAME_INTRO_VIDEO,
  LEVEL_2_END_VIDEO,
  LEVEL_2_UNLOCK_MESSAGE,
  getIntroCompletionVideo,
  getLevel2CompletionVideo
} from './storyVideoFlow';

assert.equal(GAME_INTRO_VIDEO.src, '/video_assets/Game intro.webm');
assert.equal(GAME_INTRO_VIDEO.title, 'I Can Do What Now?');
assert.equal(getIntroCompletionVideo(), GAME_INTRO_VIDEO);

assert.equal(LEVEL_2_END_VIDEO.src, '/video_assets/Level 2end.mp4');
assert.equal(LEVEL_2_UNLOCK_MESSAGE, 'Congratulations! You have unlocked potential. Please wait.');
assert.equal(getLevel2CompletionVideo(), LEVEL_2_END_VIDEO);
