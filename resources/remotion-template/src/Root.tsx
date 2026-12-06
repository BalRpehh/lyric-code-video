import React from 'react';
import {Composition} from 'remotion';
import {LyricCode} from './LyricCode';
import project from '../project.json'; // produced by scripts/build_project.py

export const RemotionRoot: React.FC = () => (
  <Composition
    id="LyricCode"
    component={LyricCode}
    width={project.width}
    height={project.height}
    fps={project.fps}
    durationInFrames={Math.round(project.duration * project.fps)}
    defaultProps={{project}}
  />
);
