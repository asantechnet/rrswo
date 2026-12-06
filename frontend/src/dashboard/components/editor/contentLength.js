// Laravel trims these edge characters before validating request strings.
// eslint-disable-next-line no-control-regex, no-misleading-character-class
const edgeWhitespace = /^[\s\u0000\u00ad\u034f\u061c\u115f\u1160\u17b4\u17b5\u180e\u200b-\u200f\u2060-\u2065\u206a-\u206f\u2800\u3164\uffa0\u{1d159}\u{1d173}-\u{1d17a}\u{e0020}]+|[\s\u0000\u00ad\u034f\u061c\u115f\u1160\u17b4\u17b5\u180e\u200b-\u200f\u2060-\u2065\u206a-\u206f\u2800\u3164\uffa0\u{1d159}\u{1d173}-\u{1d17a}\u{e0020}]+$/gu;

export function contentLength(value) {
  return Array.from((value ?? "").replace(edgeWhitespace, "")).length;
}
