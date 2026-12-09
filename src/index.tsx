import React from "react";
import { Composition, registerRoot } from "remotion";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { TehShort, TEH_FRAMES } from "./videos/teh/Teh";
import { JamShort, JAM_FRAMES } from "./videos/jam/Jam";
import { PayungShort, PAYUNG_FRAMES } from "./videos/payung/Payung";
import { KelapaShort, KELAPA_FRAMES } from "./videos/kelapa/Kelapa";
import { MenaraShort, MENARA_FRAMES } from "./videos/menara/Menara";
import { BatuShort, BATU_FRAMES } from "./videos/batu/Batu";
import { SelokanShort, SELOKAN_FRAMES } from "./videos/batu/Selokan";
import { SeltoonShort, SELTOON_FRAMES } from "./videos/seltoon/SelToon";
import { MenaraReal, MenaraRealKlip, MenaraGabung, MenaraGabungLembut, REAL_FRAMES, KLIP_FRAMES } from "./videos/menara/real";
import { Captions, Word } from "./captions/Captions";

const Demo: React.FC<{ words: Word[] }> = ({ words }) => (<><BridgeShort /><Captions words={words} /></>);

/** kata penting yang tetap disorot di caption */
const KEY = /^(kursi|dua|gelas|ayah|teh|pergi)/i;
const Teh: React.FC<{ words: Word[] }> = ({ words }) => (<><TehShort /><Captions words={words.map((w) => ({ ...w, key: KEY.test(w.w) }))} /></>);

const KEYJ = /^(jam|telat|sejam|melarang|dina|kakak|satu|ibu|bapak|rusak|panik)/i;
const Jam: React.FC<{ words: Word[] }> = ({ words }) => (<><JamShort /><Captions words={words.map((w) => ({ ...w, key: KEYJ.test(w.w) }))} /></>);

const KEYP = /^(payung|hijau|nenek|kakek|berdua|dibuka|terbuka|basah|klik|rusak)/i;
const Payung: React.FC<{ words: Word[] }> = ({ words }) => (<><PayungShort /><Captions words={words.map((w) => ({ ...w, key: KEYP.test(w.w) }))} /></>);

const KEYK = /^(pohon|kelapa|tabungan|koin|lubang|kakek|keajaiban|kosong|nisa|rafi|sepeda|penjaga)/i;
const Kelapa: React.FC<{ words: Word[] }> = ({ words }) => (<><KelapaShort /><Captions words={words.map((w) => ({ ...w, key: KEYK.test(w.w) }))} /></>);

const KEYM = /^(menara|lampu|kakek|kabut|laut|perahu|pulang|ayahku|komentar|namanya|dermaga|sendirian)/i;
const KEYB = /bagas|batu|nenek|sumi|ember|nama|huruf|kering|air|ayam|rindu|namaku/i;
const BatuCap: React.FC<{ words: Word[] }> = ({ words }) => (<><BatuShort /><Captions words={words.map((w) => ({ ...w, key: KEYB.test(w.w) }))} /></>);
const KEYS = /selokan|surat|perahu|laras|kertas|rindu|ibu|pulanglah|juara|alamat|ponsel|foto/i;
const SelokanCap: React.FC<{ words: Word[] }> = ({ words }) => (<><SelokanShort /><Captions words={words.map((w) => ({ ...w, key: KEYS.test(w.w) }))} /></>);
const SeltoonCap: React.FC<{ words: Word[] }> = ({ words }) => (<><SeltoonShort /><Captions words={words.map((w) => ({ ...w, key: KEYS.test(w.w) }))} /></>);
const Menara: React.FC<{ words: Word[] }> = ({ words }) => (<><MenaraShort /><Captions words={words.map((w) => ({ ...w, key: KEYM.test(w.w) }))} /></>);

const Root: React.FC = () => (
  <>
    <Composition id="SeltoonShort" component={SeltoonCap} defaultProps={{ words: [] as Word[] }} durationInFrames={SELTOON_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="SelokanShort" component={SelokanCap} defaultProps={{ words: [] as Word[] }} durationInFrames={SELOKAN_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BatuShort" component={BatuCap} defaultProps={{ words: [] as Word[] }} durationInFrames={BATU_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="MenaraGabungLembut" component={MenaraGabungLembut} durationInFrames={6} fps={30} width={1080} height={1920} />
    <Composition id="MenaraGabung" component={MenaraGabung} durationInFrames={6} fps={30} width={1080} height={1920} />
    <Composition id="MenaraRealKlip" component={MenaraRealKlip} durationInFrames={KLIP_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="MenaraReal" component={MenaraReal} durationInFrames={REAL_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="MenaraShort" component={Menara} defaultProps={{ words: [] as Word[] }} durationInFrames={MENARA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="KelapaShort" component={Kelapa} defaultProps={{ words: [] as Word[] }} durationInFrames={KELAPA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="PayungShort" component={Payung} defaultProps={{ words: [] as Word[] }} durationInFrames={PAYUNG_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="JamShort" component={Jam} defaultProps={{ words: [] as Word[] }} durationInFrames={JAM_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="TehShort" component={Teh} defaultProps={{ words: [] as Word[] }} durationInFrames={TEH_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BridgeShort" component={Demo} defaultProps={{ words: [] as Word[] }} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
registerRoot(Root);
