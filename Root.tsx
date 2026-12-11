import React from 'react';
import {Composition} from 'remotion';
import {StoryLoopVideo} from './Composition';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="PescadorDeIlusoesTutorial"
      component={StoryLoopVideo}
      durationInFrames={2250}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};