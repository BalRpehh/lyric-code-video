import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {Audio, AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/google-fonts/JetBrainsMono';
// engine.js is plain JS (UMD); see resources/engine/engine.js in the skill
// eslint-disable-next-line @typescript-eslint/no-var-requires
const LCV = require('./engine.js');

const {fontFamily, waitUntilDone} = loadFont('normal', {weights: ['400', '700']});
void fontFamily;

export const LyricCode: React.FC<{project: any}> = ({project}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const host = useRef<HTMLDivElement>(null);
  const engine = useRef<any>(null);
  const latest = useRef(0);
  latest.current = frame / fps;
  const [handle] = useState(() => delayRender('lyric-code init'));

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        await waitUntilDone();
        await document.fonts.load("44px 'JetBrains Mono'");
        await document.fonts.load("italic 44px 'JetBrains Mono'");
      } catch (e) { /* fall back to system mono */ }
      if (!alive || !host.current) return;
      engine.current = LCV.create(project, host.current);
      engine.current.renderFrame(latest.current);
      continueRender(handle);
    })();
    return () => { alive = false; };
  }, []);

  useLayoutEffect(() => {
    if (engine.current) engine.current.renderFrame(frame / fps);
  }, [frame, fps]);

  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <div ref={host} style={{position: 'absolute', left: 0, top: 0, width: project.width, height: project.height}} />
      <Audio src={staticFile(project.audio.file)} startFrom={Math.round((project.audio.start || 0) * fps)} />
    </AbsoluteFill>
  );
};
