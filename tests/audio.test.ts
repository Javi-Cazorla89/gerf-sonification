import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { originalPath, SOUND_LIBRARY, SOUND_STYLES, stylePath } from "../src/config/audio";

const PUBLIC = join(__dirname, "..", "public");
const onDisk = (path: string) => existsSync(join(PUBLIC, path));

describe("sound library", () => {
  it("lists every original recording exactly once", () => {
    const files = readdirSync(join(PUBLIC, "audio/original")).filter((f) => f.endsWith(".wav"));
    expect(SOUND_LIBRARY.map((s) => s.fileName).sort()).toEqual(files.sort());
  });

  it.each(SOUND_LIBRARY.map((s) => [s.fileName, s] as const))("%s has its MIDI, every style and a graph", (_, sound) => {
    expect(onDisk(sound.midiPath!)).toBe(true);
    for (const style of SOUND_STYLES) {
      expect(onDisk(stylePath(style.id, sound.fileName))).toBe(true);
      expect(onDisk(`signals/${style.folder}/${sound.id}.json`)).toBe(true);
    }
  });

  it("puts each sound on the track its name says", () => {
    for (const s of SOUND_LIBRARY) expect(s.fileName.startsWith(s.category)).toBe(true);
  });

  it("gives every sound on a track its own label", () => {
    const labels = SOUND_LIBRARY.map((s) => `${s.category}: ${s.displayName}`);
    expect(new Set(labels).size).toBe(labels.length);
  });

  it("writes short labels, with the drug state and the gut organoid number", () => {
    const label = (id: string) => SOUND_LIBRARY.find((s) => s.id === id)?.displayName;
    expect(label("brain_diffusion_3peaks_no-drug")).toBe("3 Peaks [NO-DRUG]");
    expect(label("gut_organoid2_1peak_post-drug")).toBe("1 Peak · #2 [POST-DRUG]");
    expect(label("skin_HSKC")).toBe("HSKC");
  });
});

describe("audio paths", () => {
  it("keeps the exact file name in the style and original folders", () => {
    expect(stylePath("funny", "a_b.wav")).toBe("/audio/funny/a_b.wav");
    expect(originalPath("a_b.wav")).toBe("/audio/original/a_b.wav");
  });
});
