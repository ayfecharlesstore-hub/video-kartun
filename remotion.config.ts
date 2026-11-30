import { existsSync, readdirSync } from "node:fs";
import { Config } from "@remotion/cli/config";

// Di ruang kerja Claude pakai Chromium bawaan; di tempat lain (GitHub Actions) Remotion mengunduh sendiri.
const base = "/opt/pw-browsers";
const dir = existsSync(base) ? readdirSync(base).find((d) => d.startsWith("chromium_headless_shell-")) : undefined;
const bin = dir && `${base}/${dir}/chrome-headless-shell-linux64/chrome-headless-shell`;
if (bin && existsSync(bin)) Config.setBrowserExecutable(bin);
Config.setChromiumOpenGlRenderer("swangle");
