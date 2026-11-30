import React from "react";
import { Composition, registerRoot } from "remotion";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { Captions, Word } from "./captions/Captions";

const Demo: React.FC<{ words: Word[] }> = ({ words }) => (<><BridgeShort /><Captions words={words} /></>);

const Root: React.FC = () => <Composition id="BridgeShort" component={Demo} defaultProps={{ words: [] as Word[] }} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(Root);
