"use strict";
(() => {
  // ../../packages/shared/src/constants.ts
  var DEFAULT_PORT = 9797;
  var PORT_RANGE = Object.freeze(
    Array.from({ length: 10 }, (_, i) => DEFAULT_PORT + i)
  );
  var PAIRING_CODE_TTL_MS = 5 * 60 * 1e3;
  var LOCAL_HOSTS = Object.freeze([
    "127.0.0.1",
    "localhost"
  ]);
  var YOUTUBE_ORIGINS = Object.freeze([
    "https://www.youtube.com",
    "https://m.youtube.com"
  ]);

  // ../../packages/shared/src/errors.ts
  var ERRORS = {
    E_UNKNOWN: {
      he: "\u05D0\u05D9\u05E8\u05E2\u05D4 \u05E9\u05D2\u05D9\u05D0\u05D4 \u05DC\u05D0 \u05E6\u05E4\u05D5\u05D9\u05D4.",
      en: "An unexpected error occurred.",
      hintHe: "\u05E0\u05E1\u05D4 \u05E9\u05D5\u05D1, \u05D5\u05D0\u05DD \u05D4\u05D1\u05E2\u05D9\u05D4 \u05D7\u05D5\u05D6\u05E8\u05EA \u05E4\u05EA\u05D7 \u05D0\u05EA \u05DE\u05E1\u05DA \u05D0\u05D1\u05D7\u05D5\u05DF \u05D4\u05E8\u05E9\u05EA."
    },
    E_BAD_REQUEST: {
      he: "\u05D4\u05D1\u05E7\u05E9\u05D4 \u05D0\u05D9\u05E0\u05D4 \u05EA\u05E7\u05D9\u05E0\u05D4.",
      en: "The request was invalid."
    },
    E_UNPAIRED: {
      he: "\u05D4\u05EA\u05D5\u05E1\u05E3 \u05E2\u05D3\u05D9\u05D9\u05DF \u05DC\u05D0 \u05D7\u05D5\u05D1\u05E8 \u05DC\u05EA\u05D5\u05DB\u05E0\u05D4.",
      en: "The extension is not paired with the app yet.",
      hintHe: "\u05E4\u05EA\u05D7 \u05D0\u05EA \u05D4\u05D2\u05D3\u05E8\u05D5\u05EA \u05D4\u05EA\u05D5\u05E1\u05E3 \u05D5\u05D4\u05D6\u05DF \u05D0\u05EA \u05E7\u05D5\u05D3 \u05D4\u05D7\u05D9\u05D1\u05D5\u05E8 \u05D4\u05DE\u05D5\u05E6\u05D2 \u05D1\u05EA\u05D5\u05DB\u05E0\u05D4."
    },
    E_INVALID_TOKEN: {
      he: "\u05D0\u05E1\u05D9\u05DE\u05D5\u05DF \u05D4\u05D7\u05D9\u05D1\u05D5\u05E8 \u05D0\u05D9\u05E0\u05D5 \u05EA\u05E7\u05E3.",
      en: "The pairing token is invalid.",
      hintHe: "\u05D1\u05E6\u05E2 \u05D7\u05D9\u05D1\u05D5\u05E8 \u05DE\u05D7\u05D3\u05E9 \u05DE\u05D4\u05D2\u05D3\u05E8\u05D5\u05EA \u05D4\u05EA\u05D5\u05E1\u05E3."
    },
    E_FORBIDDEN_ORIGIN: {
      he: "\u05D4\u05D1\u05E7\u05E9\u05D4 \u05D4\u05D2\u05D9\u05E2\u05D4 \u05DE\u05DE\u05E7\u05D5\u05E8 \u05E9\u05D0\u05D9\u05E0\u05D5 \u05DE\u05D5\u05E8\u05E9\u05D4.",
      en: "The request came from a forbidden origin."
    },
    E_INVALID_PAIRING_CODE: {
      he: "\u05E7\u05D5\u05D3 \u05D4\u05D7\u05D9\u05D1\u05D5\u05E8 \u05E9\u05D2\u05D5\u05D9.",
      en: "The pairing code is incorrect.",
      hintHe: "\u05D5\u05D3\u05D0 \u05E9\u05D4\u05E7\u05D5\u05D3 \u05EA\u05D5\u05D0\u05DD \u05DC\u05E7\u05D5\u05D3 \u05D4\u05DE\u05D5\u05E6\u05D2 \u05D1\u05EA\u05D5\u05DB\u05E0\u05D4."
    },
    E_PAIRING_EXPIRED: {
      he: "\u05E7\u05D5\u05D3 \u05D4\u05D7\u05D9\u05D1\u05D5\u05E8 \u05E4\u05D2 \u05EA\u05D5\u05E7\u05E3.",
      en: "The pairing code has expired.",
      hintHe: "\u05D4\u05E4\u05E7 \u05E7\u05D5\u05D3 \u05D7\u05D3\u05E9 \u05D1\u05EA\u05D5\u05DB\u05E0\u05D4 \u05D5\u05E0\u05E1\u05D4 \u05E9\u05D5\u05D1."
    },
    E_PROTOCOL_INCOMPATIBLE: {
      he: "\u05D2\u05E8\u05E1\u05EA \u05D4\u05EA\u05D5\u05E1\u05E3 \u05D0\u05D9\u05E0\u05D4 \u05EA\u05D5\u05D0\u05DE\u05EA \u05DC\u05D2\u05E8\u05E1\u05EA \u05D4\u05EA\u05D5\u05DB\u05E0\u05D4.",
      en: "The extension version is not compatible with the app.",
      hintHe: "\u05E2\u05D3\u05DB\u05DF \u05D0\u05EA \u05D4\u05EA\u05D5\u05E1\u05E3 \u05D0\u05D5 \u05D0\u05EA \u05D4\u05EA\u05D5\u05DB\u05E0\u05D4 \u05DC\u05D2\u05E8\u05E1\u05D4 \u05EA\u05D5\u05D0\u05DE\u05EA."
    },
    E_INVALID_URL: {
      he: "\u05D4\u05DB\u05EA\u05D5\u05D1\u05EA \u05D0\u05D9\u05E0\u05D4 \u05EA\u05E7\u05D9\u05E0\u05D4.",
      en: "The URL is invalid."
    },
    E_UNSUPPORTED_SOURCE: {
      he: "\u05D4\u05DE\u05E7\u05D5\u05E8 \u05D0\u05D9\u05E0\u05D5 \u05E0\u05EA\u05DE\u05DA.",
      en: "This source is not supported."
    },
    E_NOT_DIRECT_MEDIA: {
      he: "\u05D4\u05DB\u05EA\u05D5\u05D1\u05EA \u05D0\u05D9\u05E0\u05D4 \u05E7\u05D5\u05D1\u05E5 \u05DE\u05D3\u05D9\u05D4 \u05D9\u05E9\u05D9\u05E8.",
      en: "The URL is not a direct media file.",
      hintHe: "SaveBridge \u05DE\u05D5\u05E8\u05D9\u05D3 \u05E7\u05D9\u05E9\u05D5\u05E8\u05D9 \u05DE\u05D3\u05D9\u05D4 \u05D9\u05E9\u05D9\u05E8\u05D9\u05DD \u05D1\u05DC\u05D1\u05D3 \u05D5\u05D0\u05D9\u05E0\u05D5 \u05DE\u05D7\u05DC\u05E5 \u05D6\u05E8\u05DE\u05D9\u05DD \u05DE\u05D5\u05D2\u05E0\u05D9\u05DD. \u05E8\u05D0\u05D4 \u05D0\u05EA \u05D4\u05EA\u05D9\u05E2\u05D5\u05D3 \u05DC\u05E4\u05E8\u05D8\u05D9\u05DD."
    },
    E_AUTHORIZATION_REQUIRED: {
      he: "\u05E0\u05D3\u05E8\u05E9 \u05D0\u05D9\u05E9\u05D5\u05E8 \u05E9\u05D9\u05DE\u05D5\u05E9 \u05DE\u05D5\u05E8\u05E9\u05D4 \u05DC\u05E4\u05E0\u05D9 \u05D4\u05D4\u05D5\u05E8\u05D3\u05D4.",
      en: "Authorized-use confirmation is required before downloading."
    },
    E_JOB_NOT_FOUND: {
      he: "\u05D4\u05D4\u05D5\u05E8\u05D3\u05D4 \u05D4\u05DE\u05D1\u05D5\u05E7\u05E9\u05EA \u05DC\u05D0 \u05E0\u05DE\u05E6\u05D0\u05D4.",
      en: "The requested download was not found."
    },
    E_CONCURRENCY_LIMIT: {
      he: "\u05D4\u05D2\u05E2\u05EA \u05DC\u05DE\u05E1\u05E4\u05E8 \u05D4\u05DE\u05E8\u05D1\u05D9 \u05E9\u05DC \u05D4\u05D5\u05E8\u05D3\u05D5\u05EA \u05D1\u05DE\u05E7\u05D1\u05D9\u05DC.",
      en: "The maximum number of concurrent downloads was reached.",
      hintHe: "\u05D4\u05D4\u05D5\u05E8\u05D3\u05D4 \u05EA\u05DE\u05EA\u05D9\u05DF \u05D1\u05EA\u05D5\u05E8 \u05E2\u05D3 \u05E9\u05EA\u05EA\u05E4\u05E0\u05D4 \u05D4\u05D5\u05E8\u05D3\u05D4 \u05E4\u05E2\u05D9\u05DC\u05D4."
    },
    E_DOWNLOAD_FAILED: {
      he: "\u05D4\u05D4\u05D5\u05E8\u05D3\u05D4 \u05E0\u05DB\u05E9\u05DC\u05D4.",
      en: "The download failed.",
      hintHe: "\u05D1\u05D3\u05D5\u05E7 \u05D0\u05EA \u05D4\u05D7\u05D9\u05D1\u05D5\u05E8 \u05DC\u05E8\u05E9\u05EA \u05D5\u05E0\u05E1\u05D4 \u05E9\u05D5\u05D1."
    },
    E_NETWORK: {
      he: "\u05D1\u05E2\u05D9\u05D9\u05EA \u05E8\u05E9\u05EA \u05DE\u05E0\u05E2\u05D4 \u05D0\u05EA \u05D4\u05D4\u05D5\u05E8\u05D3\u05D4.",
      en: "A network problem prevented the download.",
      hintHe: "\u05D1\u05D3\u05D5\u05E7 \u05D0\u05EA \u05D7\u05D9\u05D1\u05D5\u05E8 \u05D4\u05D0\u05D9\u05E0\u05D8\u05E8\u05E0\u05D8 \u05D5\u05E4\u05EA\u05D7 \u05D0\u05EA \u05DE\u05E1\u05DA \u05D0\u05D1\u05D7\u05D5\u05DF \u05D4\u05E8\u05E9\u05EA."
    },
    E_DNS: {
      he: "\u05DC\u05D0 \u05E0\u05D9\u05EA\u05DF \u05DC\u05E4\u05E2\u05E0\u05D7 \u05D0\u05EA \u05DB\u05EA\u05D5\u05D1\u05EA \u05D4\u05E9\u05E8\u05EA (DNS).",
      en: "Could not resolve the server address (DNS).",
      hintHe: "\u05D9\u05D9\u05EA\u05DB\u05DF \u05E9\u05D4\u05E8\u05E9\u05EA \u05D7\u05D5\u05E1\u05DE\u05EA DNS. \u05E8\u05D0\u05D4 \u05D0\u05EA \u05DE\u05D3\u05E8\u05D9\u05DA \u05E4\u05EA\u05E8\u05D5\u05DF \u05EA\u05E7\u05DC\u05D5\u05EA \u05E1\u05D9\u05E0\u05D5\u05DF."
    },
    E_TLS: {
      he: "\u05D0\u05D9\u05E8\u05E2\u05D4 \u05D1\u05E2\u05D9\u05D9\u05EA \u05D0\u05D1\u05D8\u05D7\u05D4 \u05D1\u05D7\u05D9\u05D1\u05D5\u05E8 \u05D4\u05DE\u05D5\u05E6\u05E4\u05DF (TLS).",
      en: "A secure-connection (TLS) problem occurred.",
      hintHe: "\u05D9\u05D9\u05EA\u05DB\u05DF \u05E9\u05DE\u05D5\u05EA\u05E7\u05DF \u05D0\u05D9\u05E9\u05D5\u05E8 \u05D9\u05D9\u05E8\u05D5\u05D8 \u05D1\u05E8\u05E9\u05EA. \u05E8\u05D0\u05D4 \u05D0\u05EA \u05DE\u05D3\u05E8\u05D9\u05DA \u05E4\u05EA\u05E8\u05D5\u05DF \u05EA\u05E7\u05DC\u05D5\u05EA \u05E1\u05D9\u05E0\u05D5\u05DF."
    },
    E_PROXY: {
      he: "\u05D1\u05E2\u05D9\u05D9\u05EA \u05E4\u05E8\u05D5\u05E7\u05E1\u05D9 \u05DE\u05E0\u05E2\u05D4 \u05D0\u05EA \u05D4\u05D7\u05D9\u05D1\u05D5\u05E8.",
      en: "A proxy problem prevented the connection.",
      hintHe: "\u05D1\u05D3\u05D5\u05E7 \u05D0\u05EA \u05D4\u05D2\u05D3\u05E8\u05D5\u05EA \u05D4\u05E4\u05E8\u05D5\u05E7\u05E1\u05D9 \u05E9\u05DC \u05D4\u05DE\u05E2\u05E8\u05DB\u05EA \u05D0\u05D5 \u05E9\u05DC \u05D4\u05D0\u05E4\u05DC\u05D9\u05E7\u05E6\u05D9\u05D4."
    },
    E_DISK: {
      he: "\u05DC\u05D0 \u05E0\u05D9\u05EA\u05DF \u05DC\u05E9\u05DE\u05D5\u05E8 \u05D0\u05EA \u05D4\u05E7\u05D5\u05D1\u05E5 \u05DC\u05D3\u05D9\u05E1\u05E7.",
      en: "The file could not be saved to disk.",
      hintHe: "\u05D1\u05D3\u05D5\u05E7 \u05E9\u05D9\u05E9 \u05DE\u05E7\u05D5\u05DD \u05E4\u05E0\u05D5\u05D9 \u05D5\u05E9\u05D9\u05E9 \u05D4\u05E8\u05E9\u05D0\u05D5\u05EA \u05DB\u05EA\u05D9\u05D1\u05D4 \u05DC\u05EA\u05D9\u05E7\u05D9\u05D9\u05EA \u05D4\u05D4\u05D5\u05E8\u05D3\u05D5\u05EA."
    },
    E_CANCELLED: {
      he: "\u05D4\u05D4\u05D5\u05E8\u05D3\u05D4 \u05D1\u05D5\u05D8\u05DC\u05D4.",
      en: "The download was cancelled."
    },
    E_FFMPEG_MISSING: {
      he: "\u05E8\u05DB\u05D9\u05D1 \u05E2\u05D9\u05D1\u05D5\u05D3 \u05D4\u05DE\u05D3\u05D9\u05D4 (FFmpeg) \u05D7\u05E1\u05E8.",
      en: "The media-processing component (FFmpeg) is missing.",
      hintHe: "\u05D4\u05EA\u05E7\u05DF \u05D0\u05EA FFmpeg \u05D0\u05D5 \u05D4\u05E9\u05EA\u05DE\u05E9 \u05D1\u05D4\u05EA\u05E7\u05E0\u05D4 \u05D9\u05D3\u05E0\u05D9\u05EA \u05DB\u05E4\u05D9 \u05E9\u05DE\u05EA\u05D5\u05D0\u05E8 \u05D1\u05D0\u05D1\u05D7\u05D5\u05DF."
    },
    E_ENGINE_MISSING: {
      he: "\u05E8\u05DB\u05D9\u05D1 \u05D4\u05D4\u05D5\u05E8\u05D3\u05D4 (yt-dlp) \u05D0\u05D9\u05E0\u05D5 \u05DE\u05D5\u05EA\u05E7\u05DF.",
      en: "The download engine (yt-dlp) is not installed.",
      hintHe: '\u05D4\u05E8\u05E5 "npm run setup:bin" \u05D0\u05D5 \u05D4\u05D5\u05E1\u05E3 \u05D0\u05EA yt-dlp \u05DC-PATH. \u05E8\u05D0\u05D4 \u05D0\u05EA \u05DE\u05E1\u05DA \u05D0\u05D1\u05D7\u05D5\u05DF \u05D4\u05E8\u05E9\u05EA.'
    },
    E_SERVER_NOT_RUNNING: {
      he: "\u05D4\u05EA\u05D5\u05E1\u05E3 \u05DE\u05EA\u05E2\u05D5\u05E8\u05E8 \u05DC\u05E8\u05D2\u05E2 - \u05E0\u05E1\u05D4 \u05E9\u05D5\u05D1.",
      en: "The extension is waking up - please try again.",
      hintHe: "\u05D0\u05DD \u05D6\u05D4 \u05E0\u05DE\u05E9\u05DA, \u05E8\u05E2\u05E0\u05DF \u05D0\u05EA \u05D4\u05D3\u05E3 \u05D5\u05E0\u05E1\u05D4 \u05E9\u05D5\u05D1."
    },
    E_SERVER_UNREACHABLE: {
      he: "\u05DC\u05D0 \u05E0\u05D9\u05EA\u05DF \u05DC\u05D4\u05D2\u05D9\u05E2 \u05DC\u05E9\u05E8\u05EA \u05D4\u05D4\u05D5\u05E8\u05D3\u05D5\u05EA \u05DB\u05E8\u05D2\u05E2.",
      en: "Could not reach the download server right now.",
      hintHe: "\u05D9\u05D9\u05EA\u05DB\u05DF \u05E9\u05D4\u05E9\u05E8\u05EA \u05E2\u05DE\u05D5\u05E1 \u05DC\u05E8\u05D2\u05E2 \u05D0\u05D5 \u05E9\u05D9\u05E9 \u05EA\u05E7\u05DC\u05EA \u05E8\u05E9\u05EA \u05D6\u05DE\u05E0\u05D9\u05EA - \u05E0\u05E1\u05D4 \u05E9\u05D5\u05D1 \u05D1\u05E2\u05D5\u05D3 \u05DB\u05DE\u05D4 \u05E9\u05E0\u05D9\u05D5\u05EA. \u05D0\u05DD \u05D6\u05D4 \u05E0\u05DE\u05E9\u05DA, \u05D5\u05D3\u05D0 \u05E9\u05D4\u05DB\u05EA\u05D5\u05D1\u05EA extsync.com \u05DE\u05D0\u05D5\u05E9\u05E8\u05EA \u05D1\u05D4\u05D2\u05D3\u05E8\u05D5\u05EA \u05D4\u05E1\u05D9\u05E0\u05D5\u05DF (\u05D0\u05DD \u05D9\u05E9 \u05DC\u05DA \u05E1\u05D9\u05E0\u05D5\u05DF \u05DB\u05DE\u05D5 \u05E0\u05D8\u05E4\u05E8\u05D9)."
    },
    E_UPDATE_FAILED: {
      he: "\u05D1\u05D3\u05D9\u05E7\u05EA \u05D4\u05E2\u05D3\u05DB\u05D5\u05E0\u05D9\u05DD \u05E0\u05DB\u05E9\u05DC\u05D4.",
      en: "Checking for updates failed.",
      hintHe: "\u05D1\u05D3\u05D5\u05E7 \u05D0\u05EA \u05D4\u05D7\u05D9\u05D1\u05D5\u05E8 \u05DC\u05E9\u05E8\u05EA \u05D4\u05E2\u05D3\u05DB\u05D5\u05E0\u05D9\u05DD \u05D1\u05DE\u05E1\u05DA \u05D0\u05D1\u05D7\u05D5\u05DF \u05D4\u05E8\u05E9\u05EA."
    }
  };
  function makeError(code, detail) {
    const def = ERRORS[code] ?? ERRORS.E_UNKNOWN;
    const error = {
      code,
      message: def.he,
      messageEn: def.en
    };
    if (def.hintHe) error.hint = def.hintHe;
    if (detail) error.detail = sanitizeDetail(detail);
    return error;
  }
  function sanitizeDetail(detail) {
    return detail.replace(/(X-SaveBridge-Token['":\s]*)[A-Za-z0-9_-]+/gi, "$1***").replace(/([?&](?:token|key|secret|auth)=)[^&\s]+/gi, "$1***").replace(/[A-Za-z]:\\Users\\[^\\\s]+/g, "%USERPROFILE%").replace(/\/home\/[^/\s]+/g, "~").slice(0, 500);
  }

  // ../../packages/shared/src/types.ts
  var PRESETS = {
    video_best: { id: "video_best", format: "video", quality: "best", labelKey: "preset.video_best" },
    video_1080: { id: "video_1080", format: "video", quality: "1080", labelKey: "preset.video_1080" },
    video_720: { id: "video_720", format: "video", quality: "720", labelKey: "preset.video_720" },
    video_480: { id: "video_480", format: "video", quality: "480", labelKey: "preset.video_480" },
    audio_only: { id: "audio_only", format: "audio", quality: "audio_best", labelKey: "preset.audio_only" },
    low_phone: { id: "low_phone", format: "low_phone", quality: "480", labelKey: "preset.low_phone" }
  };
  var PRESET_ORDER = [
    "video_best",
    "video_1080",
    "video_720",
    "video_480",
    "audio_only",
    "low_phone"
  ];
  var TERMINAL_STATUSES = ["completed", "failed", "cancelled"];
  function isTerminalStatus(status) {
    return TERMINAL_STATUSES.includes(status);
  }
  var DEFAULT_BUTTON_TEXT = "\u05D4\u05D5\u05E8\u05D3\u05D4";

  // ../../packages/shared/src/format.ts
  function clampPercent(value) {
    if (!Number.isFinite(value)) return 0;
    return Math.max(0, Math.min(100, Math.round(value * 10) / 10));
  }
  var CONTROL_CHARS = new RegExp("[\0-]", "g");

  // src/content/youtube.ts
  function isWatchPage() {
    return location.pathname === "/watch" && new URLSearchParams(location.search).has("v");
  }
  var CONTAINER_SELECTORS = [
    "ytd-watch-metadata #top-level-buttons-computed",
    "ytd-watch-metadata #actions #menu #top-level-buttons-computed",
    "#top-level-buttons-computed",
    "ytd-watch-metadata #actions-inner #menu",
    "ytd-menu-renderer #top-level-buttons-computed"
  ];
  function findActionsContainer() {
    for (const selector of CONTAINER_SELECTORS) {
      const el = document.querySelector(selector);
      if (el && el.offsetParent !== null) return el;
    }
    return document.querySelector("ytd-watch-metadata #actions");
  }
  var DOWNLOAD_LABELS = /download|הורד|הורדה|تنزيل/i;
  var SHARE_LABELS = /share|שיתוף|שתף|مشاركة/i;
  function labeledButtons(container) {
    return Array.from(
      container.querySelectorAll('ytd-button-renderer, yt-button-view-model, button, [role="button"]')
    ).filter((el) => !el.closest(".savebridge-action"));
  }
  function outerAction(el) {
    return el.closest("ytd-button-renderer") ?? el.closest("yt-button-view-model") ?? el;
  }
  function findWatchScope() {
    return document.querySelector("ytd-watch-metadata") ?? document.body;
  }
  var MENU_POPUP_SELECTOR = 'ytd-menu-popup-renderer, tp-yt-iron-dropdown, ytd-popup-container, tp-yt-paper-listbox, ytd-menu-service-item-renderer, [role="menu"], [role="menuitem"]';
  function findDownloadControl(scope) {
    const chosen = labeledButtons(scope).find(
      (el) => DOWNLOAD_LABELS.test(`${el.getAttribute("aria-label") ?? ""} ${el.textContent ?? ""}`) && !el.closest(MENU_POPUP_SELECTOR) && el.offsetParent !== null
    );
    return chosen ? outerAction(chosen) : null;
  }
  function findInsertion(container) {
    const buttons = labeledButtons(container);
    const match = (re) => buttons.find((el) => re.test(`${el.getAttribute("aria-label") ?? ""} ${el.textContent ?? ""}`));
    const dl = match(DOWNLOAD_LABELS);
    if (dl) return { ref: outerAction(dl) };
    const share = match(SHARE_LABELS);
    if (share) return { ref: outerAction(share) };
    return { ref: null };
  }
  function readVideoMeta() {
    const params = new URLSearchParams(location.search);
    const videoId = params.get("v");
    const titleEl = document.querySelector("ytd-watch-metadata h1 yt-formatted-string") ?? document.querySelector("ytd-watch-metadata h1") ?? document.querySelector("h1.title");
    const docTitle = document.title.replace(/\s*-\s*YouTube\s*$/i, "").trim();
    const title = (titleEl?.textContent ?? "").trim() || docTitle || "YouTube";
    const url = videoId ? `https://www.youtube.com/watch?v=${videoId}` : location.href;
    return { title, url, videoId };
  }

  // src/content/button.ts
  var DOWNLOAD_ICON_SVG = `
<svg viewBox="0 0 24 24" width="24" height="24" focusable="false" aria-hidden="true" style="pointer-events:none;display:block;width:100%;height:100%;">
  <path fill="currentColor" d="M17 18v1.5H7V18h10zM12 3v9.17l3.59-3.58L17 10l-5 5-5-5 1.41-1.42L11 12.17V3h1z"/>
</svg>`;
  var SHAPE_CLASSES = "yt-spec-button-shape-next yt-spec-button-shape-next--tonal yt-spec-button-shape-next--mono yt-spec-button-shape-next--size-m yt-spec-button-shape-next--icon-leading";
  function buildDefaultButton(text) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `savebridge-btn savebridge-btn--fallback ${SHAPE_CLASSES}`;
    const icon = document.createElement("div");
    icon.className = "yt-spec-button-shape-next__icon savebridge-btn__icon";
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = DOWNLOAD_ICON_SVG;
    const textEl = document.createElement("div");
    textEl.className = "yt-spec-button-shape-next__button-text-content savebridge-btn__text";
    textEl.textContent = text;
    button.append(icon, textEl);
    return button;
  }
  function findLabelEl(button) {
    const known = button.querySelector(".yt-spec-button-shape-next__button-text-content");
    if (known) return known;
    let best = null;
    for (const el of Array.from(button.querySelectorAll("*"))) {
      if (el.children.length === 0 && (el.textContent ?? "").trim().length > 0) best = el;
    }
    return best;
  }
  function createButton(opts) {
    const wrapper = document.createElement("div");
    wrapper.className = "savebridge-action";
    let button = null;
    if (opts.templateHtml) {
      wrapper.innerHTML = opts.templateHtml;
      button = wrapper.querySelector("button");
      if (button) {
        for (const el of [button, ...Array.from(button.querySelectorAll("*"))]) {
          el.removeAttribute("id");
          el.removeAttribute("jsaction");
        }
      }
    }
    if (!button) {
      wrapper.replaceChildren();
      button = buildDefaultButton(opts.text);
      wrapper.append(button);
    }
    button.classList.add("savebridge-btn");
    button.type = "button";
    button.removeAttribute("disabled");
    button.setAttribute("aria-label", opts.ariaLabel);
    button.setAttribute("aria-haspopup", "menu");
    button.setAttribute("aria-expanded", "false");
    button.removeAttribute("title");
    const labelEl = findLabelEl(button);
    if (labelEl && opts.text) labelEl.textContent = opts.text;
    const onClick = (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      opts.onClick(ev);
    };
    button.addEventListener("click", onClick);
    const btn = button;
    let tip = null;
    const showTip = () => {
      if (!opts.tooltipText) return;
      if (!tip) {
        tip = document.createElement("div");
        tip.className = "savebridge-tooltip";
        tip.setAttribute("role", "tooltip");
        tip.textContent = opts.tooltipText;
        document.body.append(tip);
      }
      const r = btn.getBoundingClientRect();
      const gap = 16;
      const tipH = tip.offsetHeight || 30;
      const roomBelow = window.innerHeight - r.bottom >= tipH + gap + 4;
      tip.style.left = `${r.left + r.width / 2}px`;
      if (roomBelow) {
        tip.style.top = `${r.bottom + gap}px`;
        tip.style.transform = "translate(-50%, 0)";
      } else {
        tip.style.top = `${r.top - gap}px`;
        tip.style.transform = "translate(-50%, -100%)";
      }
      tip.classList.add("is-visible");
    };
    const hideTip = () => {
      tip?.classList.remove("is-visible");
    };
    btn.addEventListener("mouseenter", showTip);
    btn.addEventListener("mouseleave", hideTip);
    btn.addEventListener("focus", showTip);
    btn.addEventListener("blur", hideTip);
    btn.addEventListener("click", hideTip);
    window.addEventListener("scroll", hideTip, true);
    return {
      el: wrapper,
      button: btn,
      setText: (value) => {
        const el = findLabelEl(btn);
        if (el) el.textContent = value;
      },
      setExpanded: (expanded) => btn.setAttribute("aria-expanded", String(expanded)),
      destroy: () => {
        btn.removeEventListener("click", onClick);
        btn.removeEventListener("mouseenter", showTip);
        btn.removeEventListener("mouseleave", hideTip);
        btn.removeEventListener("focus", showTip);
        btn.removeEventListener("blur", hideTip);
        btn.removeEventListener("click", hideTip);
        window.removeEventListener("scroll", hideTip, true);
        tip?.remove();
        wrapper.remove();
      }
    };
  }

  // src/content/menu.ts
  function openMenu(opts) {
    const menu = document.createElement("div");
    menu.className = "savebridge-menu";
    menu.setAttribute("role", "menu");
    menu.dir = opts.dir;
    const items = [];
    for (const entry of opts.entries) {
      if ("separator" in entry) {
        const sep = document.createElement("div");
        sep.className = "savebridge-menu__sep";
        sep.setAttribute("role", "separator");
        menu.append(sep);
        continue;
      }
      const item = document.createElement("button");
      item.type = "button";
      item.className = "savebridge-menu__item";
      item.setAttribute("role", "menuitem");
      item.tabIndex = -1;
      item.textContent = entry.label;
      item.addEventListener("click", () => {
        close();
        entry.onSelect();
      });
      item.addEventListener("mouseenter", () => item.focus());
      items.push(item);
      menu.append(item);
    }
    document.body.append(menu);
    position(menu, opts.anchor, opts.dir);
    let closed = false;
    const close = () => {
      if (closed) return;
      closed = true;
      document.removeEventListener("mousedown", onOutside, true);
      document.removeEventListener("keydown", onKey, true);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close, true);
      menu.remove();
      opts.onClose();
    };
    const focusAt = (index) => {
      if (items.length === 0) return;
      const i = (index + items.length) % items.length;
      items[i].focus();
    };
    const onKey = (ev) => {
      const current = items.indexOf(document.activeElement);
      switch (ev.key) {
        case "Escape":
          ev.preventDefault();
          close();
          opts.anchor.focus();
          break;
        case "ArrowDown":
          ev.preventDefault();
          focusAt(current + 1);
          break;
        case "ArrowUp":
          ev.preventDefault();
          focusAt(current - 1);
          break;
        case "Home":
          ev.preventDefault();
          focusAt(0);
          break;
        case "End":
          ev.preventDefault();
          focusAt(items.length - 1);
          break;
        case "Tab":
          close();
          break;
        default:
          break;
      }
    };
    const onOutside = (ev) => {
      if (!menu.contains(ev.target) && ev.target !== opts.anchor) close();
    };
    document.addEventListener("mousedown", onOutside, true);
    document.addEventListener("keydown", onKey, true);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close, true);
    requestAnimationFrame(() => focusAt(0));
    return { close };
  }
  function position(menu, anchor, dir) {
    const r = anchor.getBoundingClientRect();
    menu.style.position = "fixed";
    menu.style.visibility = "hidden";
    requestAnimationFrame(() => {
      const h = menu.offsetHeight;
      const w = menu.offsetWidth;
      const margin = 8;
      let top = r.bottom + margin;
      if (top + h > window.innerHeight - 8 && r.top - h - margin > 8) {
        top = r.top - h - margin;
      }
      menu.style.top = `${Math.max(8, top)}px`;
      if (dir === "rtl") {
        const right = Math.max(8, window.innerWidth - r.right);
        menu.style.right = `${Math.min(right, window.innerWidth - w - 8)}px`;
      } else {
        const left = Math.max(8, r.left);
        menu.style.left = `${Math.min(left, window.innerWidth - w - 8)}px`;
      }
      menu.style.visibility = "visible";
    });
  }

  // src/shared/i18n.ts
  var he = {
    "button.aria": "\u05D4\u05D5\u05E8\u05D3 \u05D1\u05D0\u05DE\u05E6\u05E2\u05D5\u05EA SaveBridge",
    "button.tooltip": "\u05D4\u05D5\u05E8\u05D3\u05D4",
    "preset.video_best": "\u05D5\u05D9\u05D3\u05D0\u05D5 \u2014 \u05D0\u05D9\u05DB\u05D5\u05EA \u05DE\u05D9\u05D8\u05D1\u05D9\u05EA",
    "preset.video_1080": "\u05D5\u05D9\u05D3\u05D0\u05D5 \u2014 1080p",
    "preset.video_720": "\u05D5\u05D9\u05D3\u05D0\u05D5 \u2014 720p",
    "preset.video_480": "\u05D5\u05D9\u05D3\u05D0\u05D5 \u2014 480p",
    "preset.audio_only": "\u05D0\u05D5\u05D3\u05D9\u05D5 \u05D1\u05DC\u05D1\u05D3",
    "preset.low_phone": "3GP",
    "menu.settings": "\u05D4\u05D2\u05D3\u05E8\u05D5\u05EA",
    "menu.checkConnection": "\u05D1\u05D3\u05D5\u05E7 \u05D7\u05D9\u05D1\u05D5\u05E8 \u05DC\u05E9\u05E8\u05EA",
    "menu.hebrewAudio": "\u05D5\u05D9\u05D3\u05D0\u05D5 \u2014 \u05D0\u05D5\u05D3\u05D9\u05D5 \u05E2\u05D1\u05E8\u05D9\u05EA",
    "menu.hebrewSubs": "\u05D5\u05D9\u05D3\u05D0\u05D5 \u2014 \u05DB\u05EA\u05D5\u05D1\u05D9\u05D5\u05EA \u05E2\u05D1\u05E8\u05D9\u05EA",
    "menu.hebrewAudioSubs": "\u05D5\u05D9\u05D3\u05D0\u05D5 \u2014 \u05D0\u05D5\u05D3\u05D9\u05D5 + \u05DB\u05EA\u05D5\u05D1\u05D9\u05D5\u05EA \u05E2\u05D1\u05E8\u05D9\u05EA",
    "card.item": "\u05E4\u05E8\u05D9\u05D8",
    "card.downloading": "\u05DE\u05D5\u05E8\u05D9\u05D3\u2026",
    "card.preparing": "\u05DE\u05EA\u05DB\u05D5\u05E0\u05DF\u2026",
    "card.processing": "\u05DE\u05E2\u05D1\u05D3\u2026",
    "card.completed": "\u05D4\u05D4\u05D5\u05E8\u05D3\u05D4 \u05D4\u05E1\u05EA\u05D9\u05D9\u05DE\u05D4",
    "card.failed": "\u05D4\u05D4\u05D5\u05E8\u05D3\u05D4 \u05E0\u05DB\u05E9\u05DC\u05D4",
    "card.cancelled": "\u05D4\u05D4\u05D5\u05E8\u05D3\u05D4 \u05D1\u05D5\u05D8\u05DC\u05D4",
    "card.queued": "\u05D1\u05EA\u05D5\u05E8",
    "card.openFolder": "\u05E4\u05EA\u05D7 \u05EA\u05D9\u05E7\u05D9\u05D9\u05D4",
    "card.stop": "\u05E2\u05E6\u05D5\u05E8",
    "card.details": "\u05E4\u05E8\u05D8\u05D9\u05DD",
    "card.retry": "\u05E0\u05E1\u05D4 \u05E9\u05D5\u05D1",
    "card.close": "\u05E1\u05D2\u05D5\u05E8",
    "conn.notRunningTitle": "\u05D4\u05E9\u05E8\u05EA \u05D0\u05D9\u05E0\u05D5 \u05DE\u05D5\u05D2\u05D3\u05E8 \u05D0\u05D5 \u05D0\u05D9\u05E0\u05D5 \u05D6\u05DE\u05D9\u05DF",
    "conn.notRunningBody": "\u05E4\u05EA\u05D7 \u05D0\u05EA \u05D4\u05D2\u05D3\u05E8\u05D5\u05EA \u05D4\u05EA\u05D5\u05E1\u05E3 \u05D5\u05D4\u05D6\u05DF \u05D0\u05EA \u05DB\u05EA\u05D5\u05D1\u05EA \u05D4\u05E9\u05E8\u05EA \u05D5\u05D4\u05D8\u05D5\u05E7\u05DF.",
    "conn.unpairedTitle": "\u05D4\u05D8\u05D5\u05E7\u05DF \u05E9\u05DC \u05D4\u05E9\u05E8\u05EA \u05E9\u05D2\u05D5\u05D9",
    "conn.unpairedBody": "\u05E4\u05EA\u05D7 \u05D0\u05EA \u05D4\u05D2\u05D3\u05E8\u05D5\u05EA \u05D4\u05EA\u05D5\u05E1\u05E3 \u05D5\u05D1\u05D3\u05D5\u05E7 \u05D0\u05EA \u05D4\u05D8\u05D5\u05E7\u05DF \u05E9\u05D4\u05D6\u05E0\u05EA.",
    "conn.incompatibleTitle": "\u05D2\u05E8\u05E1\u05D4 \u05DC\u05D0 \u05EA\u05D5\u05D0\u05DE\u05EA",
    "conn.incompatibleBody": "\u05D2\u05E8\u05E1\u05EA \u05D4\u05EA\u05D5\u05E1\u05E3 \u05D0\u05D9\u05E0\u05D4 \u05EA\u05D5\u05D0\u05DE\u05EA \u05DC\u05D2\u05E8\u05E1\u05EA \u05D4\u05EA\u05D5\u05DB\u05E0\u05D4. \u05E2\u05D3\u05DB\u05DF \u05D0\u05EA \u05D0\u05D7\u05D3 \u05DE\u05D4\u05DD.",
    "conn.recheck": "\u05D1\u05D3\u05D5\u05E7 \u05E9\u05D5\u05D1",
    "conn.installHelp": "\u05D4\u05D5\u05E8\u05D0\u05D5\u05EA \u05D4\u05EA\u05E7\u05E0\u05D4",
    "conn.openOptions": "\u05E4\u05EA\u05D7 \u05D4\u05D2\u05D3\u05E8\u05D5\u05EA",
    "toast.started": "\u05D4\u05D4\u05D5\u05E8\u05D3\u05D4 \u05D4\u05EA\u05D7\u05D9\u05DC\u05D4",
    "toast.connected": "\u05DE\u05D7\u05D5\u05D1\u05E8 \u05DC\u05EA\u05D5\u05DB\u05E0\u05D4",
    "toast.notRunning": "\u05D4\u05EA\u05D5\u05DB\u05E0\u05D4 \u05D0\u05D9\u05E0\u05D4 \u05E4\u05E2\u05D9\u05DC\u05D4",
    "options.title": "\u05D4\u05D2\u05D3\u05E8\u05D5\u05EA SaveBridge",
    "options.subtitle": "\u05D4\u05E2\u05D3\u05E4\u05D5\u05EA \u05DB\u05E4\u05EA\u05D5\u05E8 \u05D4\u05D4\u05D5\u05E8\u05D3\u05D4.",
    "options.connectionTitle": "\u05D7\u05D9\u05D1\u05D5\u05E8 \u05DC\u05E9\u05E8\u05EA",
    "options.connected": "\u05DE\u05D7\u05D5\u05D1\u05E8",
    "options.extVersion": "\u05D2\u05E8\u05E1\u05D4",
    "options.running": "\u05D4\u05E9\u05E8\u05EA \u05DE\u05D2\u05D9\u05D1 \u05D0\u05DA \u05D4\u05D8\u05D5\u05E7\u05DF \u05E9\u05D2\u05D5\u05D9",
    "options.notRunning": "\u05D4\u05E9\u05E8\u05EA \u05D0\u05D9\u05E0\u05D5 \u05D6\u05DE\u05D9\u05DF",
    "options.port": "\u05E4\u05D5\u05E8\u05D8",
    "options.version": "\u05D2\u05E8\u05E1\u05EA yt-dlp",
    "options.recheck": "\u05D1\u05D3\u05D5\u05E7 \u05D7\u05D9\u05D1\u05D5\u05E8",
    "options.pairTitle": "\u05D7\u05D1\u05E8 \u05DC\u05EA\u05D5\u05DB\u05E0\u05D4",
    "options.pairHint": "\u05D4\u05D6\u05DF \u05D0\u05EA \u05E7\u05D5\u05D3 \u05D4\u05D7\u05D9\u05D1\u05D5\u05E8 \u05D1\u05DF 6 \u05D4\u05E1\u05E4\u05E8\u05D5\u05EA \u05D4\u05DE\u05D5\u05E6\u05D2 \u05D1\u05DE\u05E1\u05DA \u05D4\u05D1\u05D9\u05EA \u05E9\u05DC SaveBridge.",
    "options.pairPlaceholder": "\u05E7\u05D5\u05D3 \u05D7\u05D9\u05D1\u05D5\u05E8",
    "options.pairButton": "\u05D7\u05D1\u05E8",
    "options.repair": "\u05D7\u05D1\u05E8 \u05DE\u05D7\u05D3\u05E9",
    "options.pairSuccess": "\u05D4\u05D7\u05D9\u05D1\u05D5\u05E8 \u05D1\u05D5\u05E6\u05E2 \u05D1\u05D4\u05E6\u05DC\u05D7\u05D4",
    "options.pairFail": "\u05D4\u05D7\u05D9\u05D1\u05D5\u05E8 \u05E0\u05DB\u05E9\u05DC",
    "options.prefsTitle": "\u05D4\u05E2\u05D3\u05E4\u05D5\u05EA",
    "options.buttonText": "\u05D8\u05E7\u05E1\u05D8 \u05D4\u05DB\u05E4\u05EA\u05D5\u05E8 \u05D1-YouTube",
    "options.defaultOption": "\u05D0\u05E4\u05E9\u05E8\u05D5\u05EA \u05D4\u05D5\u05E8\u05D3\u05D4 \u05D1\u05E8\u05D9\u05E8\u05EA \u05DE\u05D7\u05D3\u05DC",
    "options.encrypt": "\u05DE\u05E6\u05D1 \u05E1\u05D9\u05E0\u05D5\u05E0\u05D9 \u05D0\u05D9\u05E0\u05D8\u05E8\u05E0\u05D8",
    "options.debug": "\u05DE\u05E6\u05D1 \u05E0\u05D9\u05E4\u05D5\u05D9 \u05E9\u05D2\u05D9\u05D0\u05D5\u05EA (debug)",
    "options.advancedTitle": "\u05DE\u05EA\u05E7\u05D3\u05DD",
    "options.openApp": "\u05E4\u05EA\u05D7 \u05D0\u05EA \u05D4\u05EA\u05D5\u05DB\u05E0\u05D4",
    "options.openAppHint": "\u05D0\u05DD \u05D4\u05EA\u05D5\u05DB\u05E0\u05D4 \u05DE\u05D5\u05EA\u05E7\u05E0\u05EA, \u05E0\u05D9\u05EA\u05DF \u05DC\u05E4\u05EA\u05D5\u05D7 \u05D0\u05D5\u05EA\u05D4 \u05DE\u05EA\u05E4\u05E8\u05D9\u05D8 \u05D4\u05D4\u05EA\u05D7\u05DC\u05D4 \u05E9\u05DC Windows.",
    "options.diagnostics": "\u05E4\u05EA\u05D7 \u05D0\u05D1\u05D7\u05D5\u05DF",
    "options.reset": "\u05D0\u05E4\u05E1 \u05D4\u05D2\u05D3\u05E8\u05D5\u05EA \u05EA\u05D5\u05E1\u05E3",
    "options.resetHint": "\u05D4\u05E4\u05E2\u05D5\u05DC\u05D4 \u05EA\u05E0\u05EA\u05E7 \u05D0\u05EA \u05D4\u05D7\u05D9\u05D1\u05D5\u05E8 \u05D5\u05EA\u05D7\u05D6\u05D9\u05E8 \u05D1\u05E8\u05D9\u05E8\u05D5\u05EA \u05DE\u05D7\u05D3\u05DC.",
    "options.saved": "\u05E0\u05E9\u05DE\u05E8",
    "options.installTitle": "\u05D4\u05EA\u05E7\u05E0\u05D4",
    "options.installBody": "\u05D4\u05D5\u05E8\u05D3 \u05D5\u05D4\u05EA\u05E7\u05DF \u05D0\u05EA \u05D0\u05E4\u05DC\u05D9\u05E7\u05E6\u05D9\u05D9\u05EA SaveBridge \u05DC\u05DE\u05D7\u05E9\u05D1, \u05E4\u05EA\u05D7 \u05D0\u05D5\u05EA\u05D4, \u05D5\u05DC\u05D0\u05D7\u05E8 \u05DE\u05DB\u05DF \u05D4\u05D6\u05DF \u05DB\u05D0\u05DF \u05D0\u05EA \u05E7\u05D5\u05D3 \u05D4\u05D7\u05D9\u05D1\u05D5\u05E8. \u05E8\u05D0\u05D4 \u05D0\u05EA \u05E7\u05D5\u05D1\u05E5 \u05D4\u05D4\u05D5\u05E8\u05D0\u05D5\u05EA INSTALL.md \u05D1\u05E4\u05E8\u05D5\u05D9\u05E7\u05D8.",
    "options.serverUrl": "\u05DB\u05EA\u05D5\u05D1\u05EA \u05D4\u05E9\u05E8\u05EA",
    "options.serverToken": "\u05D8\u05D5\u05E7\u05DF (\u05E1\u05D9\u05E1\u05DE\u05D4)",
    "options.save": "\u05E9\u05DE\u05D5\u05E8 \u05D5\u05D7\u05D1\u05E8",
    "options.serverHelpTitle": "\u05D0\u05D9\u05DA \u05D6\u05D4 \u05E2\u05D5\u05D1\u05D3?",
    "options.serverHelpBody": "\u05D4\u05EA\u05D5\u05E1\u05E3 \u05DE\u05D5\u05E8\u05D9\u05D3 \u05E1\u05E8\u05D8\u05D5\u05E0\u05D9 YouTube \u05D3\u05E8\u05DA \u05E9\u05E8\u05EA SaveBridge. \u05E8\u05E7 \u05D5\u05D3\u05D0 \u05E9\u05D0\u05EA\u05D4 \u05DE\u05D7\u05D5\u05D1\u05E8 \u05DC-YouTube \u05D1\u05D3\u05E4\u05D3\u05E4\u05DF \u2014 \u05D4\u05EA\u05D5\u05E1\u05E3 \u05DE\u05E9\u05EA\u05DE\u05E9 \u05D1\u05D6\u05D4\u05D5\u05EA \u05E9\u05DC\u05DA \u05D0\u05D5\u05D8\u05D5\u05DE\u05D8\u05D9\u05EA."
  };
  var en = {
    "button.aria": "Download with SaveBridge",
    "button.tooltip": "Download",
    "preset.video_best": "Video \u2014 best quality",
    "preset.video_1080": "Video \u2014 1080p",
    "preset.video_720": "Video \u2014 720p",
    "preset.video_480": "Video \u2014 480p",
    "preset.audio_only": "Audio only",
    "preset.low_phone": "3GP",
    "menu.settings": "Settings",
    "menu.checkConnection": "Check server connection",
    "menu.hebrewAudio": "Video \u2014 Hebrew audio",
    "menu.hebrewSubs": "Video \u2014 Hebrew subtitles",
    "menu.hebrewAudioSubs": "Video \u2014 Hebrew audio + subtitles",
    "card.item": "Item",
    "card.downloading": "Downloading\u2026",
    "card.preparing": "Preparing\u2026",
    "card.processing": "Processing\u2026",
    "card.completed": "Download complete",
    "card.failed": "Download failed",
    "card.cancelled": "Download cancelled",
    "card.queued": "Queued",
    "card.openFolder": "Open folder",
    "card.stop": "Stop",
    "card.details": "Details",
    "card.retry": "Retry",
    "card.close": "Close",
    "conn.notRunningTitle": "Server is not configured or unreachable",
    "conn.notRunningBody": "Open the extension options and enter your server URL and token.",
    "conn.unpairedTitle": "The server token is wrong",
    "conn.unpairedBody": "Open the extension options and check the token.",
    "conn.incompatibleTitle": "Incompatible version",
    "conn.incompatibleBody": "The extension version does not match the app. Update one of them.",
    "conn.recheck": "Check again",
    "conn.installHelp": "Install instructions",
    "conn.openOptions": "Open options",
    "toast.started": "Download started",
    "toast.connected": "Connected to the app",
    "toast.notRunning": "The app is not running",
    "options.title": "SaveBridge settings",
    "options.subtitle": "Download button preferences.",
    "options.connectionTitle": "Server connection",
    "options.connected": "Connected",
    "options.extVersion": "Version",
    "options.running": "Server reachable but the token is wrong",
    "options.notRunning": "Server is unreachable",
    "options.port": "Port",
    "options.version": "yt-dlp version",
    "options.recheck": "Check connection",
    "options.pairTitle": "Connect to the app",
    "options.pairHint": "Connection is automatic. If it does not connect, make sure the app is running.",
    "options.pairPlaceholder": "Connection code",
    "options.pairButton": "Connect",
    "options.repair": "Reconnect",
    "options.pairSuccess": "Connected successfully",
    "options.pairFail": "Connection failed",
    "options.prefsTitle": "Preferences",
    "options.buttonText": "Button text on YouTube",
    "options.defaultOption": "Default download option",
    "options.encrypt": "Internet filtering mode",
    "options.debug": "Debug mode",
    "options.advancedTitle": "Advanced",
    "options.openApp": "Open the app",
    "options.openAppHint": "If the app is installed, open it from the Windows Start menu.",
    "options.diagnostics": "Open diagnostics",
    "options.reset": "Reset extension settings",
    "options.resetHint": "This disconnects and restores defaults.",
    "options.saved": "Saved",
    "options.installTitle": "Installation",
    "options.installBody": "Download and install the SaveBridge desktop app, open it, and it connects automatically. See INSTALL.md in the project.",
    "options.serverUrl": "Server URL",
    "options.serverToken": "Token (password)",
    "options.save": "Save & connect",
    "options.serverHelpTitle": "How it works",
    "options.serverHelpBody": "SaveBridge downloads YouTube videos via its server. Just make sure you're signed into YouTube in this browser \u2014 the extension uses your session automatically."
  };
  var dict = { he, en };
  var currentLang = "he";
  function setLang(lang) {
    currentLang = lang;
  }
  function langDir() {
    return currentLang === "he" ? "rtl" : "ltr";
  }
  function detectLang() {
    const docLang = (document?.documentElement?.lang ?? "").toLowerCase();
    if (docLang.startsWith("en")) return "en";
    return "he";
  }
  function t(key, vars) {
    let str = dict[currentLang]?.[key] ?? he[key] ?? key;
    if (vars) for (const [k, v] of Object.entries(vars)) str = str.split(`{${k}}`).join(String(v));
    return str;
  }

  // src/content/progressCard.ts
  var STATUS_KEY = {
    queued: "card.queued",
    preparing: "card.preparing",
    downloading: "card.downloading",
    processing: "card.processing",
    completed: "card.completed",
    failed: "card.failed",
    cancelled: "card.cancelled"
  };
  function createProgressCard(opts) {
    const card2 = document.createElement("div");
    card2.className = `savebridge-card savebridge-card--${opts.side}`;
    card2.dir = opts.dir;
    card2.setAttribute("role", "status");
    card2.setAttribute("aria-live", "polite");
    card2.innerHTML = `
    <div class="savebridge-card__head" data-drag>
      <span class="savebridge-card__status">${t("card.downloading")}</span>
      <button class="savebridge-card__close" type="button" aria-label="${t("card.close")}">\u2715</button>
    </div>
    <div class="savebridge-card__title"></div>
    <div class="savebridge-card__bar"><div class="savebridge-card__fill"></div></div>
    <div class="savebridge-card__meta">
      <span class="savebridge-card__pct">0%</span>
      <span class="savebridge-card__speed"></span>
      <span class="savebridge-card__eta"></span>
    </div>
    <div class="savebridge-card__error" hidden></div>
    <div class="savebridge-card__actions"></div>
  `;
    const statusEl = card2.querySelector(".savebridge-card__status");
    const titleEl = card2.querySelector(".savebridge-card__title");
    const fillEl = card2.querySelector(".savebridge-card__fill");
    const barEl = card2.querySelector(".savebridge-card__bar");
    const pctEl = card2.querySelector(".savebridge-card__pct");
    const speedEl = card2.querySelector(".savebridge-card__speed");
    const etaEl = card2.querySelector(".savebridge-card__eta");
    const errorEl = card2.querySelector(".savebridge-card__error");
    const actionsEl = card2.querySelector(".savebridge-card__actions");
    const closeBtn = card2.querySelector(".savebridge-card__close");
    closeBtn.addEventListener("click", () => opts.onClose());
    enableDrag(card2, card2.querySelector("[data-drag]"));
    const makeBtn = (label, primary, onClick) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = `savebridge-ui-btn savebridge-ui-btn--sm${primary ? " savebridge-ui-btn--primary" : ""}`;
      b.textContent = label;
      b.addEventListener("click", onClick);
      return b;
    };
    document.body.append(card2);
    const update = (job) => {
      titleEl.textContent = job.title;
      statusEl.textContent = job.playlist && job.playlistProgress && !isTerminalStatus(job.status) ? `${t(STATUS_KEY[job.status])} \xB7 ${t("card.item")} ${job.playlistProgress}` : t(STATUS_KEY[job.status]);
      const indeterminate = job.status === "queued" || job.status === "preparing" || job.status === "downloading" && job.percent <= 0;
      card2.classList.toggle("is-indeterminate", indeterminate);
      fillEl.style.width = indeterminate ? "40%" : `${clampPercent(job.percent)}%`;
      pctEl.textContent = indeterminate ? "" : `${Math.round(job.percent)}%`;
      speedEl.textContent = job.status === "downloading" && job.speed ? job.speed : "";
      etaEl.textContent = job.status === "downloading" && job.eta ? job.eta : "";
      barEl.classList.toggle("is-ok", job.status === "completed");
      barEl.classList.toggle("is-fail", job.status === "failed");
      errorEl.hidden = job.status !== "failed" || !job.error;
      if (job.status === "failed" && job.error) {
        errorEl.textContent = job.error.hint ? `${job.error.message} ${job.error.hint}` : job.error.message;
      }
      actionsEl.replaceChildren();
      if (!isTerminalStatus(job.status) && job.cancellable) {
        actionsEl.append(makeBtn(t("card.stop"), false, opts.onStop));
      } else if (job.status === "completed") {
        actionsEl.append(makeBtn(t("card.openFolder"), true, opts.onOpenFolder));
      } else if (job.status === "failed") {
        actionsEl.append(makeBtn(t("card.retry"), true, opts.onRetry));
        actionsEl.append(makeBtn(t("card.close"), false, opts.onClose));
      } else if (job.status === "cancelled") {
        actionsEl.append(makeBtn(t("card.close"), false, opts.onClose));
      }
    };
    return {
      update,
      destroy: () => card2.remove()
    };
  }
  function enableDrag(card2, handle) {
    let startX = 0;
    let startY = 0;
    let originLeft = 0;
    let originTop = 0;
    let dragging = false;
    const onDown = (ev) => {
      if (ev.target.closest(".savebridge-card__close")) return;
      dragging = true;
      const rect = card2.getBoundingClientRect();
      originLeft = rect.left;
      originTop = rect.top;
      startX = ev.clientX;
      startY = ev.clientY;
      card2.style.left = `${originLeft}px`;
      card2.style.top = `${originTop}px`;
      card2.style.right = "auto";
      card2.style.bottom = "auto";
      handle.setPointerCapture(ev.pointerId);
    };
    const onMove = (ev) => {
      if (!dragging) return;
      const nextLeft = Math.max(8, Math.min(window.innerWidth - card2.offsetWidth - 8, originLeft + ev.clientX - startX));
      const nextTop = Math.max(8, Math.min(window.innerHeight - card2.offsetHeight - 8, originTop + ev.clientY - startY));
      card2.style.left = `${nextLeft}px`;
      card2.style.top = `${nextTop}px`;
    };
    const onUp = (ev) => {
      dragging = false;
      try {
        handle.releasePointerCapture(ev.pointerId);
      } catch {
      }
    };
    handle.style.cursor = "grab";
    handle.addEventListener("pointerdown", onDown);
    handle.addEventListener("pointermove", onMove);
    handle.addEventListener("pointerup", onUp);
  }

  // src/shared/messaging.ts
  async function send(message) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        return await chrome.runtime.sendMessage(message);
      } catch {
        if (attempt === 0) await new Promise((r) => setTimeout(r, 250));
      }
    }
    return { ok: false, error: makeError("E_SERVER_NOT_RUNNING") };
  }

  // src/shared/storage.ts
  var KEY = "savebridge";
  var DEFAULT_STATE = {
    buttonText: DEFAULT_BUTTON_TEXT,
    debug: false,
    defaultOption: "video_best",
    showNotifications: true,
    encryptDownloads: false
  };
  var LEGACY_BUTTON_TEXT = "\u05DC\u05D4\u05D5\u05E8\u05D9\u05D3";
  async function getState() {
    const stored = await chrome.storage.local.get(KEY);
    const state = { ...DEFAULT_STATE, ...stored[KEY] };
    if (state.buttonText === LEGACY_BUTTON_TEXT) state.buttonText = DEFAULT_BUTTON_TEXT;
    return state;
  }
  function onStateChange(cb) {
    const listener = (changes, area) => {
      if (area === "local" && changes[KEY]) {
        cb({ ...DEFAULT_STATE, ...changes[KEY].newValue });
      }
    };
    chrome.storage.onChanged.addListener(listener);
    return () => chrome.storage.onChanged.removeListener(listener);
  }

  // src/shared/log.ts
  var debugEnabled = false;
  function setDebug(enabled) {
    debugEnabled = enabled;
  }
  function log(...args) {
    if (debugEnabled) console.log("%c[SaveBridge]", "color:#4d8bff", ...args);
  }

  // src/content/index.ts
  var fallbackHandle = null;
  var popover = null;
  var card = null;
  var pollTimer = null;
  var dismissTimer = null;
  var currentJobId = null;
  var lastInput = null;
  var CARD_DISMISS_MS = 7e3;
  var POLL_ERROR_LIMIT = 5;
  var buttonText = DEFAULT_BUTTON_TEXT;
  var debounceTimer = null;
  void init();
  async function init() {
    setLang(detectLang());
    const state = await getState();
    buttonText = state.buttonText || DEFAULT_BUTTON_TEXT;
    setDebug(state.debug);
    onStateChange((s) => {
      buttonText = s.buttonText || DEFAULT_BUTTON_TEXT;
      setDebug(s.debug);
      fallbackHandle?.setText(buttonText);
    });
    startObservers();
    ensureIntegration();
    log("content script ready");
  }
  function startObservers() {
    const onNav = () => {
      closePopover();
      scheduleEnsure();
    };
    window.addEventListener("yt-navigate-finish", onNav);
    document.addEventListener("yt-navigate-finish", onNav);
    const observer = new MutationObserver(() => scheduleEnsure());
    observer.observe(document.documentElement, { subtree: true, childList: true });
  }
  function scheduleEnsure() {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(ensureIntegration, 350);
  }
  function ensureIntegration() {
    if (isWatchPage()) {
      ensureWatchButton();
      return;
    }
    teardownWatchButton();
  }
  function ensureWatchButton() {
    const nativeDownload = findDownloadControl(findWatchScope());
    if (nativeDownload) {
      harvestDownloadTemplate(nativeDownload);
      hideNativeControl(nativeDownload);
    }
    if (fallbackHandle && fallbackHandle.el.isConnected) return;
    const container = findActionsContainer();
    if (!container) return;
    fallbackHandle?.destroy();
    const handle = createButton({
      text: buttonText,
      ariaLabel: t("button.aria"),
      tooltipText: t("button.tooltip"),
      templateHtml: getDownloadTemplate(),
      onClick: () => void onActivate(handle.button)
    });
    const { ref } = findInsertion(container);
    if (ref && ref.parentElement === container) ref.after(handle.el);
    else container.append(handle.el);
    fallbackHandle = handle;
  }
  function hideNativeControl(el) {
    if (el.dataset.sbNativeHidden === "1") return;
    el.dataset.sbNativeHidden = "1";
    el.style.setProperty("display", "none", "important");
  }
  function restoreNativeControls() {
    document.querySelectorAll("[data-sb-native-hidden]").forEach((el) => {
      el.style.removeProperty("display");
      delete el.dataset.sbNativeHidden;
    });
  }
  var TEMPLATE_KEY = "savebridge:dl-button-html";
  var downloadTemplate = null;
  function harvestDownloadTemplate(nativeEl) {
    const inner = nativeEl.querySelector("button");
    if (!inner) return;
    const html = inner.outerHTML;
    if (!html || html.length > 2e4 || html === downloadTemplate) return;
    downloadTemplate = html;
    try {
      sessionStorage.setItem(TEMPLATE_KEY, html);
    } catch {
    }
  }
  function getDownloadTemplate() {
    if (downloadTemplate) return downloadTemplate;
    try {
      downloadTemplate = sessionStorage.getItem(TEMPLATE_KEY);
    } catch {
      downloadTemplate = null;
    }
    return downloadTemplate;
  }
  function teardownWatchButton() {
    closePopover();
    restoreNativeControls();
    fallbackHandle?.destroy();
    fallbackHandle = null;
  }
  function queryTracks() {
    return new Promise((resolve) => {
      const reqId = Date.now() + Math.floor(Math.random() * 1e6);
      let done = false;
      const onMsg = (e) => {
        if (e.source !== window) return;
        const d = e.data;
        if (!d || d.type !== "SB_AUDIO_RESULT" || d.reqId !== reqId) return;
        finish({ audio: Array.isArray(d.langs) ? d.langs : [], subs: Array.isArray(d.subLangs) ? d.subLangs : [] });
      };
      const finish = (tracks) => {
        if (done) return;
        done = true;
        window.removeEventListener("message", onMsg);
        resolve(tracks);
      };
      window.addEventListener("message", onMsg);
      window.postMessage({ type: "SB_QUERY_AUDIO", reqId }, "*");
      setTimeout(() => finish({ audio: [], subs: [] }), 300);
    });
  }
  var HEBREW_RE = /^(he|iw)($|[-_])/i;
  function hasHebrew(langs) {
    return langs.some((s) => HEBREW_RE.test(s));
  }
  function querySub() {
    return new Promise((resolve) => {
      const reqId = Date.now() + Math.floor(Math.random() * 1e6);
      let done = false;
      const onMsg = (e) => {
        if (e.source !== window) return;
        const d = e.data;
        if (!d || d.type !== "SB_SUB_RESULT" || d.reqId !== reqId) return;
        finish(typeof d.sub === "string" && d.sub ? d.sub : null);
      };
      const finish = (sub) => {
        if (done) return;
        done = true;
        window.removeEventListener("message", onMsg);
        resolve(sub);
      };
      window.addEventListener("message", onMsg);
      window.postMessage({ type: "SB_FETCH_SUB", reqId }, "*");
      setTimeout(() => finish(null), 9e3);
    });
  }
  var activating = false;
  async function onActivate(anchor) {
    if (activating) return;
    activating = true;
    try {
      closePopover();
      fallbackHandle?.setExpanded(true);
      const tracks = await queryTracks();
      log("audio langs", tracks.audio, "sub langs", tracks.subs);
      const hebrewAudio = hasHebrew(tracks.audio);
      const hebrewSubs = hasHebrew(tracks.subs);
      if (!anchor.isConnected) return;
      openFormatMenu(anchor, hebrewAudio, hebrewSubs);
    } finally {
      activating = false;
    }
  }
  function openFormatMenu(anchor, hasHebrewAudio, hasHebrewSubs) {
    const dir = langDir();
    const entries = PRESET_ORDER.map((id) => ({
      id,
      label: t(`preset.${id}`),
      onSelect: () => void startPreset(id)
    }));
    if (hasHebrewAudio || hasHebrewSubs) entries.push({ separator: true });
    if (hasHebrewAudio) {
      entries.push({ id: "video-he", label: t("menu.hebrewAudio"), onSelect: () => void startHebrewAudio() });
    }
    if (hasHebrewSubs) {
      entries.push({ id: "video-he-subs", label: t("menu.hebrewSubs"), onSelect: () => void startHebrewSubs() });
    }
    if (hasHebrewAudio && hasHebrewSubs) {
      entries.push({ id: "video-he-audio-subs", label: t("menu.hebrewAudioSubs"), onSelect: () => void startHebrewAudioSubs() });
    }
    entries.push({ separator: true });
    entries.push({ id: "settings", label: t("menu.settings"), onSelect: () => void send({ type: "OPEN_OPTIONS" }) });
    popover = openMenu({
      anchor,
      entries,
      dir,
      onClose: () => {
        popover = null;
        fallbackHandle?.setExpanded(false);
      }
    });
  }
  async function startPreset(id) {
    const preset = PRESETS[id];
    const meta = readVideoMeta();
    await startDownload({
      url: meta.url,
      videoId: meta.videoId,
      title: meta.title,
      source: "youtube",
      format: preset.format,
      quality: preset.quality,
      pageLanguage: document.documentElement.lang || "he",
      playlist: false
    });
  }
  async function startHebrewAudio() {
    const meta = readVideoMeta();
    await startDownload({
      url: meta.url,
      videoId: meta.videoId,
      title: meta.title,
      source: "youtube",
      format: "video",
      quality: "best",
      pageLanguage: document.documentElement.lang || "he",
      playlist: false,
      audioLang: "he"
    });
  }
  async function startHebrewSubs() {
    const meta = readVideoMeta();
    const subData = await querySub();
    await startDownload({
      url: meta.url,
      videoId: meta.videoId,
      title: meta.title,
      source: "youtube",
      format: "video",
      quality: "720",
      pageLanguage: document.documentElement.lang || "he",
      playlist: false,
      subLang: "he",
      subData: subData ?? void 0
    });
  }
  async function startHebrewAudioSubs() {
    const meta = readVideoMeta();
    const subData = await querySub();
    await startDownload({
      url: meta.url,
      videoId: meta.videoId,
      title: meta.title,
      source: "youtube",
      format: "video",
      quality: "720",
      pageLanguage: document.documentElement.lang || "he",
      playlist: false,
      audioLang: "he",
      subLang: "he",
      subData: subData ?? void 0
    });
  }
  async function startDownload(input) {
    lastInput = input;
    cancelDismiss();
    ensureCard();
    card?.update(localJob(input, "preparing", null));
    const res = await send({ type: "START_DOWNLOAD", payload: input });
    if (!res.ok) {
      card?.update(localJob(input, "failed", res.error));
      scheduleDismiss();
      return;
    }
    currentJobId = res.jobId;
    startPolling(res.jobId);
  }
  function startPolling(jobId) {
    stopPolling();
    let consecutiveErrors = 0;
    const tick = async () => {
      const res = await send({ type: "POLL_JOB", jobId });
      if (res.ok) {
        consecutiveErrors = 0;
        card?.update(res.job);
        if (isTerminalStatus(res.job.status)) {
          stopPolling();
          scheduleDismiss();
        }
        return;
      }
      consecutiveErrors += 1;
      if (consecutiveErrors >= POLL_ERROR_LIMIT) {
        card?.update(localJob(lastInput, "failed", res.error));
        stopPolling();
        scheduleDismiss();
      }
    };
    void tick();
    pollTimer = setInterval(() => void tick(), 500);
  }
  function scheduleDismiss() {
    cancelDismiss();
    dismissTimer = setTimeout(() => teardownCard(), CARD_DISMISS_MS);
  }
  function cancelDismiss() {
    if (dismissTimer) clearTimeout(dismissTimer);
    dismissTimer = null;
  }
  function stopPolling() {
    if (pollTimer) clearInterval(pollTimer);
    pollTimer = null;
  }
  function ensureCard() {
    if (card) return;
    card = createProgressCard({
      dir: langDir(),
      // the card is our Hebrew UI; follow the extension language, not YouTube's LTR page
      side: "end",
      onStop: () => {
        if (currentJobId) void send({ type: "CANCEL_JOB", jobId: currentJobId });
      },
      onOpenFolder: () => void send({ type: "OPEN_DOWNLOADS" }),
      onRetry: () => {
        if (lastInput) void startDownload(lastInput);
      },
      onClose: () => teardownCard()
    });
  }
  function teardownCard() {
    stopPolling();
    cancelDismiss();
    card?.destroy();
    card = null;
    currentJobId = null;
  }
  function closePopover() {
    popover?.close();
    popover = null;
  }
  function localJob(input, status, error) {
    return {
      id: currentJobId ?? "local",
      url: input.url,
      title: input.title,
      source: input.source,
      format: input.format,
      quality: input.quality,
      status,
      percent: 0,
      speed: null,
      eta: null,
      bytesDownloaded: 0,
      bytesTotal: null,
      outputPath: null,
      createdAt: Date.now(),
      startedAt: null,
      finishedAt: status === "failed" ? Date.now() : null,
      error,
      cancellable: false,
      playlist: input.playlist,
      playlistProgress: null
    };
  }
})();
//# sourceMappingURL=content.js.map
