import { StoryVideo } from '../components/common/StoryVideoModal';

export const LEVEL_2_UNLOCK_MESSAGE = 'Congratulations! You have unlocked potential. Please wait.';

export const GAME_INTRO_VIDEO: StoryVideo = {
  title: 'I Can Do What Now?',
  eyebrow: 'Game Intro',
  src: '/video_assets/Game intro.webm',
  description:
    'Your mind has been erased. Before Level 1 begins, the machine shows the first recovered signal from the story you are about to rebuild.'
};

export const LEVEL_2_END_VIDEO: StoryVideo = {
  title: 'Potential Unlocked',
  eyebrow: 'Level 2 Complete',
  src: '/video_assets/Level 2end.mp4',
  description:
    'The assessment has restored a deeper part of your identity map. The next chamber opens only after this memory signal resolves.'
};

export const getIntroCompletionVideo = () => GAME_INTRO_VIDEO;

export const getLevel2CompletionVideo = () => LEVEL_2_END_VIDEO;
