/* ishrahly — theme presets and design resolution.
   A theme is a starting Design Direction; meta overrides win when valid. */

window.Ishrahly = window.Ishrahly || {};

window.Ishrahly.THEME_PRESETS = {
  editorial: { palette: "paper-ink", typePair: "fraunces-inter", rhythm: "editorial", motif: "brush", motion: "calm", cover: "big-type" },
  studio:    { palette: "studio-lime", typePair: "space-inter", rhythm: "technical", motif: "grid", motion: "crisp", cover: "split" },
  paper:     { palette: "cobalt-paper", typePair: "fraunces-inter", rhythm: "technical", motif: "rules", motion: "crisp", cover: "number" },
  night:     { palette: "night-amber", typePair: "fraunces-inter", rhythm: "cinematic", motif: "orbit", motion: "calm", cover: "diagram" }
};

window.Ishrahly.ALLOWED = {
  palette: ["paper-ink", "studio-lime", "cobalt-paper", "night-amber", "moss-clay", "plum-sand", "ocean-mist", "mono-signal"],
  typePair: ["fraunces-inter", "instrument-inter", "space-inter", "dm-serif-dm-sans", "ibm-plex-arabic", "noto-kufi-inter"],
  rhythm: ["editorial", "technical", "cinematic", "classroom"],
  motif: ["rules", "orbit", "grid", "brush", "blocks", "none"],
  motion: ["calm", "crisp", "cinematic"],
  cover: ["big-type", "split", "diagram", "quote", "number"]
};

window.Ishrahly.resolveDesign = function (meta) {
  const presets = window.Ishrahly.THEME_PRESETS;
  const base = presets[meta.theme] || presets.editorial;
  const pick = (key) => {
    const value = meta[key];
    return value && window.Ishrahly.ALLOWED[key].includes(value) ? value : base[key];
  };
  return {
    palette: pick("palette"),
    typePair: pick("typePair"),
    rhythm: pick("rhythm"),
    motif: pick("motif"),
    motion: pick("motion"),
    cover: pick("cover")
  };
};
