import React from "react";
import { Composition, registerRoot } from "remotion";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { TehShort, TEH_FRAMES } from "./videos/teh/Teh";
import { JamShort, JAM_FRAMES } from "./videos/jam/Jam";
import { Captions, Word } from "./captions/Captions";

const Demo: React.FC<{ words: Word[] }> = ({ words }) => (<><BridgeShort /><Captions words={words} /></>);

/** kata penting yang tetap disorot di caption */
const KEY = /^(kursi|dua|gelas|ayah|teh|pergi)/i;
const Teh: React.FC<{ words: Word[] }> = ({ words }) => (<><TehShort /><Captions words={words.map((w) => ({ ...w, key: KEY.test(w.w) }))} /></>);

const KEYJ = /^(jam|telat|sejam|melarang|dina|kakak|satu|ibu|bapak|rusak|panik)/i;
const Jam: React.FC<{ words: Word[] }> = ({ words }) => (<><JamShort /><Captions words={words.map((w) => ({ ...w, key: KEYJ.test(w.w) }))} /></>);

const Root: React.FC = () => (
  <>
    <Composition id="JamShort" component={Jam} defaultProps={{ words: [] as Word[] }} durationInFrames={JAM_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="TehShort" component={Teh} defaultProps={{ words: [] as Word[] }} durationInFrames={TEH_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BridgeShort" component={Demo} defaultProps={{ words: [] as Word[] }} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
registerRoot(Root);
