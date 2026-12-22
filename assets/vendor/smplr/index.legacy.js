/* Generated from assets/vendor/smplr/index.js (smplr 1.2.0) with Babel
   preset-env targeting EdgeHTML 14, wrapped as a classic script exposing
   window.Smplr. Rebuild command is documented in assets/vendor/README.md. */
(function () {
  'use strict';
  var exports = {};
  var module = { exports: exports };
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.HttpStorage = exports.ElectricPiano = exports.DrumMachine = exports.DrumAbuse = exports.DRUM_ABUSE_PACKS = exports.CacheStorage = void 0;
exports.Instrument = Instrument;
exports.Versilian = exports.SplendidGrandPiano = exports.Soundfont2Sampler = exports.Soundfont2 = exports.Soundfont = exports.Smolken = exports.Sequencer = exports.Scheduler = exports.Sampler = exports.SampleLoader = exports.Reverb = exports.NAME_TO_PATH = exports.Mellotron = exports.Mallet = exports.LAYERS = void 0;
exports.audioBufferToWav = audioBufferToWav;
exports.audioBufferToWav16 = audioBufferToWav16;
exports.drumAbuseSampleUrl = drumAbuseSampleUrl;
exports.drumMachineToPreset = drumMachineToPreset;
exports.getDrumAbuseMachineNames = getDrumAbuseMachineNames;
exports.getDrumAbuseMachinePack = getDrumAbuseMachinePack;
exports.getDrumAbuseMachinesForPack = getDrumAbuseMachinesForPack;
exports.getDrumAbusePackNames = getDrumAbusePackNames;
exports.getDrumMachineNames = getDrumMachineNames;
exports.getElectricPianoNames = getElectricPianoNames;
exports.getMalletNames = getMalletNames;
exports.getMellotronNames = getMellotronNames;
exports.getSmolkenNames = getSmolkenNames;
exports.getSoundfontKits = getSoundfontKits;
exports.getSoundfontNames = getSoundfontNames;
exports.getVersilianInstruments = getVersilianInstruments;
exports.loadVersilianInstrument = loadVersilianInstrument;
exports.mellotronToPreset = mellotronToPreset;
exports.pianoToPreset = pianoToPreset;
exports.renderOffline = renderOffline;
exports.samplerToPreset = samplerToPreset;
exports.sf2InstrumentToPreset = sf2InstrumentToPreset;
exports.soundfontToPreset = soundfontToPreset;
exports.trimSilence = trimSilence;
function _slicedToArray(e, i) { return _iterableToArrayLimit(e, i) || _unsupportedIterableToArray(e, i) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (Array.isArray(r) && (null == t || t === ("undefined" != typeof Symbol && [][Symbol.iterator]) || t === []["@@iterator"])) return r; if (null != t) { var e, n, i, a, o = [], u = !0, f = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; u = !1; } else for (; !(u = (e = i.call(t)).done) && (o.push(e.value), o.length !== l); u = !0); } catch (r) { f = !0, n = r; } finally { try { if (!u && null != (a = t.return) && (a = a.call(t), Object(a) !== a)) return; } finally { if (f) throw n; } } return o; } }
function _createForOfIteratorHelper(e, t) { var n = "undefined" != typeof Symbol && e[Symbol.iterator] || e["@@iterator"]; if (!n) { if (Array.isArray(e) || (n = _unsupportedIterableToArray(e)) || t && e && "number" == typeof e.length) { n && (e = n); var o = 0, F = function F() {}; return { s: F, n: function () { return o >= e.length ? { done: !0 } : { done: !1, value: e[o++] }; }, e: function (r) { throw r; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var a, i, u = !0; return { s: function () { n = n.call(e); }, n: function () { u = !0; var r = n.next(); return r.done ? { done: !0 } : { value: r.value, done: u = !1 }; }, e: function (r) { a = !0, i = r; }, f: function () { try { if (!u) { var r = n.return; if (null != r && (r = r.call(n), Object(r) !== r)) throw TypeError("iterator result is not an object"); } } finally { if (a) throw i; } } }; }
function _unsupportedIterableToArray(t, e) { if (t) { if ("string" == typeof t) return _arrayLikeToArray(t, e); var o = {}.toString.call(t).slice(8, -1); return "Object" === o && t.constructor && (o = t.constructor.name), "Map" === o || "Set" === o ? Array.from(t) : "Arguments" === o || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(o) ? _arrayLikeToArray(t, e) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __typeError = msg => {
  throw TypeError(msg);
};
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, {
  enumerable: true,
  configurable: true,
  writable: true,
  value
}) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {})) if (__hasOwnProp.call(b, prop)) __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols) {
    var _iterator = _createForOfIteratorHelper(__getOwnPropSymbols(b)),
      _step;
    try {
      for (_iterator.s(); !(_step = _iterator.n()).done;) {
        var prop = _step.value;
        if (__propIsEnum.call(b, prop)) __defNormalProp(a, prop, b[prop]);
      }
    } catch (err) {
      _iterator.e(err);
    } finally {
      _iterator.f();
    }
  }
  return a;
};
var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
var __objRest = (source, exclude) => {
  var target = {};
  for (var prop in source) if (__hasOwnProp.call(source, prop) && exclude.indexOf(prop) < 0) target[prop] = source[prop];
  if (source != null && __getOwnPropSymbols) {
    var _iterator2 = _createForOfIteratorHelper(__getOwnPropSymbols(source)),
      _step2;
    try {
      for (_iterator2.s(); !(_step2 = _iterator2.n()).done;) {
        var prop = _step2.value;
        if (exclude.indexOf(prop) < 0 && __propIsEnum.call(source, prop)) target[prop] = source[prop];
      }
    } catch (err) {
      _iterator2.e(err);
    } finally {
      _iterator2.f();
    }
  }
  return target;
};
var __accessCheck = (obj, member, msg) => member.has(obj) || __typeError("Cannot " + msg);
var __privateGet = (obj, member, getter) => (__accessCheck(obj, member, "read from private field"), getter ? getter.call(obj) : member.get(obj));
var __privateAdd = (obj, member, value) => member.has(obj) ? __typeError("Cannot add the same private member more than once") : member instanceof WeakSet ? member.add(obj) : member.set(obj, value);
var __privateSet = (obj, member, value, setter) => (__accessCheck(obj, member, "write to private field"), setter ? setter.call(obj, value) : member.set(obj, value), value);
var __privateMethod = (obj, member, method) => (__accessCheck(obj, member, "access private method"), method);
var __privateWrapper = (obj, member, setter, getter) => ({
  set _(value) {
    __privateSet(obj, member, value, setter);
  },
  get _() {
    return __privateGet(obj, member, getter);
  }
});
var __async = (__this, __arguments, generator) => {
  return new Promise((resolve, reject) => {
    var fulfilled = value => {
      try {
        step(generator.next(value));
      } catch (e) {
        reject(e);
      }
    };
    var rejected = value => {
      try {
        step(generator.throw(value));
      } catch (e) {
        reject(e);
      }
    };
    var step = x => x.done ? resolve(x.value) : Promise.resolve(x.value).then(fulfilled, rejected);
    step((generator = generator.apply(__this, __arguments)).next());
  });
};
function asConstructable(Klass) {
  function factory() {
    for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
      args[_key] = arguments[_key];
    }
    return new Klass(...args);
  }
  return factory;
}
var HttpStorage = exports.HttpStorage = {
  fetch(url) {
    return fetch(url);
  }
};
var _cache, _warned, _CacheStorageImpl_instances, tryFromCache_fn, saveResponse_fn;
var CacheStorageImpl = class {
  constructor() {
    let name = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : "smplr";
    __privateAdd(this, _CacheStorageImpl_instances);
    __privateAdd(this, _cache);
    __privateAdd(this, _warned, false);
    if (typeof window === "undefined" || !("caches" in window)) {
      __privateSet(this, _cache, Promise.reject("CacheStorage not supported"));
      __privateGet(this, _cache).catch(() => {});
    } else {
      __privateSet(this, _cache, caches.open(name));
    }
  }
  fetch(url) {
    return __async(this, null, function* () {
      const request = new Request(url);
      try {
        return yield __privateMethod(this, _CacheStorageImpl_instances, tryFromCache_fn).call(this, request);
      } catch (err) {
        const response = yield fetch(request);
        yield __privateMethod(this, _CacheStorageImpl_instances, saveResponse_fn).call(this, request, response);
        return response;
      }
    });
  }
};
_cache = new WeakMap();
_warned = new WeakMap();
_CacheStorageImpl_instances = new WeakSet();
tryFromCache_fn = function (request) {
  return __async(this, null, function* () {
    const cache = yield __privateGet(this, _cache);
    const response = yield cache.match(request);
    if (response) return response;else throw Error("Not found");
  });
};
saveResponse_fn = function (request, response) {
  return __async(this, null, function* () {
    try {
      const cache = yield __privateGet(this, _cache);
      yield cache.put(request, response.clone());
    } catch (err) {
      if (!__privateGet(this, _warned)) {
        __privateSet(this, _warned, true);
        console.warn("smplr: failed to cache response", err);
      }
    }
  });
};
var CacheStorage = exports.CacheStorage = asConstructable(CacheStorageImpl);
function connectSerial(nodes) {
  const _nodes = nodes.filter(x => !!x);
  _nodes.reduce((a, b) => {
    const left = "output" in a ? a.output : a;
    const right = "input" in b ? b.input : b;
    left.connect(right);
    return b;
  });
  return () => {
    _nodes.reduce((a, b) => {
      const left = "output" in a ? a.output : a;
      const right = "input" in b ? b.input : b;
      left.disconnect(right);
      return b;
    });
  };
}
function createControl(initialValue) {
  let current = initialValue;
  const listeners = new Set();
  function subscribe(listener) {
    listeners.add(listener);
    listener(current);
    return () => {
      listeners.delete(listener);
    };
  }
  function set(value) {
    current = value;
    listeners.forEach(listener => listener(current));
  }
  function get() {
    return current;
  }
  return {
    subscribe,
    set,
    get
  };
}
function midiVelToGain(vel) {
  return vel * vel / 16129;
}
function dbToGain(decibels) {
  return Math.pow(10, decibels / 20);
}
var _volume, _panner, _sends, _inserts, _disconnect, _unsubscribe, _config, _volumeControl, _disconnected;
var Channel = class {
  constructor(context, options) {
    this.context = context;
    __privateAdd(this, _volume);
    __privateAdd(this, _panner);
    __privateAdd(this, _sends);
    __privateAdd(this, _inserts);
    __privateAdd(this, _disconnect);
    __privateAdd(this, _unsubscribe);
    __privateAdd(this, _config);
    __privateAdd(this, _volumeControl);
    __privateAdd(this, _disconnected, false);
    var _a, _b, _c, _d;
    __privateSet(this, _config, {
      destination: (_a = options == null ? void 0 : options.destination) != null ? _a : context.destination,
      volume: (_b = options == null ? void 0 : options.volume) != null ? _b : 100,
      volumeToGain: (_c = options == null ? void 0 : options.volumeToGain) != null ? _c : midiVelToGain,
      pan: (_d = options == null ? void 0 : options.pan) != null ? _d : 0
    });
    this.input = context.createGain();
    __privateSet(this, _volume, context.createGain());
    __privateSet(this, _panner, context.createStereoPanner());
    __privateGet(this, _panner).pan.value = __privateGet(this, _config).pan;
    __privateSet(this, _disconnect, connectSerial([this.input, __privateGet(this, _volume), __privateGet(this, _panner), __privateGet(this, _config).destination]));
    const volume = createControl(__privateGet(this, _config).volume);
    __privateSet(this, _volumeControl, volume);
    this.setVolume = volume.set;
    __privateSet(this, _unsubscribe, volume.subscribe(volume2 => {
      __privateGet(this, _volume).gain.value = __privateGet(this, _config).volumeToGain(volume2);
    }));
  }
  get volume() {
    return __privateGet(this, _volumeControl).get();
  }
  set volume(value) {
    __privateGet(this, _volumeControl).set(value);
  }
  get pan() {
    return __privateGet(this, _panner).pan.value;
  }
  set pan(value) {
    __privateGet(this, _panner).pan.value = value;
  }
  addInsert(effect) {
    var _a;
    if (__privateGet(this, _disconnected)) {
      throw Error("Can't add insert to disconnected channel");
    }
    (_a = __privateGet(this, _inserts)) != null ? _a : __privateSet(this, _inserts, []);
    __privateGet(this, _inserts).push(effect);
    __privateGet(this, _disconnect).call(this);
    __privateSet(this, _disconnect, connectSerial([this.input, ...__privateGet(this, _inserts), __privateGet(this, _volume), __privateGet(this, _panner), __privateGet(this, _config).destination]));
  }
  addEffect(name, effect, mixValue) {
    var _a;
    if (__privateGet(this, _disconnected)) {
      throw Error("Can't add effect to disconnected channel");
    }
    const mix = this.context.createGain();
    mix.gain.value = mixValue;
    const input = "input" in effect ? effect.input : effect;
    const disconnect = connectSerial([__privateGet(this, _volume), mix, input]);
    (_a = __privateGet(this, _sends)) != null ? _a : __privateSet(this, _sends, []);
    __privateGet(this, _sends).push({
      name,
      mix,
      disconnect
    });
  }
  setEffectMix(name, mix) {
    var _a;
    if (__privateGet(this, _disconnected)) {
      throw Error("Can't send effect to disconnected channel");
    }
    const send = (_a = __privateGet(this, _sends)) == null ? void 0 : _a.find(send2 => send2.name === name);
    if (send) {
      send.mix.gain.value = mix;
    } else {
      console.warn("Send bus not found: " + name);
    }
  }
  sendEffect(name, mix) {
    this.setEffectMix(name, mix);
  }
  disconnect() {
    var _a;
    if (__privateGet(this, _disconnected)) return;
    __privateSet(this, _disconnected, true);
    __privateGet(this, _disconnect).call(this);
    __privateGet(this, _unsubscribe).call(this);
    (_a = __privateGet(this, _sends)) == null ? void 0 : _a.forEach(send => send.disconnect());
    __privateSet(this, _sends, void 0);
  }
};
_volume = new WeakMap();
_panner = new WeakMap();
_sends = new WeakMap();
_inserts = new WeakMap();
_disconnect = new WeakMap();
_unsubscribe = new WeakMap();
_config = new WeakMap();
_volumeControl = new WeakMap();
_disconnected = new WeakMap();
function noteNameToMidi(note) {
  const REGEX = /^([a-gA-G]?)(#{1,}|b{1,}|)(-?\d+)$/;
  const m = REGEX.exec(note);
  if (!m) return;
  const letter = m[1].toUpperCase();
  if (!letter) return;
  const acc = m[2];
  const alt = acc[0] === "b" ? -acc.length : acc.length;
  const oct = m[3] ? +m[3] : 4;
  const step = (letter.charCodeAt(0) + 3) % 7;
  return [0, 2, 4, 5, 7, 9, 11][step] + alt + 12 * (oct + 1);
}
function toMidi(note) {
  return note === void 0 ? void 0 : typeof note === "number" ? note : noteNameToMidi(note);
}
function filterPreset(preset, notesToLoad) {
  var _a;
  if (!notesToLoad || !notesToLoad.notes && !notesToLoad.velocityRange) {
    return {
      preset,
      filtered: false,
      unresolved: []
    };
  }
  const _resolveNotes = resolveNotes(notesToLoad.notes, preset.aliases),
    midis = _resolveNotes.notes,
    unresolved = _resolveNotes.unresolved;
  const velocityRange = notesToLoad.velocityRange;
  const groups = [];
  var _iterator3 = _createForOfIteratorHelper(preset.groups),
    _step3;
  try {
    for (_iterator3.s(); !(_step3 = _iterator3.n()).done;) {
      const group = _step3.value;
      const _ref = (_a = group.keyRange) != null ? _a : [0, 127],
        _ref2 = _slicedToArray(_ref, 2),
        groupKeyLow = _ref2[0],
        groupKeyHigh = _ref2[1];
      const regions = group.regions.filter(region => {
        if (velocityRange && !(overlaps(velocityRange, group.velRange) && overlaps(velocityRange, region.velRange))) {
          return false;
        }
        if (!midis) return true;
        const _regionKeyRange = regionKeyRange(region),
          _regionKeyRange2 = _slicedToArray(_regionKeyRange, 2),
          regionKeyLow = _regionKeyRange2[0],
          regionKeyHigh = _regionKeyRange2[1];
        const keyLow = Math.max(groupKeyLow, regionKeyLow);
        const keyHigh = Math.min(groupKeyHigh, regionKeyHigh);
        return midis.some(midi => midi >= keyLow && midi <= keyHigh);
      });
      if (regions.length > 0) groups.push(__spreadProps(__spreadValues({}, group), {
        regions
      }));
    }
  } catch (err) {
    _iterator3.e(err);
  } finally {
    _iterator3.f();
  }
  return {
    preset: __spreadProps(__spreadValues({}, preset), {
      groups
    }),
    filtered: true,
    unresolved
  };
}
function findNearestKey(midi, isPlayable) {
  for (let distance = 1; distance < 128; distance++) {
    const lower = midi - distance;
    const upper = midi + distance;
    if (lower >= 0 && lower <= 127 && isPlayable(lower)) return lower;
    if (upper >= 0 && upper <= 127 && isPlayable(upper)) return upper;
  }
  return void 0;
}
function resolveNotes(notes, aliases) {
  var _a;
  if (!notes) return {
    notes: void 0,
    unresolved: []
  };
  const resolved = [];
  const unresolved = [];
  var _iterator4 = _createForOfIteratorHelper(notes),
    _step4;
  try {
    for (_iterator4.s(); !(_step4 = _iterator4.n()).done;) {
      const note = _step4.value;
      const midi = (_a = toMidi(note)) != null ? _a : aliases == null ? void 0 : aliases[String(note)];
      if (midi !== void 0 && Number.isInteger(midi) && midi >= 0 && midi <= 127) {
        resolved.push(midi);
      } else {
        unresolved.push(note);
      }
    }
  } catch (err) {
    _iterator4.e(err);
  } finally {
    _iterator4.f();
  }
  return {
    notes: resolved,
    unresolved
  };
}
function regionKeyRange(region) {
  var _a;
  if (region.key !== void 0) return [region.key, region.key];
  return (_a = region.keyRange) != null ? _a : [0, 127];
}
function overlaps(_ref3, range) {
  let _ref4 = _slicedToArray(_ref3, 2),
    low = _ref4[0],
    high = _ref4[1];
  if (!range) return true;
  return low <= range[1] && high >= range[0];
}
var PARAM_DEFAULTS = {
  volume: 0,
  pan: 0,
  tune: 0,
  detune: 0,
  ampDelay: 0,
  ampAttack: 0,
  ampHold: 0,
  ampDecay: 0,
  ampSustain: 1,
  ampRelease: 0.3,
  lpfCutoffHz: 2e4,
  lpfQ: 1,
  modLfoToPitch: 0,
  modLfoToFilterFc: 0,
  modLfoToVolume: 0,
  modLfoRateHz: 8.176,
  modLfoDelay: 0,
  vibLfoToPitch: 0,
  vibLfoRateHz: 8.176,
  vibLfoDelay: 0,
  modEnvToPitch: 0,
  modEnvToFilterFc: 0,
  modEnvDelay: 0,
  modEnvAttack: 0,
  modEnvHold: 0,
  modEnvDecay: 0,
  modEnvSustain: 1,
  modEnvRelease: 0,
  offset: 0,
  loop: false,
  loopStart: 0,
  loopEnd: 0,
  reverse: false
};
var PLAYBACK_KEYS = Object.keys(PARAM_DEFAULTS);
function pickPlaybackParams(obj) {
  const result = {};
  for (var _i2 = 0, _PLAYBACK_KEYS = PLAYBACK_KEYS; _i2 < _PLAYBACK_KEYS.length; _i2++) {
    const key = _PLAYBACK_KEYS[_i2];
    const value = obj[key];
    if (value !== void 0) result[key] = value;
  }
  return result;
}
function resolveParams(defaults, group, region, midi, velocity, overrides) {
  var _a, _b, _c, _d, _e, _f;
  const merged = __spreadValues(__spreadValues(__spreadValues(__spreadValues({}, PARAM_DEFAULTS), defaults), pickPlaybackParams(group)), pickPlaybackParams(region));
  const pitch = (_b = (_a = region.pitch) != null ? _a : region.key) != null ? _b : midi;
  const semitones = midi - pitch;
  let detune = (semitones + merged.tune) * 100 + merged.detune;
  if ((overrides == null ? void 0 : overrides.detune) !== void 0) detune += overrides.detune;
  return {
    detune,
    velocity,
    volume: merged.volume,
    pan: merged.pan,
    ampDelay: merged.ampDelay,
    ampAttack: merged.ampAttack,
    ampHold: merged.ampHold,
    ampDecay: merged.ampDecay,
    ampSustain: merged.ampSustain,
    ampRelease: (_c = overrides == null ? void 0 : overrides.ampRelease) != null ? _c : merged.ampRelease,
    lpfCutoffHz: (_d = overrides == null ? void 0 : overrides.lpfCutoffHz) != null ? _d : merged.lpfCutoffHz,
    lpfQ: merged.lpfQ,
    modLfoToPitch: merged.modLfoToPitch,
    modLfoToFilterFc: merged.modLfoToFilterFc,
    modLfoToVolume: merged.modLfoToVolume,
    modLfoRateHz: merged.modLfoRateHz,
    modLfoDelay: merged.modLfoDelay,
    vibLfoToPitch: merged.vibLfoToPitch,
    vibLfoRateHz: merged.vibLfoRateHz,
    vibLfoDelay: merged.vibLfoDelay,
    modEnvToPitch: merged.modEnvToPitch,
    modEnvToFilterFc: merged.modEnvToFilterFc,
    modEnvDelay: merged.modEnvDelay,
    modEnvAttack: merged.modEnvAttack,
    modEnvHold: merged.modEnvHold,
    modEnvDecay: merged.modEnvDecay,
    modEnvSustain: merged.modEnvSustain,
    modEnvRelease: merged.modEnvRelease,
    offset: merged.offset,
    loop: (_e = overrides == null ? void 0 : overrides.loop) != null ? _e : merged.loop,
    loopStart: merged.loopStart,
    loopEnd: merged.loopEnd,
    loopAuto: region.loopAuto,
    reverse: (_f = overrides == null ? void 0 : overrides.reverse) != null ? _f : merged.reverse
  };
}
function processRegion(region) {
  var _a, _b, _c, _d, _e;
  let keyLow;
  let keyHigh;
  let pitch;
  if (region.key !== void 0) {
    keyLow = keyHigh = region.key;
    pitch = region.key;
  } else if (region.keyRange) {
    var _region$keyRange = _slicedToArray(region.keyRange, 2);
    keyLow = _region$keyRange[0];
    keyHigh = _region$keyRange[1];
    pitch = region.pitch;
  } else {
    keyLow = 0;
    keyHigh = 127;
    pitch = region.pitch;
  }
  return {
    keyLow,
    keyHigh,
    pitch,
    velLow: (_b = (_a = region.velRange) == null ? void 0 : _a[0]) != null ? _b : 0,
    velHigh: (_d = (_c = region.velRange) == null ? void 0 : _c[1]) != null ? _d : 127,
    ccRange: region.ccRange,
    seqPosition: (_e = region.seqPosition) != null ? _e : 1,
    group: region.group,
    offBy: region.offBy,
    sample: region.sample,
    ref: region
  };
}
function processGroup(group) {
  var _a, _b, _c, _d, _e, _f, _g, _h;
  return {
    keyLow: (_b = (_a = group.keyRange) == null ? void 0 : _a[0]) != null ? _b : 0,
    keyHigh: (_d = (_c = group.keyRange) == null ? void 0 : _c[1]) != null ? _d : 127,
    velLow: (_f = (_e = group.velRange) == null ? void 0 : _e[0]) != null ? _f : 0,
    velHigh: (_h = (_g = group.velRange) == null ? void 0 : _g[1]) != null ? _h : 127,
    ccRange: group.ccRange,
    seqLength: group.seqLength,
    group: group.group,
    offBy: group.offBy,
    regions: group.regions.map(processRegion),
    ref: group
  };
}
function matchesCc(ccState, ccRange) {
  var _a;
  if (!ccRange) return true;
  for (var _i3 = 0, _Object$entries = Object.entries(ccRange); _i3 < _Object$entries.length; _i3++) {
    const _Object$entries$_i = _slicedToArray(_Object$entries[_i3], 2),
      ccStr = _Object$entries$_i[0],
      _Object$entries$_i$ = _slicedToArray(_Object$entries$_i[1], 2),
      low = _Object$entries$_i$[0],
      high = _Object$entries$_i$[1];
    const cc = parseInt(ccStr, 10);
    const value = (_a = ccState.get(cc)) != null ? _a : 0;
    if (value < low || value > high) return false;
  }
  return true;
}
var _groups, _seqCounters;
var RegionMatcher = class {
  constructor(json) {
    __privateAdd(this, _groups);
    __privateAdd(this, _seqCounters);
    __privateSet(this, _groups, json.groups.map(processGroup));
    __privateSet(this, _seqCounters, new Map());
  }
  hasMatch(midi, velocity, ccState) {
    return __privateGet(this, _groups).some(group => midi >= group.keyLow && midi <= group.keyHigh && velocity >= group.velLow && velocity <= group.velHigh && matchesCc(ccState, group.ccRange) && group.regions.some(region => midi >= region.keyLow && midi <= region.keyHigh && velocity >= region.velLow && velocity <= region.velHigh && matchesCc(ccState, region.ccRange)));
  }
  match(midi, velocity, ccState) {
    var _a, _b, _c, _d;
    const results = [];
    for (let gi = 0; gi < __privateGet(this, _groups).length; gi++) {
      const group = __privateGet(this, _groups)[gi];
      if (midi < group.keyLow || midi > group.keyHigh) continue;
      if (velocity < group.velLow || velocity > group.velHigh) continue;
      if (!matchesCc(ccState, group.ccRange)) continue;
      const counter = (_a = __privateGet(this, _seqCounters).get(gi)) != null ? _a : 0;
      var _iterator5 = _createForOfIteratorHelper(group.regions),
        _step5;
      try {
        for (_iterator5.s(); !(_step5 = _iterator5.n()).done;) {
          const region = _step5.value;
          if (midi < region.keyLow || midi > region.keyHigh) continue;
          if (velocity < region.velLow || velocity > region.velHigh) continue;
          if (!matchesCc(ccState, region.ccRange)) continue;
          if (group.seqLength !== void 0) {
            const seqPos = region.seqPosition - 1;
            if (counter % group.seqLength !== seqPos) continue;
          }
          results.push({
            sample: region.sample,
            pitch: (_b = region.pitch) != null ? _b : midi,
            group: (_c = region.group) != null ? _c : group.group,
            offBy: (_d = region.offBy) != null ? _d : group.offBy,
            groupRef: group.ref,
            regionRef: region.ref
          });
        }
      } catch (err) {
        _iterator5.e(err);
      } finally {
        _iterator5.f();
      }
      if (group.seqLength !== void 0) {
        __privateGet(this, _seqCounters).set(gi, counter + 1);
      }
    }
    return results;
  }
};
_groups = new WeakMap();
_seqCounters = new WeakMap();
function loadAudioBuffer(context, url, storage) {
  return __async(this, null, function* () {
    url = url.replace(/#/g, "%23").replace(/ /g, "%20").replace(/([^:]\/)\/+/g, "$1");
    const response = yield storage.fetch(url);
    if (response.status !== 200) {
      console.warn("Error loading buffer. Invalid status: ", response.status, url);
      return;
    }
    try {
      const audioData = yield response.arrayBuffer();
      const buffer = yield context.decodeAudioData(audioData);
      return buffer;
    } catch (error) {
      console.warn("Error loading buffer", error, url);
    }
  });
}
function isSafari() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  return ua.includes("Safari") && !ua.includes("Chrome") && !ua.includes("Chromium");
}
function findFirstSupportedFormat(formats) {
  if (typeof document === "undefined") return null;
  const skipOgg = isSafari();
  const audio = document.createElement("audio");
  for (let i = 0; i < formats.length; i++) {
    const format = formats[i];
    if (skipOgg && format === "ogg") {
      continue;
    }
    const canPlay = audio.canPlayType(`audio/${format}`);
    if (canPlay === "probably" || canPlay === "maybe") {
      return format;
    }
    if (format === "m4a") {
      const canPlay2 = audio.canPlayType(`audio/aac`);
      if (canPlay2 === "probably" || canPlay2 === "maybe") {
        return format;
      }
    }
  }
  return null;
}
var _context, _storage, _cache2;
var SampleLoaderImpl = class {
  constructor(context, options) {
    __privateAdd(this, _context);
    __privateAdd(this, _storage);
    __privateAdd(this, _cache2, new Map());
    var _a;
    __privateSet(this, _context, context);
    __privateSet(this, _storage, (_a = options == null ? void 0 : options.storage) != null ? _a : HttpStorage);
  }
  load(json, onProgressOrOptions) {
    return __async(this, null, function* () {
      var _a, _b;
      const preloaded = typeof onProgressOrOptions === "object" ? onProgressOrOptions.buffers : void 0;
      const onProgress = typeof onProgressOrOptions === "function" ? onProgressOrOptions : onProgressOrOptions == null ? void 0 : onProgressOrOptions.onProgress;
      const format = (_b = (_a = findFirstSupportedFormat(json.samples.formats)) != null ? _a : json.samples.formats[0]) != null ? _b : "ogg";
      const base = json.samples.baseUrl.replace(/\/$/, "");
      const names = collectSampleNames(json);
      const total = names.length;
      let loaded = 0;
      const result = new Map();
      yield Promise.all(names.map(name => __async(this, null, function* () {
        var _a2, _b2;
        const pre = preloaded == null ? void 0 : preloaded.get(name);
        if (pre) {
          result.set(name, pre);
          loaded++;
          onProgress == null ? void 0 : onProgress(loaded, total);
          return;
        }
        const path = (_b2 = (_a2 = json.samples.map) == null ? void 0 : _a2[name]) != null ? _b2 : name;
        const url = `${base}/${path}.${format}`;
        let buffer = __privateGet(this, _cache2).get(url);
        if (!buffer) {
          const fetched = yield loadAudioBuffer(__privateGet(this, _context), url, __privateGet(this, _storage));
          if (fetched) {
            buffer = fetched;
            __privateGet(this, _cache2).set(url, buffer);
          }
        }
        if (buffer) result.set(name, buffer);
        loaded++;
        onProgress == null ? void 0 : onProgress(loaded, total);
      })));
      return result;
    });
  }
};
_context = new WeakMap();
_storage = new WeakMap();
_cache2 = new WeakMap();
function collectSampleNames(json) {
  const seen = new Set();
  var _iterator6 = _createForOfIteratorHelper(json.groups),
    _step6;
  try {
    for (_iterator6.s(); !(_step6 = _iterator6.n()).done;) {
      const group = _step6.value;
      var _iterator7 = _createForOfIteratorHelper(group.regions),
        _step7;
      try {
        for (_iterator7.s(); !(_step7 = _iterator7.n()).done;) {
          const region = _step7.value;
          seen.add(region.sample);
        }
      } catch (err) {
        _iterator7.e(err);
      } finally {
        _iterator7.f();
      }
    }
  } catch (err) {
    _iterator6.e(err);
  } finally {
    _iterator6.f();
  }
  return [...seen];
}
var SampleLoader = exports.SampleLoader = asConstructable(SampleLoaderImpl);
var _items;
var SortedQueue = class {
  constructor(compare) {
    this.compare = compare;
    __privateAdd(this, _items, []);
  }
  push(item) {
    const len = __privateGet(this, _items).length;
    let left = 0;
    let right = len - 1;
    let index = len;
    while (left <= right) {
      const mid = Math.floor((left + right) / 2);
      if (this.compare(item, __privateGet(this, _items)[mid]) < 0) {
        index = mid;
        right = mid - 1;
      } else {
        left = mid + 1;
      }
    }
    __privateGet(this, _items).splice(index, 0, item);
  }
  pop() {
    return __privateGet(this, _items).shift();
  }
  peek() {
    return __privateGet(this, _items)[0];
  }
  removeAll(predicate) {
    const len = __privateGet(this, _items).length;
    __privateSet(this, _items, __privateGet(this, _items).filter(item => !predicate(item)));
    return __privateGet(this, _items).length !== len;
  }
  clear() {
    __privateSet(this, _items, []);
  }
  size() {
    return __privateGet(this, _items).length;
  }
};
_items = new WeakMap();
var LOOKAHEAD_MS_DEFAULT = 200;
var INTERVAL_MS_DEFAULT = 50;
var _context2, _lookaheadSec, _intervalMs, _queue, _intervalId, _SchedulerImpl_instances, ensureRunning_fn;
var SchedulerImpl = class {
  constructor(context, options) {
    __privateAdd(this, _SchedulerImpl_instances);
    __privateAdd(this, _context2);
    __privateAdd(this, _lookaheadSec);
    __privateAdd(this, _intervalMs);
    __privateAdd(this, _queue);
    __privateAdd(this, _intervalId);
    var _a, _b;
    __privateSet(this, _context2, context);
    __privateSet(this, _lookaheadSec, ((_a = options == null ? void 0 : options.lookaheadMs) != null ? _a : LOOKAHEAD_MS_DEFAULT) / 1e3);
    __privateSet(this, _intervalMs, (_b = options == null ? void 0 : options.intervalMs) != null ? _b : INTERVAL_MS_DEFAULT);
    __privateSet(this, _queue, new SortedQueue((a, b) => a.time - b.time));
  }
  schedule(event, callback) {
    var _a;
    const now = __privateGet(this, _context2).currentTime;
    const time = (_a = getEventTime(event)) != null ? _a : now;
    if (time <= now + __privateGet(this, _lookaheadSec)) {
      callback(event);
      return noOp;
    }
    const item = {
      time,
      event,
      callback
    };
    __privateGet(this, _queue).push(item);
    __privateMethod(this, _SchedulerImpl_instances, ensureRunning_fn).call(this);
    return () => {
      __privateGet(this, _queue).removeAll(q => q === item);
    };
  }
  stop() {
    __privateGet(this, _queue).clear();
    if (__privateGet(this, _intervalId) !== void 0) {
      clearInterval(__privateGet(this, _intervalId));
      __privateSet(this, _intervalId, void 0);
    }
  }
};
_context2 = new WeakMap();
_lookaheadSec = new WeakMap();
_intervalMs = new WeakMap();
_queue = new WeakMap();
_intervalId = new WeakMap();
_SchedulerImpl_instances = new WeakSet();
ensureRunning_fn = function () {
  if (__privateGet(this, _intervalId) !== void 0) return;
  __privateSet(this, _intervalId, setInterval(() => {
    const dispatchBefore = __privateGet(this, _context2).currentTime + __privateGet(this, _lookaheadSec);
    while (__privateGet(this, _queue).size() > 0 && __privateGet(this, _queue).peek().time <= dispatchBefore) {
      const item = __privateGet(this, _queue).pop();
      item.callback(item.event);
    }
    if (__privateGet(this, _queue).size() === 0) {
      clearInterval(__privateGet(this, _intervalId));
      __privateSet(this, _intervalId, void 0);
    }
  }, __privateGet(this, _intervalMs)));
};
function getEventTime(event) {
  return typeof event === "object" ? event.time : void 0;
}
var noOp = () => {};
var Scheduler = exports.Scheduler = asConstructable(SchedulerImpl);
function computeAdsrTimes(startAt, params) {
  const delayEnd = startAt + params.delay;
  const attackEnd = delayEnd + params.attack;
  const holdEnd = attackEnd + params.hold;
  const decayToSustainSeconds = params.decay * (1 - params.sustain);
  const decayEnd = holdEnd + decayToSustainSeconds;
  return {
    delayEnd,
    attackEnd,
    holdEnd,
    decayEnd,
    sustainLevel: params.sustain
  };
}
function hasAdsrShape(startAt, times) {
  return times.delayEnd > startAt || times.attackEnd > times.delayEnd || times.holdEnd > times.attackEnd || times.sustainLevel !== 1;
}
var IDENTITY = {
  toValue: v => v,
  ramp: "linear"
};
function rampTo(param, mapping, value, time) {
  if (mapping.ramp === "exponential") {
    param.exponentialRampToValueAtTime(value, time);
  } else {
    param.linearRampToValueAtTime(value, time);
  }
}
function scheduleAdsr(param, startAt, times) {
  let mapping = arguments.length > 3 && arguments[3] !== undefined ? arguments[3] : IDENTITY;
  const v = mapping.toValue;
  param.setValueAtTime(v(0), startAt);
  param.setValueAtTime(v(0), times.delayEnd);
  rampTo(param, mapping, v(1), times.attackEnd);
  param.setValueAtTime(v(1), times.holdEnd);
  rampTo(param, mapping, v(times.sustainLevel), times.decayEnd);
}
function adsrValueAt(times, t) {
  if (t <= times.delayEnd) return 0;
  if (t <= times.attackEnd) {
    return times.attackEnd > times.delayEnd ? (t - times.delayEnd) / (times.attackEnd - times.delayEnd) : 1;
  }
  if (t <= times.holdEnd) return 1;
  if (t <= times.decayEnd) {
    return times.decayEnd > times.holdEnd ? 1 + (times.sustainLevel - 1) * ((t - times.holdEnd) / (times.decayEnd - times.holdEnd)) : times.sustainLevel;
  }
  return times.sustainLevel;
}
function scheduleAdsrRelease(param, times, t, releaseSeconds) {
  let mapping = arguments.length > 4 && arguments[4] !== undefined ? arguments[4] : IDENTITY;
  const valueAtT = mapping.toValue(adsrValueAt(times, t));
  const stopAt = t + releaseSeconds;
  param.cancelScheduledValues(t);
  rampTo(param, mapping, valueAtT, t);
  rampTo(param, mapping, mapping.toValue(0), stopAt);
  return stopAt;
}
var _context3, _source, _envelope, _startAt, _releaseAt, _ampEnvTimes, _ampRelease, _releaseLevel, _lfoOscillators, _modDepths, _modEnv, _state, _endedCallbacks, _Voice_instances, createLfo_fn, connectModDepth_fn, ampLevelAt_fn;
var Voice = class {
  constructor(context, buffer, params, destination, stopId, group, startTime) {
    __privateAdd(this, _Voice_instances);
    __privateAdd(this, _context3);
    __privateAdd(this, _source);
    __privateAdd(this, _envelope);
    __privateAdd(this, _startAt);
    __privateAdd(this, _releaseAt);
    __privateAdd(this, _ampEnvTimes);
    __privateAdd(this, _ampRelease);
    __privateAdd(this, _releaseLevel, 0);
    __privateAdd(this, _lfoOscillators, []);
    __privateAdd(this, _modDepths, []);
    __privateAdd(this, _modEnv);
    __privateAdd(this, _state, "playing");
    __privateAdd(this, _endedCallbacks, []);
    __privateSet(this, _context3, context);
    this.stopId = stopId;
    this.group = group;
    __privateSet(this, _ampRelease, params.ampRelease);
    const startAt = startTime != null ? startTime : context.currentTime;
    __privateSet(this, _startAt, startAt);
    const ampEnvTimes = computeAdsrTimes(startAt, {
      delay: params.ampDelay,
      attack: params.ampAttack,
      hold: params.ampHold,
      decay: params.ampDecay,
      sustain: params.ampSustain
    });
    __privateSet(this, _ampEnvTimes, ampEnvTimes);
    const source = context.createBufferSource();
    source.buffer = buffer;
    const cents = params.detune;
    if (source.detune) {
      source.detune.value = cents;
    } else {
      source.playbackRate.value = Math.pow(2, cents / 1200);
    }
    if (params.loopAuto) {
      source.loop = true;
      source.loopStart = buffer.duration * params.loopAuto.startRatio;
      source.loopEnd = buffer.duration * params.loopAuto.endRatio;
    } else if (params.loop) {
      source.loop = true;
      source.loopStart = params.loopStart;
      source.loopEnd = params.loopEnd || buffer.duration;
    }
    let lpf;
    if (params.lpfCutoffHz < 2e4 || params.modLfoToFilterFc !== 0 || params.modEnvToFilterFc !== 0) {
      lpf = context.createBiquadFilter();
      lpf.type = "lowpass";
      lpf.frequency.value = params.lpfCutoffHz;
      lpf.Q.value = params.lpfQ;
    }
    const gain = context.createGain();
    gain.gain.value = midiVelToGain(params.velocity) * dbToGain(params.volume);
    let panner;
    if (params.pan !== 0) {
      panner = context.createStereoPanner();
      panner.pan.value = params.pan;
    }
    if (source.detune && params.modLfoToPitch !== 0 || lpf && params.modLfoToFilterFc !== 0 || params.modLfoToVolume !== 0) {
      const modLfo = __privateMethod(this, _Voice_instances, createLfo_fn).call(this, context, startAt, params.modLfoRateHz, params.modLfoDelay);
      if (source.detune) {
        __privateMethod(this, _Voice_instances, connectModDepth_fn).call(this, context, modLfo, source.detune, params.modLfoToPitch);
      }
      if (lpf) {
        const filterDepthHz = clampDepth(params.lpfCutoffHz * (Math.LN2 / 1200) * params.modLfoToFilterFc, params.lpfCutoffHz);
        __privateMethod(this, _Voice_instances, connectModDepth_fn).call(this, context, modLfo, lpf.frequency, filterDepthHz);
      }
      const volumeDepthLinear = clampDepth(gain.gain.value * (Math.LN10 / 200) * params.modLfoToVolume, gain.gain.value);
      __privateMethod(this, _Voice_instances, connectModDepth_fn).call(this, context, modLfo, gain.gain, volumeDepthLinear);
    }
    if (source.detune && params.vibLfoToPitch !== 0) {
      const vibLfo = __privateMethod(this, _Voice_instances, createLfo_fn).call(this, context, startAt, params.vibLfoRateHz, params.vibLfoDelay);
      __privateMethod(this, _Voice_instances, connectModDepth_fn).call(this, context, vibLfo, source.detune, params.vibLfoToPitch);
    }
    const modEnvTargets = [];
    if (source.detune && params.modEnvToPitch !== 0) {
      modEnvTargets.push({
        param: source.detune,
        mapping: {
          toValue: env => cents + params.modEnvToPitch * env,
          ramp: "linear"
        }
      });
    }
    if (lpf && params.modEnvToFilterFc !== 0) {
      const nyquist = context.sampleRate / 2;
      modEnvTargets.push({
        param: lpf.frequency,
        mapping: {
          toValue: env => Math.min(nyquist, Math.max(1, params.lpfCutoffHz * Math.pow(2, params.modEnvToFilterFc * env / 1200))),
          ramp: "exponential"
        }
      });
    }
    if (modEnvTargets.length > 0) {
      const modEnvTimes = computeAdsrTimes(startAt, {
        delay: params.modEnvDelay,
        attack: params.modEnvAttack,
        hold: params.modEnvHold,
        decay: params.modEnvDecay,
        sustain: params.modEnvSustain
      });
      const shaped = hasAdsrShape(startAt, modEnvTimes);
      var _iterator8 = _createForOfIteratorHelper(modEnvTargets),
        _step8;
      try {
        for (_iterator8.s(); !(_step8 = _iterator8.n()).done;) {
          const _step8$value = _step8.value,
            param = _step8$value.param,
            mapping = _step8$value.mapping;
          if (shaped) {
            scheduleAdsr(param, startAt, modEnvTimes, mapping);
          } else {
            param.value = mapping.toValue(1);
          }
        }
      } catch (err) {
        _iterator8.e(err);
      } finally {
        _iterator8.f();
      }
      __privateSet(this, _modEnv, {
        targets: modEnvTargets,
        times: modEnvTimes,
        release: params.modEnvRelease
      });
    }
    const envelope = context.createGain();
    if (hasAdsrShape(startAt, ampEnvTimes)) {
      scheduleAdsr(envelope.gain, startAt, ampEnvTimes);
    } else {
      envelope.gain.value = 1;
    }
    if (lpf) {
      source.connect(lpf);
      lpf.connect(gain);
    } else {
      source.connect(gain);
    }
    if (panner) {
      gain.connect(panner);
      panner.connect(envelope);
    } else {
      gain.connect(envelope);
    }
    envelope.connect(destination);
    let offsetSec = 0;
    if (params.offset > 0) {
      offsetSec = params.reverse ? buffer.duration - params.offset : params.offset;
    }
    source.start(startAt, offsetSec);
    __privateSet(this, _source, source);
    __privateSet(this, _envelope, envelope);
    source.onended = () => {
      __privateSet(this, _state, "stopped");
      envelope.disconnect();
      panner == null ? void 0 : panner.disconnect();
      gain.disconnect();
      lpf == null ? void 0 : lpf.disconnect();
      source.disconnect();
      __privateGet(this, _lfoOscillators).forEach(osc => {
        osc.stop();
        osc.disconnect();
      });
      __privateGet(this, _modDepths).forEach(depth => depth.disconnect());
      var _iterator9 = _createForOfIteratorHelper(__privateGet(this, _endedCallbacks)),
        _step9;
      try {
        for (_iterator9.s(); !(_step9 = _iterator9.n()).done;) {
          const cb = _step9.value;
          cb();
        }
      } catch (err) {
        _iterator9.e(err);
      } finally {
        _iterator9.f();
      }
      __privateSet(this, _endedCallbacks, []);
    };
  }
  stop(time) {
    if (__privateGet(this, _state) === "stopped") return;
    const t = time != null ? time : __privateGet(this, _context3).currentTime;
    if (__privateGet(this, _releaseAt) !== void 0 && t >= __privateGet(this, _releaseAt)) return;
    __privateSet(this, _state, "stopping");
    __privateSet(this, _releaseAt, t);
    if (t <= __privateGet(this, _startAt)) {
      __privateGet(this, _source).stop(t);
      __privateGet(this, _envelope).gain.cancelScheduledValues(t);
      __privateGet(this, _lfoOscillators).forEach(osc => osc.stop(t));
    } else {
      __privateSet(this, _releaseLevel, adsrValueAt(__privateGet(this, _ampEnvTimes), t));
      const stopAt = scheduleAdsrRelease(__privateGet(this, _envelope).gain, __privateGet(this, _ampEnvTimes), t, __privateGet(this, _ampRelease));
      __privateGet(this, _source).stop(stopAt);
      __privateGet(this, _lfoOscillators).forEach(osc => osc.stop(stopAt));
      if (__privateGet(this, _modEnv)) {
        const _privateGet = __privateGet(this, _modEnv),
          targets = _privateGet.targets,
          times = _privateGet.times,
          release = _privateGet.release;
        var _iterator0 = _createForOfIteratorHelper(targets),
          _step0;
        try {
          for (_iterator0.s(); !(_step0 = _iterator0.n()).done;) {
            const _step0$value = _step0.value,
              param = _step0$value.param,
              mapping = _step0$value.mapping;
            scheduleAdsrRelease(param, times, t, release, mapping);
          }
        } catch (err) {
          _iterator0.e(err);
        } finally {
          _iterator0.f();
        }
      }
    }
  }
  steal(time) {
    let fade = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 0.01;
    if (__privateGet(this, _state) === "stopped") return;
    if (this.endTime <= time + fade) return;
    if (time <= __privateGet(this, _startAt)) return this.stop(time);
    const level = __privateMethod(this, _Voice_instances, ampLevelAt_fn).call(this, time);
    __privateSet(this, _state, "stopping");
    __privateSet(this, _releaseAt, time);
    __privateSet(this, _releaseLevel, level);
    __privateSet(this, _ampRelease, fade);
    const stopAt = time + fade;
    __privateGet(this, _envelope).gain.cancelScheduledValues(time);
    __privateGet(this, _envelope).gain.linearRampToValueAtTime(level, time);
    __privateGet(this, _envelope).gain.linearRampToValueAtTime(0, stopAt);
    __privateGet(this, _source).stop(stopAt);
    __privateGet(this, _lfoOscillators).forEach(osc => osc.stop(stopAt));
  }
  onEnded(cb) {
    if (__privateGet(this, _state) === "stopped") {
      cb();
    } else {
      __privateGet(this, _endedCallbacks).push(cb);
    }
  }
  get startTime() {
    return __privateGet(this, _startAt);
  }
  get endTime() {
    if (__privateGet(this, _releaseAt) === void 0) return Infinity;
    if (__privateGet(this, _releaseAt) <= __privateGet(this, _startAt)) return __privateGet(this, _startAt);
    return __privateGet(this, _releaseAt) + __privateGet(this, _ampRelease);
  }
  get isReleasing() {
    return __privateGet(this, _releaseAt) !== void 0;
  }
  get isActive() {
    return __privateGet(this, _state) !== "stopped";
  }
};
_context3 = new WeakMap();
_source = new WeakMap();
_envelope = new WeakMap();
_startAt = new WeakMap();
_releaseAt = new WeakMap();
_ampEnvTimes = new WeakMap();
_ampRelease = new WeakMap();
_releaseLevel = new WeakMap();
_lfoOscillators = new WeakMap();
_modDepths = new WeakMap();
_modEnv = new WeakMap();
_state = new WeakMap();
_endedCallbacks = new WeakMap();
_Voice_instances = new WeakSet();
createLfo_fn = function (context, startAt, rateHz, delaySec) {
  const osc = context.createOscillator();
  osc.type = "sine";
  osc.frequency.value = rateHz;
  osc.start(startAt + delaySec);
  __privateGet(this, _lfoOscillators).push(osc);
  return osc;
};
connectModDepth_fn = function (context, source, target, depth) {
  if (depth === 0) return;
  const depthGain = context.createGain();
  depthGain.gain.value = depth;
  source.connect(depthGain);
  depthGain.connect(target);
  __privateGet(this, _modDepths).push(depthGain);
};
ampLevelAt_fn = function (t) {
  const releaseAt = __privateGet(this, _releaseAt);
  if (releaseAt === void 0 || t <= releaseAt) {
    return adsrValueAt(__privateGet(this, _ampEnvTimes), t);
  }
  const elapsed = t - releaseAt;
  if (elapsed >= __privateGet(this, _ampRelease)) return 0;
  return __privateGet(this, _releaseLevel) * (1 - elapsed / __privateGet(this, _ampRelease));
};
function clampDepth(depth, max) {
  return Math.max(-max, Math.min(max, depth));
}
var _voices, _byStopId, _byGroup, _maxVoices, _VoiceManager_instances, enforceCap_fn, remove_fn;
var VoiceManager = class {
  constructor(maxVoices) {
    __privateAdd(this, _VoiceManager_instances);
    __privateAdd(this, _voices, new Set());
    __privateAdd(this, _byStopId, new Map());
    __privateAdd(this, _byGroup, new Map());
    __privateAdd(this, _maxVoices);
    const cap = Math.floor(maxVoices != null ? maxVoices : NaN);
    __privateSet(this, _maxVoices, cap >= 1 ? cap : Infinity);
  }
  add(voice) {
    __privateGet(this, _voices).add(voice);
    getOrCreate(__privateGet(this, _byStopId), voice.stopId).add(voice);
    if (voice.group !== void 0) {
      getOrCreate(__privateGet(this, _byGroup), voice.group).add(voice);
    }
    voice.onEnded(() => __privateMethod(this, _VoiceManager_instances, remove_fn).call(this, voice));
    __privateMethod(this, _VoiceManager_instances, enforceCap_fn).call(this, voice);
  }
  stopAll(time) {
    for (var _i4 = 0, _arr = [...__privateGet(this, _voices)]; _i4 < _arr.length; _i4++) {
      const voice = _arr[_i4];
      voice.stop(time);
    }
  }
  stopById(stopId, time) {
    const voices = __privateGet(this, _byStopId).get(stopId);
    if (!voices) return;
    for (var _i5 = 0, _arr2 = [...voices]; _i5 < _arr2.length; _i5++) {
      const voice = _arr2[_i5];
      voice.stop(time);
    }
  }
  stopGroup(group, time) {
    const voices = __privateGet(this, _byGroup).get(group);
    if (!voices) return;
    for (var _i6 = 0, _arr3 = [...voices]; _i6 < _arr3.length; _i6++) {
      const voice = _arr3[_i6];
      voice.stop(time);
    }
  }
  get activeCount() {
    return __privateGet(this, _voices).size;
  }
};
_voices = new WeakMap();
_byStopId = new WeakMap();
_byGroup = new WeakMap();
_maxVoices = new WeakMap();
_VoiceManager_instances = new WeakSet();
enforceCap_fn = function (newest) {
  if (__privateGet(this, _maxVoices) === Infinity) return;
  if (newest.endTime <= newest.startTime) return;
  const overlapping = [...__privateGet(this, _voices)].filter(v => v.endTime > v.startTime && v.startTime < newest.endTime && v.endTime > newest.startTime);
  const checkAt = new Set([newest.startTime]);
  var _iterator1 = _createForOfIteratorHelper(overlapping),
    _step1;
  try {
    for (_iterator1.s(); !(_step1 = _iterator1.n()).done;) {
      const v = _step1.value;
      if (v.startTime > newest.startTime) checkAt.add(v.startTime);
    }
  } catch (err) {
    _iterator1.e(err);
  } finally {
    _iterator1.f();
  }
  const released = new Set();
  var _iterator10 = _createForOfIteratorHelper([...checkAt].sort((a, b) => a - b)),
    _step10;
  try {
    for (_iterator10.s(); !(_step10 = _iterator10.n()).done;) {
      const t = _step10.value;
      const sounding = overlapping.filter(v => !released.has(v) && v.startTime <= t && v.endTime > t);
      const older = sounding.filter(v => v.startTime < t).sort((a, b) => Number(b.isReleasing) - Number(a.isReleasing) || a.startTime - b.startTime);
      const sameStart = sounding.filter(v => v.startTime === t).reverse();
      const victims = [...older, ...sameStart];
      var _iterator11 = _createForOfIteratorHelper(victims.slice(0, Math.max(0, sounding.length - __privateGet(this, _maxVoices)))),
        _step11;
      try {
        for (_iterator11.s(); !(_step11 = _iterator11.n()).done;) {
          const victim = _step11.value;
          victim.steal(t);
          released.add(victim);
        }
      } catch (err) {
        _iterator11.e(err);
      } finally {
        _iterator11.f();
      }
    }
  } catch (err) {
    _iterator10.e(err);
  } finally {
    _iterator10.f();
  }
};
remove_fn = function (voice) {
  var _a, _b;
  __privateGet(this, _voices).delete(voice);
  (_a = __privateGet(this, _byStopId).get(voice.stopId)) == null ? void 0 : _a.delete(voice);
  if (voice.group !== void 0) {
    (_b = __privateGet(this, _byGroup).get(voice.group)) == null ? void 0 : _b.delete(voice);
  }
};
function getOrCreate(map, key) {
  let set = map.get(key);
  if (!set) {
    set = new Set();
    map.set(key, set);
  }
  return set;
}
function compose(a, b) {
  if (a && b) return e => {
    a(e);
    b(e);
  };
  return a != null ? a : b;
}
var EMPTY_JSON = {
  samples: {
    baseUrl: "",
    formats: []
  },
  groups: []
};
function isSmplrJson(x) {
  return typeof x === "object" && x !== null && "groups" in x && Array.isArray(x.groups);
}
var _loadProgress, _loadToken, _buffers, _reversedBuffers, _defaults, _defaultVelocity, _aliases, _notesToLoad, _fallback, _matcher, _voices2, _channel, _onLoadProgress, _onStart, _onEnded, _ccState, _disposed, _SmplrImpl_instances, assertNotDisposed_fn, getBuffer_fn, playNote_fn, filter_fn, normalizeNoteEvent_fn;
var SmplrImpl = class {
  constructor(context, jsonOrOptions, maybeOptions) {
    __privateAdd(this, _SmplrImpl_instances);
    __privateAdd(this, _loadProgress, {
      loaded: 0,
      total: 0
    });
    __privateAdd(this, _loadToken, 0);
    __privateAdd(this, _buffers, new Map());
    __privateAdd(this, _reversedBuffers, new Map());
    __privateAdd(this, _defaults);
    __privateAdd(this, _defaultVelocity);
    __privateAdd(this, _aliases);
    __privateAdd(this, _notesToLoad);
    __privateAdd(this, _fallback);
    __privateAdd(this, _matcher);
    __privateAdd(this, _voices2);
    __privateAdd(this, _channel);
    __privateAdd(this, _onLoadProgress);
    __privateAdd(this, _onStart);
    __privateAdd(this, _onEnded);
    __privateAdd(this, _ccState, new Map());
    __privateAdd(this, _disposed, false);
    var _a, _b, _c;
    const fullJson = isSmplrJson(jsonOrOptions) ? jsonOrOptions : void 0;
    const options = isSmplrJson(jsonOrOptions) ? maybeOptions : jsonOrOptions;
    this.context = context;
    __privateSet(this, _notesToLoad, options == null ? void 0 : options.notesToLoad);
    const json = fullJson && __privateMethod(this, _SmplrImpl_instances, filter_fn).call(this, fullJson, __privateGet(this, _notesToLoad));
    __privateSet(this, _defaults, json == null ? void 0 : json.defaults);
    __privateSet(this, _defaultVelocity, (_a = options == null ? void 0 : options.velocity) != null ? _a : 100);
    __privateSet(this, _onLoadProgress, options == null ? void 0 : options.onLoadProgress);
    __privateSet(this, _onStart, options == null ? void 0 : options.onStart);
    __privateSet(this, _onEnded, options == null ? void 0 : options.onEnded);
    if (json == null ? void 0 : json.aliases) {
      __privateSet(this, _aliases, new Map(Object.entries(json.aliases)));
    }
    __privateSet(this, _channel, new Channel(context, {
      destination: options == null ? void 0 : options.destination,
      volume: options == null ? void 0 : options.volume,
      volumeToGain: options == null ? void 0 : options.volumeToGain,
      pan: options == null ? void 0 : options.pan
    }));
    this.scheduler = (_b = options == null ? void 0 : options.scheduler) != null ? _b : Scheduler(context);
    __privateSet(this, _matcher, new RegionMatcher(json != null ? json : EMPTY_JSON));
    __privateSet(this, _voices2, new VoiceManager(options == null ? void 0 : options.maxVoices));
    this.loader = (_c = options == null ? void 0 : options.loader) != null ? _c : SampleLoader(context, {
      storage: options == null ? void 0 : options.storage
    });
    if (json) {
      this.ready = this.loader.load(json, {
        onProgress: (loaded, total) => {
          var _a2;
          __privateSet(this, _loadProgress, {
            loaded,
            total
          });
          (_a2 = __privateGet(this, _onLoadProgress)) == null ? void 0 : _a2.call(this, {
            loaded,
            total
          });
        }
      }).then(buffers => {
        __privateSet(this, _buffers, buffers);
      });
    } else {
      this.ready = Promise.resolve();
    }
  }
  get load() {
    return this.ready.then(() => this);
  }
  _setReady(p) {
    this.ready = p;
  }
  loadInstrument(fullJson, buffersOrOptions) {
    __privateMethod(this, _SmplrImpl_instances, assertNotDisposed_fn).call(this, "load an instrument");
    const token = ++__privateWrapper(this, _loadToken)._;
    const options = buffersOrOptions instanceof Map ? {
      buffers: buffersOrOptions
    } : buffersOrOptions;
    const buffers = options == null ? void 0 : options.buffers;
    const notesToLoad = options && "notesToLoad" in options ? options.notesToLoad : __privateGet(this, _notesToLoad);
    const _filterAndWarn = filterAndWarn(fullJson, notesToLoad),
      json = _filterAndWarn.preset,
      filtered = _filterAndWarn.filtered;
    return this.loader.load(json, {
      buffers,
      onProgress: (loaded, total) => {
        var _a;
        __privateSet(this, _loadProgress, {
          loaded,
          total
        });
        (_a = __privateGet(this, _onLoadProgress)) == null ? void 0 : _a.call(this, {
          loaded,
          total
        });
      }
    }).then(newBuffers => {
      if (token !== __privateGet(this, _loadToken)) return;
      __privateSet(this, _defaults, json.defaults);
      __privateSet(this, _aliases, json.aliases ? new Map(Object.entries(json.aliases)) : void 0);
      __privateSet(this, _matcher, new RegionMatcher(json));
      __privateSet(this, _fallback, filtered ? notesToLoad == null ? void 0 : notesToLoad.fallback : void 0);
      __privateSet(this, _reversedBuffers, new Map());
      __privateSet(this, _buffers, newBuffers);
    });
  }
  get loadProgress() {
    return __privateGet(this, _loadProgress);
  }
  get output() {
    return __privateGet(this, _channel);
  }
  setCC(cc, value) {
    __privateMethod(this, _SmplrImpl_instances, assertNotDisposed_fn).call(this, "set CC");
    __privateGet(this, _ccState).set(cc, value);
  }
  getCC(cc) {
    var _a;
    __privateMethod(this, _SmplrImpl_instances, assertNotDisposed_fn).call(this, "read CC");
    return (_a = __privateGet(this, _ccState).get(cc)) != null ? _a : 0;
  }
  setDetune(cents) {
    __privateMethod(this, _SmplrImpl_instances, assertNotDisposed_fn).call(this, "set detune");
    if (!__privateGet(this, _defaults)) __privateSet(this, _defaults, {});
    __privateGet(this, _defaults).detune = cents;
  }
  setReverse(reverse) {
    __privateMethod(this, _SmplrImpl_instances, assertNotDisposed_fn).call(this, "set reverse");
    if (!__privateGet(this, _defaults)) __privateSet(this, _defaults, {});
    __privateGet(this, _defaults).reverse = reverse;
  }
  start(event) {
    __privateMethod(this, _SmplrImpl_instances, assertNotDisposed_fn).call(this, "start a note");
    const normalized = __privateMethod(this, _SmplrImpl_instances, normalizeNoteEvent_fn).call(this, event);
    const schedulerStop = this.scheduler.schedule(normalized, e => __privateMethod(this, _SmplrImpl_instances, playNote_fn).call(this, e));
    return time => {
      schedulerStop();
      __privateGet(this, _voices2).stopById(normalized.stopId, time);
    };
  }
  stop(target) {
    __privateMethod(this, _SmplrImpl_instances, assertNotDisposed_fn).call(this, "stop voices");
    if (target === void 0) {
      __privateGet(this, _voices2).stopAll();
    } else if (typeof target === "string" || typeof target === "number") {
      __privateGet(this, _voices2).stopById(target);
    } else {
      if (target.stopId !== void 0) {
        __privateGet(this, _voices2).stopById(target.stopId, target.time);
      } else {
        __privateGet(this, _voices2).stopAll(target.time);
      }
    }
  }
  dispose() {
    if (__privateGet(this, _disposed)) return;
    __privateSet(this, _disposed, true);
    __privateGet(this, _voices2).stopAll();
    __privateGet(this, _channel).disconnect();
    this.scheduler.stop();
  }
  disconnect() {
    this.dispose();
  }
};
_loadProgress = new WeakMap();
_loadToken = new WeakMap();
_buffers = new WeakMap();
_reversedBuffers = new WeakMap();
_defaults = new WeakMap();
_defaultVelocity = new WeakMap();
_aliases = new WeakMap();
_notesToLoad = new WeakMap();
_fallback = new WeakMap();
_matcher = new WeakMap();
_voices2 = new WeakMap();
_channel = new WeakMap();
_onLoadProgress = new WeakMap();
_onStart = new WeakMap();
_onEnded = new WeakMap();
_ccState = new WeakMap();
_disposed = new WeakMap();
_SmplrImpl_instances = new WeakSet();
assertNotDisposed_fn = function (action) {
  if (__privateGet(this, _disposed)) {
    throw Error(`Cannot ${action} on a disposed Smplr instance.`);
  }
};
getBuffer_fn = function (sample, reverse) {
  if (!reverse) return __privateGet(this, _buffers).get(sample);
  const cached = __privateGet(this, _reversedBuffers).get(sample);
  if (cached) return cached;
  const original = __privateGet(this, _buffers).get(sample);
  if (!original) return void 0;
  const reversed = this.context.createBuffer(original.numberOfChannels, original.length, original.sampleRate);
  for (let ch = 0; ch < original.numberOfChannels; ch++) {
    const data = original.getChannelData(ch).slice().reverse();
    reversed.copyToChannel(data, ch);
  }
  __privateGet(this, _reversedBuffers).set(sample, reversed);
  return reversed;
};
playNote_fn = function (event) {
  var _a, _b;
  const midi = event.midi,
    velocity = event.velocity,
    time = event.time,
    stopId = event.stopId,
    duration = event.duration,
    detune = event.detune,
    lpfCutoffHz = event.lpfCutoffHz,
    loop = event.loop,
    ampRelease = event.ampRelease,
    reverse = event.reverse,
    onStart = event.onStart,
    onEnded = event.onEnded;
  let matchMidi = midi;
  if (__privateGet(this, _fallback) === "nearest" && !__privateGet(this, _matcher).hasMatch(midi, velocity, __privateGet(this, _ccState))) {
    const nearest = findNearestKey(midi, key => __privateGet(this, _matcher).hasMatch(key, velocity, __privateGet(this, _ccState)));
    if (nearest === void 0) return;
    matchMidi = nearest;
  }
  const matches = __privateGet(this, _matcher).match(matchMidi, velocity, __privateGet(this, _ccState));
  var _iterator12 = _createForOfIteratorHelper(matches),
    _step12;
  try {
    for (_iterator12.s(); !(_step12 = _iterator12.n()).done;) {
      const match = _step12.value;
      if (match.offBy !== void 0) {
        __privateGet(this, _voices2).stopGroup(match.offBy, time);
      }
    }
  } catch (err) {
    _iterator12.e(err);
  } finally {
    _iterator12.f();
  }
  let voiceStarted = false;
  const effectiveReverse = (_b = reverse != null ? reverse : (_a = __privateGet(this, _defaults)) == null ? void 0 : _a.reverse) != null ? _b : false;
  var _iterator13 = _createForOfIteratorHelper(matches),
    _step13;
  try {
    for (_iterator13.s(); !(_step13 = _iterator13.n()).done;) {
      const match = _step13.value;
      const buffer = __privateMethod(this, _SmplrImpl_instances, getBuffer_fn).call(this, match.sample, effectiveReverse);
      if (!buffer) continue;
      const hasPitch = match.regionRef.pitch !== void 0 || match.regionRef.key !== void 0;
      const fallbackCents = hasPitch ? 0 : (midi - matchMidi) * 100;
      const params = resolveParams(__privateGet(this, _defaults), match.groupRef, match.regionRef, midi, velocity, {
        detune: fallbackCents !== 0 ? (detune != null ? detune : 0) + fallbackCents : detune,
        lpfCutoffHz,
        loop,
        ampRelease,
        reverse
      });
      const voice = new Voice(this.context, buffer, params, __privateGet(this, _channel).input, stopId, match.group, time);
      if (duration != null) {
        const startT = time != null ? time : this.context.currentTime;
        const releaseAt = startT + duration;
        voice.stop(releaseAt);
      }
      __privateGet(this, _voices2).add(voice);
      if (!voiceStarted) {
        onStart == null ? void 0 : onStart(event);
        voiceStarted = true;
      }
      if (onEnded) {
        voice.onEnded(() => onEnded(event));
      }
    }
  } catch (err) {
    _iterator13.e(err);
  } finally {
    _iterator13.f();
  }
};
filter_fn = function (fullJson, notesToLoad) {
  const _filterAndWarn2 = filterAndWarn(fullJson, notesToLoad),
    preset = _filterAndWarn2.preset,
    filtered = _filterAndWarn2.filtered;
  __privateSet(this, _fallback, filtered ? notesToLoad == null ? void 0 : notesToLoad.fallback : void 0);
  return preset;
};
normalizeNoteEvent_fn = function (event) {
  var _a, _b, _c, _d, _e, _f, _g, _h;
  if (typeof event === "string" || typeof event === "number") {
    const midi2 = (_c = (_b = toMidi(event)) != null ? _b : (_a = __privateGet(this, _aliases)) == null ? void 0 : _a.get(String(event))) != null ? _c : 0;
    return {
      note: event,
      midi: midi2,
      velocity: __privateGet(this, _defaultVelocity),
      stopId: event,
      onStart: __privateGet(this, _onStart),
      onEnded: __privateGet(this, _onEnded)
    };
  }
  const midi = (_f = (_e = toMidi(event.note)) != null ? _e : (_d = __privateGet(this, _aliases)) == null ? void 0 : _d.get(String(event.note))) != null ? _f : 0;
  return __spreadProps(__spreadValues({}, event), {
    midi,
    velocity: (_g = event.velocity) != null ? _g : __privateGet(this, _defaultVelocity),
    stopId: (_h = event.stopId) != null ? _h : event.note,
    onStart: compose(__privateGet(this, _onStart), event.onStart),
    onEnded: compose(__privateGet(this, _onEnded), event.onEnded)
  });
};
function filterAndWarn(json, notesToLoad) {
  const result = filterPreset(json, notesToLoad);
  if (result.unresolved.length > 0) {
    console.warn(`smplr: notesToLoad entries not found: ${result.unresolved.map(note => JSON.stringify(note)).join(", ")}`);
  }
  return result;
}
var SMPLR_OPTION_KEYS = ["storage", "destination", "volume", "volumeToGain", "pan", "velocity", "loader", "scheduler", "onLoadProgress", "notesToLoad", "onStart", "onEnded", "maxVoices"];
function splitOptions(options) {
  const src = options != null ? options : {};
  const smplrOpts = {};
  var _iterator14 = _createForOfIteratorHelper(SMPLR_OPTION_KEYS),
    _step14;
  try {
    for (_iterator14.s(); !(_step14 = _iterator14.n()).done;) {
      const key = _step14.value;
      if (key in src) smplrOpts[key] = src[key];
    }
  } catch (err) {
    _iterator14.e(err);
  } finally {
    _iterator14.f();
  }
  return {
    smplrOpts,
    pluginOpts: options
  };
}
function isPromise(x) {
  return typeof x === "object" && x !== null && typeof x.then === "function";
}
function mergeExtras(target, extras) {
  var _iterator15 = _createForOfIteratorHelper(Object.getOwnPropertyNames(extras)),
    _step15;
  try {
    for (_iterator15.s(); !(_step15 = _iterator15.n()).done;) {
      const key = _step15.value;
      const desc = Object.getOwnPropertyDescriptor(extras, key);
      if (desc) Object.defineProperty(target, key, desc);
    }
  } catch (err) {
    _iterator15.e(err);
  } finally {
    _iterator15.f();
  }
}
function Instrument(plugin) {
  function factory(ctx, options) {
    const _splitOptions = splitOptions(options != null ? options : {}),
      smplrOpts = _splitOptions.smplrOpts,
      pluginOpts = _splitOptions.pluginOpts;
    const smplr = new SmplrImpl(ctx, smplrOpts);
    const result = plugin(ctx, pluginOpts, smplr);
    let readyPromise = Promise.resolve();
    if (result != null) {
      if (isPromise(result)) {
        readyPromise = result;
      } else if (typeof result === "object") {
        const maybe = result;
        if (maybe.extras) mergeExtras(smplr, maybe.extras);
        if (isPromise(maybe.ready)) readyPromise = maybe.ready;
      }
    }
    smplr._setReady(readyPromise);
    return smplr;
  }
  return factory;
}
function isDrumMachineInstrument(instrument) {
  return typeof instrument === "object" && typeof instrument.baseUrl === "string" && typeof instrument.name === "string" && Array.isArray(instrument.samples) && Array.isArray(instrument.groupNames) && typeof instrument.nameToSampleName === "object" && typeof instrument.sampleGroupVariations === "object";
}
var EMPTY_INSTRUMENT = {
  baseUrl: "",
  name: "",
  samples: [],
  groupNames: [],
  nameToSampleName: {},
  sampleGroupVariations: {}
};
function fetchDrumMachineInstrument(url, storage) {
  return __async(this, null, function* () {
    var _a, _b, _c, _d;
    const res = yield storage.fetch(url);
    const json = yield res.json();
    json.baseUrl = url.replace("/dm.json", "");
    json.groupNames = [];
    json.nameToSampleName = {};
    json.sampleGroupVariations = {};
    var _iterator16 = _createForOfIteratorHelper(json.samples),
      _step16;
    try {
      for (_iterator16.s(); !(_step16 = _iterator16.n()).done;) {
        const sample = _step16.value;
        json.nameToSampleName[sample] = sample;
        const separator = sample.indexOf("/") !== -1 ? "/" : "-";
        const _sample$split = sample.split(separator),
          _sample$split2 = _slicedToArray(_sample$split, 2),
          base = _sample$split2[0],
          variation = _sample$split2[1];
        if (!json.groupNames.includes(base)) {
          json.groupNames.push(base);
        }
        (_b = (_a = json.nameToSampleName)[base]) != null ? _b : _a[base] = sample;
        (_d = (_c = json.sampleGroupVariations)[base]) != null ? _d : _c[base] = [];
        if (variation) {
          json.sampleGroupVariations[base].push(`${base}${separator}${variation}`);
        }
      }
    } catch (err) {
      _iterator16.e(err);
    } finally {
      _iterator16.f();
    }
    return json;
  });
}
function getDrumMachineNames() {
  return Object.keys(INSTRUMENTS);
}
var INSTRUMENTS = {
  "TR-808": "https://smpldsnds.github.io/drum-machines/TR-808/dm.json",
  "Casio-RZ1": "https://smpldsnds.github.io/drum-machines/Casio-RZ1/dm.json",
  "LM-2": "https://smpldsnds.github.io/drum-machines/LM-2/dm.json",
  "MFB-512": "https://smpldsnds.github.io/drum-machines/MFB-512/dm.json",
  "Roland CR-8000": "https://smpldsnds.github.io/drum-machines/Roland-CR-8000/dm.json"
};
function getConfig(options) {
  var _a, _b, _c;
  const config = {
    instrument: (_a = options == null ? void 0 : options.instrument) != null ? _a : "TR-808",
    storage: (_b = options == null ? void 0 : options.storage) != null ? _b : HttpStorage,
    url: (_c = options == null ? void 0 : options.url) != null ? _c : ""
  };
  if (typeof config.instrument === "string") {
    config.url || (config.url = INSTRUMENTS[config.instrument]);
    if (!config.url) throw new Error("Invalid instrument: " + config.instrument);
  } else if (!isDrumMachineInstrument(config.instrument)) {
    throw new Error("Invalid instrument: " + config.instrument);
  }
  return config;
}
var DrumMachine = exports.DrumMachine = Instrument(function (ctx) {
  let options = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
  let smplr = arguments.length > 2 ? arguments[2] : undefined;
  const config = getConfig(options);
  let instrument = EMPTY_INSTRUMENT;
  const baseStart = smplr.start.bind(smplr);
  const extras = {
    getSampleNames: () => instrument.samples.slice(),
    getGroupNames: () => instrument.groupNames.slice(),
    getSampleNamesForGroup: groupName => {
      var _a;
      return (_a = instrument.sampleGroupVariations[groupName]) != null ? _a : [];
    },
    start: sample => {
      var _a;
      const s = typeof sample === "object" ? sample : {
        note: sample
      };
      return baseStart(__spreadProps(__spreadValues({}, s), {
        stopId: (_a = s.stopId) != null ? _a : s.note
      }));
    }
  };
  const instrumentPromise = isDrumMachineInstrument(config.instrument) ? Promise.resolve(config.instrument) : fetchDrumMachineInstrument(config.url, config.storage);
  const ready = instrumentPromise.then(inst => {
    instrument = inst;
    return smplr.loadInstrument(drumMachineToPreset(inst));
  });
  return {
    extras,
    ready
  };
});
function drumMachineToPreset(instrument) {
  const aliases = {};
  const regions = [];
  const BASE_MIDI = 36;
  instrument.samples.forEach((sampleName, i) => {
    const midi = BASE_MIDI + i;
    aliases[sampleName] = midi;
    regions.push({
      sample: sampleName,
      keyRange: [midi, midi],
      pitch: midi
    });
  });
  for (var _i7 = 0, _Object$entries2 = Object.entries(instrument.nameToSampleName); _i7 < _Object$entries2.length; _i7++) {
    const _Object$entries2$_i = _slicedToArray(_Object$entries2[_i7], 2),
      groupName = _Object$entries2$_i[0],
      firstSample = _Object$entries2$_i[1];
    if (firstSample) {
      const idx = instrument.samples.indexOf(firstSample);
      if (idx >= 0) {
        aliases[groupName] = BASE_MIDI + idx;
      }
    }
  }
  return {
    samples: {
      baseUrl: instrument.baseUrl,
      formats: ["ogg", "m4a"]
    },
    groups: [{
      regions
    }],
    aliases
  };
}
var DEFAULT_BASE_URL = "https://smpldsnds.github.io";
var MIDI_BASE = 36;
var DRUM_ABUSE_PACKS = exports.DRUM_ABUSE_PACKS = ["vol1", "vol2", "vol3", "vol4", "vol5"];
var MACHINES_BY_PACK = {
  vol1: ["4-inthefloor-percussioncombo", "ace-tone-rhythm-ace-fr-1", "ace-tone-rhythm-ace-fr-7l", "ace-tone-rhythm-ace-fr6", "ace-tone-rhythm-king", "ace-tone-rhythm-master", "antonelli-2377", "arp-axxe", "conn-min-o-matic", "eko-compu-rhythm", "eko-ritmo-12", "eko-ritmo-20", "elgam-carousel", "emu-modular", "farfisa-pro", "farfisa-rhythm-10", "farfisa-rhythm-maker-16", "gibson-maestro-g-2", "gibson-maestro-rhythm-jester", "gibson-maestro-rhythm-king-mrk-1", "gulbransen-organ", "hammond-rhythm", "hammond-rhythm-ii", "hohner-automatic-rhythm-player", "jen-sx-1000", "kay-r-8", "keio-checkmate", "kent-k-200", "kent-rhythm-master", "korg-kr-33", "korg-krz", "korg-minipops-series", "korg-s-3", "korg-univox-micro-rhythmer-12", "korg-univox-sr-120", "korg-univox-sr-95", "luxor-passat", "moog-modular-55", "roland-arr", "roland-edp-1", "roland-sh-3a", "roland-system-100", "roland-tr-1-prototype", "roland-tr-33", "roland-tr-41-prototype", "roland-tr-66", "roland-tr-77", "seeburg-rhythm-prince", "seeburg-select-a-rhythm", "solton-disco-64", "sonor-mini-mammut-module", "video-tech-rythmic-10", "vox-percussion-king", "whippany-melo-sonic-350", "wurlitzer-swinging-rhythm", "yamaha-cs-15d", "yamaha-cs-5", "yamaha-cs-6", "yamaha-ps-1", "yamaha-ps-2", "yamaha-ps-3"],
  vol2: ["bontempi-hf222", "boss-dr-55", "casio-mt-18", "casio-pt-30", "casio-vl-1", "chaser-computer-drum-pr-80", "crb-rhythmboy-480", "eko-musicbox-12", "electro-harmonix-drm-15", "electro-harmonix-drm-16", "electro-harmonix-spacedrum", "elka-drumstar-80", "elka-x-1000", "emu-e-drum", "gem-drum-15", "hammond-autovari-64", "hohner-rhythm-80k", "korg-kpr-77", "korg-kr-55", "korg-kr-mini", "korg-monopoly", "korg-ms-10", "korg-trident", "linn-lm-1", "monacor-rhythmical-choice", "mti-auto-orchestra-ao-1", "multi-moog", "mxr-185", "new-england-digital-synclavier", "oberheim-dmx", "pearl-drum-x", "pollard-syndrum-178", "roland-cr-1000", "roland-cr-68", "roland-cr-78", "roland-cr-80", "roland-cr-8000", "roland-dr-55", "roland-jupiter-8", "roland-pb-300-rhythm-plus", "roland-rhy-33", "roland-rhy-55", "roland-sh-09", "roland-tr-55", "roland-tr-606", "roland-tr-808", "simmons-drum", "simmons-sds-1", "simmons-sds-5", "solton-programmer-24", "star-instruments-synare-3", "star-instruments-synare-ps-1", "visco-space-drum", "watford-electronics-rhythm-generator", "yamaha-cs-40m", "yamaha-mr-10", "yamaha-ps-55"],
  vol3: ["amdek-pck-100", "austin-arb-6", "bme-rattlesnake-parametric-percussion-system", "boss-dr-110", "casio-mt-100", "coron-drumsynce-ds-7", "coron-rds", "denon-crb-90", "drumfire-df-2000", "drumfire-df-500", "electro-harmonix-drm-32", "emu-drumulator", "kay-drm-1", "korg-ddm-110", "korg-ddm-220", "korg-poly-800", "linn-linndrum-lm-1-vinyl", "linn-lm-2", "mattel-electronics-synsonics-drm", "mattel-electronics-synsonics-pro", "panasonic-rd-9844", "pearl-drx-1", "roland-ddr-30", "roland-mc-202", "roland-rhy-77", "roland-tr-909", "rsf-dd-30", "sakata-dpm-48", "sequential-circuits-drumtraks", "simmons-clap-trap", "simmons-sds-200", "simmons-sds-400", "soundmaster-sm-8", "soundmaster-sr-88", "tama-ts-206", "tama-ts-305", "wersi-wm-24", "yamaha-dx7"],
  vol4: ["atlantex-mpc-1", "boss-hc-2", "boss-pc-2", "casio-ct-310", "casio-mt-500", "casio-mt-800", "casio-pt-68", "casio-pt-82", "casio-sk-1", "dr-b-hm-digital-drums", "emu-sp-12", "ensoniq-mirage", "hing-hon-ek-001", "kawai-acr-20", "kawai-sx-240", "klone-dual-percussion-synthesiser", "korg-ddd-1", "korg-pss-50", "kurzweil-electrodrum-prototype", "linn-9000", "linn-linndrum-lm-2-vinyl", "nasta-hitstix-2", "oberheim-dx", "pearl-sc-40", "rhodes-polaris", "roland-juno-106", "roland-super-quartet-mks-7", "roland-tr-707", "roland-tr-727", "siel-mdp-40", "simmons-sds-1000", "simmons-sds-7", "simmons-sds-8", "simmons-sds-9", "sony-drp-1", "soundmaster-stix-st-305", "suzuki-rpm-40", "tama-ts-500", "technics-ax-5", "technics-pcm-dp-50", "wersi-prisma-dx-5", "yamaha-dd-5", "yamaha-rx-11", "yamaha-rx-15", "yamaha-rx-21", "yamaha-rx-5"],
  vol5: ["boss-dr-pad-drp-i", "casio-ct-403", "casio-cz-230s", "casio-ht-700", "casio-rz-1", "cheetah-spec-drum", "forat-f-9000", "korg-ddd-5", "korg-dss-1", "m-p-c-electronics-dsm-1", "pearl-sy-1", "roland-tr-505", "sequential-circuits-studio-440", "simmons-sds-2000", "simmons-sdx", "yamaha-pss-130", "yamaha-ptx8", "yamaha-rx-21l"]
};
var machineToPack = (() => {
  const m = new Map();
  for (var _i8 = 0, _DRUM_ABUSE_PACKS = DRUM_ABUSE_PACKS; _i8 < _DRUM_ABUSE_PACKS.length; _i8++) {
    const pack = _DRUM_ABUSE_PACKS[_i8];
    var _iterator17 = _createForOfIteratorHelper(MACHINES_BY_PACK[pack]),
      _step17;
    try {
      for (_iterator17.s(); !(_step17 = _iterator17.n()).done;) {
        const id = _step17.value;
        m.set(id, pack);
      }
    } catch (err) {
      _iterator17.e(err);
    } finally {
      _iterator17.f();
    }
  }
  return m;
})();
function getDrumAbuseMachineNames() {
  return [...machineToPack.keys()];
}
function getDrumAbuseMachinesForPack(pack) {
  return MACHINES_BY_PACK[pack];
}
function getDrumAbusePackNames() {
  return DRUM_ABUSE_PACKS;
}
function getDrumAbuseMachinePack(id) {
  return machineToPack.get(id);
}
var encSeg = s => s.split("/").map(encodeURIComponent).join("/");
function packBase(baseUrl, pack) {
  return `${baseUrl}/drum-abuse-${pack}`;
}
function sampleBaseUrl(baseUrl, pack, urlPath) {
  return `${packBase(baseUrl, pack)}/samples/${encSeg(urlPath)}/`;
}
function drumAbuseSampleUrl(pack, urlPath, fileNoExt) {
  let format = arguments.length > 3 && arguments[3] !== undefined ? arguments[3] : "wav";
  let baseUrl = arguments.length > 4 && arguments[4] !== undefined ? arguments[4] : DEFAULT_BASE_URL;
  return `${sampleBaseUrl(baseUrl, pack, urlPath)}${encodeURIComponent(fileNoExt)}.${format}`;
}
function stripExt(filename) {
  return filename.replace(/\.[^.]+$/, "");
}
var jsonCache = new Map();
function fetchJSON(url, storage) {
  let p = jsonCache.get(url);
  if (!p) {
    p = storage.fetch(url).then(r => {
      if (r.status >= 400) throw new Error(`DrumAbuse: ${r.status} ${url}`);
      return r.json();
    });
    jsonCache.set(url, p);
    p.catch(() => {
      if (jsonCache.get(url) === p) jsonCache.delete(url);
    });
  }
  return p;
}
function buildMachinePreset(machine, setPath, baseUrl, pack) {
  if (machine.sample_sets.length === 0) {
    throw new Error(`DrumAbuse: machine "${machine.id}" has no sample sets`);
  }
  const set = setPath ? machine.sample_sets.find(s => s.path === setPath) : machine.sample_sets[0];
  if (!set) {
    throw new Error(`DrumAbuse: set "${setPath}" not found on "${machine.id}"`);
  }
  if (set.samples.length === 0) {
    throw new Error(`DrumAbuse: set "${set.path}" of "${machine.id}" has no samples`);
  }
  const sampleNames2 = [];
  const groupNames = [];
  const sampleNamesForGroup = {};
  const aliases = {};
  const regions = set.samples.map((file, i) => {
    const key = stripExt(file);
    const midi = MIDI_BASE + i;
    sampleNames2.push(key);
    aliases[key] = midi;
    const group = set.sample_instruments[i] || "";
    if (group) {
      if (!sampleNamesForGroup[group]) {
        sampleNamesForGroup[group] = [];
        groupNames.push(group);
        aliases[group] = midi;
      }
      sampleNamesForGroup[group].push(key);
    }
    return {
      sample: key,
      keyRange: [midi, midi],
      pitch: midi
    };
  });
  return {
    preset: {
      samples: {
        baseUrl: sampleBaseUrl(baseUrl, pack, set.url_path),
        formats: ["wav"]
      },
      groups: [{
        regions
      }],
      aliases
    },
    sampleNames: sampleNames2,
    groupNames,
    sampleNamesForGroup,
    setPath: set.path
  };
}
function buildPackPreset(list, baseUrl, pack) {
  var _a;
  if (list.length === 0) {
    throw new Error(`DrumAbuse: empty pack-instrument list for pack "${pack}"`);
  }
  const fileCount = {};
  var _iterator18 = _createForOfIteratorHelper(list),
    _step18;
  try {
    for (_iterator18.s(); !(_step18 = _iterator18.n()).done;) {
      const s = _step18.value;
      const f = stripExt(s.file);
      fileCount[f] = ((_a = fileCount[f]) != null ? _a : 0) + 1;
    }
  } catch (err) {
    _iterator18.e(err);
  } finally {
    _iterator18.f();
  }
  const sampleNames2 = [];
  const groupNames = [];
  const sampleNamesForGroup = {};
  const map = {};
  const aliases = {};
  const regions = list.map((s, i) => {
    const fileKey = stripExt(s.file);
    const uniqueKey = `${s.machine_id}/${fileKey}`;
    const midi = MIDI_BASE + i;
    sampleNames2.push(uniqueKey);
    aliases[uniqueKey] = midi;
    if (fileCount[fileKey] === 1) aliases[fileKey] = midi;
    map[uniqueKey] = `${packBase(baseUrl, pack)}/samples/${encSeg(s.url_path)}/${encodeURIComponent(s.file)}`;
    if (!sampleNamesForGroup[s.machine_id]) {
      sampleNamesForGroup[s.machine_id] = [];
      groupNames.push(s.machine_id);
      aliases[s.machine_id] = midi;
    }
    sampleNamesForGroup[s.machine_id].push(uniqueKey);
    return {
      sample: uniqueKey,
      keyRange: [midi, midi],
      pitch: midi
    };
  });
  return {
    preset: {
      samples: {
        baseUrl: "",
        formats: ["wav"],
        map
      },
      groups: [{
        regions
      }],
      aliases
    },
    sampleNames: sampleNames2,
    groupNames,
    sampleNamesForGroup,
    setPath: null
  };
}
var DrumAbuse = exports.DrumAbuse = Instrument(function (_ctx) {
  let options = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
  let smplr = arguments.length > 2 ? arguments[2] : undefined;
  var _a, _b;
  const source = options.source;
  if (!source) {
    throw new Error("DrumAbuse: options.source is required");
  }
  const baseUrl = (_a = options.baseUrl) != null ? _a : DEFAULT_BASE_URL;
  const storage = (_b = options.storage) != null ? _b : HttpStorage;
  let sampleNames2 = [];
  let groupNames = [];
  let sampleNamesForGroup = {};
  let machineId = null;
  let setPath = null;
  let packId;
  let mode;
  let presetPromise;
  if (source.kind === "machine") {
    mode = "machine";
    const pack = getDrumAbuseMachinePack(source.machine);
    if (!pack) {
      throw new Error(`DrumAbuse: unknown machine "${source.machine}"`);
    }
    packId = pack;
    machineId = source.machine;
    const url = `${packBase(baseUrl, pack)}/machines/${encodeURIComponent(source.machine)}.json`;
    presetPromise = fetchJSON(url, storage).then(machine => {
      const built = buildMachinePreset(machine, source.set, baseUrl, pack);
      sampleNames2 = built.sampleNames;
      groupNames = built.groupNames;
      sampleNamesForGroup = built.sampleNamesForGroup;
      setPath = built.setPath;
      return built.preset;
    });
  } else {
    mode = "pack";
    if (!DRUM_ABUSE_PACKS.includes(source.pack)) {
      throw new Error(`DrumAbuse: unknown pack "${source.pack}"`);
    }
    packId = source.pack;
    const url = `${packBase(baseUrl, source.pack)}/instruments/${encodeURIComponent(source.instrument)}.json`;
    presetPromise = fetchJSON(url, storage).then(list => {
      const built = buildPackPreset(list, baseUrl, source.pack);
      sampleNames2 = built.sampleNames;
      groupNames = built.groupNames;
      sampleNamesForGroup = built.sampleNamesForGroup;
      return built.preset;
    });
  }
  const baseStart = smplr.start.bind(smplr);
  const extras = {
    get mode() {
      return mode;
    },
    getSampleNames: () => sampleNames2.slice(),
    getGroupNames: () => groupNames.slice(),
    getSampleNamesForGroup: g => {
      var _a2;
      return ((_a2 = sampleNamesForGroup[g]) != null ? _a2 : []).slice();
    },
    getMachineId: () => machineId,
    getSetPath: () => setPath,
    getPackId: () => packId,
    start: event => {
      var _a2;
      const ev = typeof event === "object" ? event : {
        note: event
      };
      return baseStart(__spreadProps(__spreadValues({}, ev), {
        stopId: (_a2 = ev.stopId) != null ? _a2 : ev.note
      }));
    }
  };
  const ready = presetPromise.then(preset => smplr.loadInstrument(preset));
  return {
    extras,
    ready
  };
});
function audioBufferToWav(buffer) {
  return encodeWav(buffer, 32);
}
function audioBufferToWav16(buffer) {
  return encodeWav(buffer, 16);
}
function encodeWav(buffer, bitDepth) {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const length = buffer.length;
  const bytesPerSample = bitDepth / 8;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = length * blockAlign;
  const headerSize = 44;
  const arrayBuffer = new ArrayBuffer(headerSize + dataSize);
  const view = new DataView(arrayBuffer);
  writeString(view, 0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeString(view, 8, "WAVE");
  writeString(view, 12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, bitDepth === 32 ? 3 : 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitDepth, true);
  writeString(view, 36, "data");
  view.setUint32(40, dataSize, true);
  const channels = [];
  for (let ch = 0; ch < numChannels; ch++) {
    channels.push(buffer.getChannelData(ch));
  }
  let offset = headerSize;
  for (let i = 0; i < length; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const sample = channels[ch][i];
      if (bitDepth === 32) {
        view.setFloat32(offset, sample, true);
      } else {
        const clamped = Math.max(-1, Math.min(1, sample));
        view.setInt16(offset, clamped < 0 ? clamped * 32768 : clamped * 32767, true);
      }
      offset += bytesPerSample;
    }
  }
  return new Blob([arrayBuffer], {
    type: "audio/wav"
  });
}
function writeString(view, offset, str2) {
  for (let i = 0; i < str2.length; i++) {
    view.setUint8(offset + i, str2.charCodeAt(i));
  }
}
var _wavCache, _wav16Cache;
var RenderResult = class {
  constructor(audioBuffer) {
    __privateAdd(this, _wavCache);
    __privateAdd(this, _wav16Cache);
    this.audioBuffer = audioBuffer;
    this.duration = audioBuffer.duration;
    this.sampleRate = audioBuffer.sampleRate;
  }
  toWav() {
    if (!__privateGet(this, _wavCache)) {
      __privateSet(this, _wavCache, audioBufferToWav(this.audioBuffer));
    }
    return __privateGet(this, _wavCache);
  }
  toWav16() {
    if (!__privateGet(this, _wav16Cache)) {
      __privateSet(this, _wav16Cache, audioBufferToWav16(this.audioBuffer));
    }
    return __privateGet(this, _wav16Cache);
  }
  downloadWav() {
    let filename = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : "render.wav";
    downloadBlob(this.toWav(), filename);
  }
  downloadWav16() {
    let filename = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : "render.wav";
    downloadBlob(this.toWav16(), filename);
  }
};
_wavCache = new WeakMap();
_wav16Cache = new WeakMap();
function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
var SILENCE_THRESHOLD = 1e-4;
function trimSilence(buffer) {
  const numberOfChannels = buffer.numberOfChannels,
    sampleRate = buffer.sampleRate,
    length = buffer.length;
  let lastNonSilent = 0;
  for (let ch = 0; ch < numberOfChannels; ch++) {
    const data = buffer.getChannelData(ch);
    for (let i = length - 1; i >= 0; i--) {
      if (Math.abs(data[i]) > SILENCE_THRESHOLD) {
        if (i > lastNonSilent) lastNonSilent = i;
        break;
      }
    }
  }
  const trimmedLength = Math.max(1, lastNonSilent + 1);
  if (trimmedLength === length) return buffer;
  const trimmed = new AudioBuffer({
    numberOfChannels,
    length: trimmedLength,
    sampleRate
  });
  for (let ch = 0; ch < numberOfChannels; ch++) {
    const source = buffer.getChannelData(ch);
    trimmed.copyToChannel(source.subarray(0, trimmedLength), ch);
  }
  return trimmed;
}
var DEFAULT_SAMPLE_RATE = 48e3;
var DEFAULT_CHANNELS = 2;
var DEFAULT_MAX_DURATION = 60;
function renderOffline(callback, options) {
  return __async(this, null, function* () {
    var _a, _b;
    const sampleRate = (_a = options == null ? void 0 : options.sampleRate) != null ? _a : DEFAULT_SAMPLE_RATE;
    const channels = (_b = options == null ? void 0 : options.channels) != null ? _b : DEFAULT_CHANNELS;
    const explicitDuration = options == null ? void 0 : options.duration;
    const duration = explicitDuration != null ? explicitDuration : DEFAULT_MAX_DURATION;
    const length = Math.ceil(duration * sampleRate);
    const offlineContext = new OfflineAudioContext(channels, length, sampleRate);
    yield callback(offlineContext);
    let buffer = yield offlineContext.startRendering();
    if (explicitDuration === void 0) {
      buffer = trimSilence(buffer);
    }
    return new RenderResult(buffer);
  });
}
function parseTicks(time, ppq, timeSignature) {
  if (typeof time === "number") return time;
  const t = time.trim();
  if (/^\d+(\.\d+)?$/.test(t)) {
    return parseFloat(t);
  }
  const beatTicks = ppq * (4 / timeSignature.denominator);
  const barTicks = beatTicks * timeSignature.numerator;
  const measureMatch = /^(\d+(?:\.\d+)?)m$/.exec(t);
  if (measureMatch) {
    return parseFloat(measureMatch[1]) * barTicks;
  }
  const noteMatch = /^(\d+(?:\.\d+)?)n(\.?)$/.exec(t);
  if (noteMatch) {
    const denominator = parseFloat(noteMatch[1]);
    const dotted = noteMatch[2] === ".";
    let ticks = 4 * ppq / denominator;
    if (dotted) ticks *= 1.5;
    return ticks;
  }
  const posMatch = /^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)(?::(\d+(?:\.\d+)?))?$/.exec(t);
  if (posMatch) {
    const bar = parseFloat(posMatch[1]);
    const beat = parseFloat(posMatch[2]);
    const tick = posMatch[3] ? parseFloat(posMatch[3]) : 0;
    return (bar - 1) * barTicks + (beat - 1) * beatTicks + tick;
  }
  throw new Error(`parseTicks: cannot parse "${time}"`);
}
var TransportClock = class {
  constructor(context) {
    let options = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
    this._state = "stopped";
    this._checkpoints = [];
    this._pausedAtTick = 0;
    var _a, _b, _c;
    this._context = context;
    this._bpm = (_a = options.bpm) != null ? _a : 120;
    this.ppq = (_b = options.ppq) != null ? _b : 480;
    this._timeSignature = (_c = options.timeSignature) != null ? _c : {
      numerator: 4,
      denominator: 4
    };
  }
  get state() {
    return this._state;
  }
  get bpm() {
    return this._bpm;
  }
  set bpm(value) {
    if (this._state === "playing") {
      const now = this._context.currentTime;
      const tick = this.audioTimeToTick(now);
      this._checkpoints.push({
        tick,
        audioTime: now,
        bpm: value
      });
    }
    this._bpm = value;
  }
  get timeSignature() {
    return this._timeSignature;
  }
  set timeSignature(value) {
    this._timeSignature = value;
  }
  start() {
    let offsetTick = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : 0;
    const audioTime = this._context.currentTime;
    this._checkpoints = [{
      tick: offsetTick,
      audioTime,
      bpm: this._bpm
    }];
    this._state = "playing";
  }
  pause() {
    if (this._state !== "playing") return;
    this._pausedAtTick = this.currentTick;
    this._state = "paused";
  }
  resume() {
    if (this._state !== "paused") return;
    const audioTime = this._context.currentTime;
    this._checkpoints = [{
      tick: this._pausedAtTick,
      audioTime,
      bpm: this._bpm
    }];
    this._state = "playing";
  }
  stop() {
    this._checkpoints = [];
    this._pausedAtTick = 0;
    this._state = "stopped";
  }
  seek(tick) {
    if (this._state === "playing") {
      const audioTime = this._context.currentTime;
      this._checkpoints = [{
        tick,
        audioTime,
        bpm: this._bpm
      }];
    } else {
      this._pausedAtTick = tick;
    }
  }
  seekAt(tick, audioTime) {
    let bpm = this._bpm;
    var _iterator19 = _createForOfIteratorHelper(this._checkpoints),
      _step19;
    try {
      for (_iterator19.s(); !(_step19 = _iterator19.n()).done;) {
        const cp = _step19.value;
        if (cp.audioTime <= audioTime) bpm = cp.bpm;
      }
    } catch (err) {
      _iterator19.e(err);
    } finally {
      _iterator19.f();
    }
    this._checkpoints = this._checkpoints.filter(cp => cp.audioTime < audioTime);
    this._checkpoints.push({
      tick,
      audioTime,
      bpm
    });
  }
  get currentTick() {
    if (this._state === "playing") {
      return this.audioTimeToTick(this._context.currentTime);
    }
    return this._pausedAtTick;
  }
  tickToAudioTime(tick) {
    const cp = this._findCheckpointForTick(tick);
    return cp.audioTime + (tick - cp.tick) * this._secondsPerTick(cp.bpm);
  }
  audioTimeToTick(audioTime) {
    const cp = this._findCheckpointForAudioTime(audioTime);
    return cp.tick + (audioTime - cp.audioTime) / this._secondsPerTick(cp.bpm);
  }
  ticksToSeconds(ticks) {
    return ticks * this._secondsPerTick(this._bpm);
  }
  _secondsPerTick(bpm) {
    return 60 / (bpm * this.ppq);
  }
  _findCheckpointForTick(targetTick) {
    let best = null;
    var _iterator20 = _createForOfIteratorHelper(this._checkpoints),
      _step20;
    try {
      for (_iterator20.s(); !(_step20 = _iterator20.n()).done;) {
        const cp = _step20.value;
        if (cp.tick <= targetTick) {
          best = cp;
        }
      }
    } catch (err) {
      _iterator20.e(err);
    } finally {
      _iterator20.f();
    }
    return best != null ? best : this._origin();
  }
  _findCheckpointForAudioTime(targetTime) {
    let best = null;
    var _iterator21 = _createForOfIteratorHelper(this._checkpoints),
      _step21;
    try {
      for (_iterator21.s(); !(_step21 = _iterator21.n()).done;) {
        const cp = _step21.value;
        if (cp.audioTime <= targetTime) {
          best = cp;
        }
      }
    } catch (err) {
      _iterator21.e(err);
    } finally {
      _iterator21.f();
    }
    return best != null ? best : this._origin();
  }
  _origin() {
    return {
      tick: 0,
      audioTime: 0,
      bpm: this._bpm
    };
  }
};
function normaliseTimeSignature(input) {
  if (input === void 0) return {
    numerator: 4,
    denominator: 4
  };
  if (typeof input === "number") return {
    numerator: input,
    denominator: 4
  };
  return input;
}
var SequencerImpl = class {
  constructor(context) {
    let options = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
    this._patterns = [{
      tracks: [],
      loopEndOverride: null,
      totalTicks: 0
    }];
    this._chainOrder = [0];
    this._chainIndex = 0;
    this._patternsExplicit = false;
    this._repeatEvents = [];
    this._listeners = new Map();
    this._scheduledThrough = 0;
    this._endScheduled = false;
    this._activeVoices = new Map();
    var _a, _b, _c, _d, _e, _f, _g, _h, _i;
    this._context = context;
    this._ppq = (_a = options.ppq) != null ? _a : 480;
    this._timeSignature = normaliseTimeSignature(options.timeSignature);
    this._clock = new TransportClock(context, {
      bpm: (_b = options.bpm) != null ? _b : 120,
      ppq: this._ppq,
      timeSignature: this._timeSignature
    });
    this._loop = (_c = options.loop) != null ? _c : false;
    this._loopStartTick = options.loopStart !== void 0 ? parseTicks(options.loopStart, this._ppq, this._timeSignature) : 0;
    if (options.loopEnd !== void 0) {
      this._patterns[0].loopEndOverride = parseTicks(options.loopEnd, this._ppq, this._timeSignature);
    }
    this._stepTicks = options.stepSize !== void 0 ? parseTicks(options.stepSize, this._ppq, this._timeSignature) : void 0;
    this._lookaheadSec = ((_d = options.lookaheadMs) != null ? _d : 200) / 1e3;
    this._intervalMs = (_e = options.intervalMs) != null ? _e : 50;
    this._humanize = {
      timing: (_g = (_f = options.humanize) == null ? void 0 : _f.timingMs) != null ? _g : 0,
      velocity: (_i = (_h = options.humanize) == null ? void 0 : _h.velocity) != null ? _i : 0
    };
  }
  addTrack(instrument, notes, options) {
    this._assertImplicitPattern("addTrack");
    const pattern = this._patterns[0];
    pattern.tracks.push(this._buildTrack(instrument, notes, options));
    pattern.totalTicks = this._computePatternTotalTicks(pattern);
    return this;
  }
  removeTrack(instrument) {
    this._assertImplicitPattern("removeTrack");
    const pattern = this._patterns[0];
    pattern.tracks = pattern.tracks.filter(t => t.instrument !== instrument);
    pattern.totalTicks = this._computePatternTotalTicks(pattern);
    return this;
  }
  clearTracks() {
    this._assertImplicitPattern("clearTracks");
    const pattern = this._patterns[0];
    pattern.tracks = [];
    pattern.totalTicks = 0;
    return this;
  }
  setPatterns(patterns) {
    if (patterns.length === 0) {
      throw new Error("setPatterns requires at least one pattern");
    }
    this._patterns = patterns.map(p => {
      const built = {
        tracks: p.tracks.map(t => this._buildTrack(t.instrument, t.notes, t)),
        loopEndOverride: p.loopEnd !== void 0 ? parseTicks(p.loopEnd, this._ppq, this._timeSignature) : null,
        totalTicks: 0
      };
      built.totalTicks = this._computePatternTotalTicks(built);
      return built;
    });
    this._chainOrder = this._patterns.map((_, i) => i);
    this._chainIndex = 0;
    this._patternsExplicit = true;
    return this;
  }
  get chainOrder() {
    return [...this._chainOrder];
  }
  set chainOrder(order) {
    if (order.length === 0) {
      throw new Error("chainOrder must not be empty");
    }
    var _iterator22 = _createForOfIteratorHelper(order),
      _step22;
    try {
      for (_iterator22.s(); !(_step22 = _iterator22.n()).done;) {
        const idx = _step22.value;
        if (idx < 0 || idx >= this._patterns.length) {
          throw new Error(`chainOrder index ${idx} out of range`);
        }
      }
    } catch (err) {
      _iterator22.e(err);
    } finally {
      _iterator22.f();
    }
    this._chainOrder = [...order];
    if (this._chainIndex >= order.length) this._chainIndex = 0;
  }
  setTrackVolume(id, volume) {
    const t = this._findTrack(id);
    if (t) t.volume = volume;
    return this;
  }
  muteTrack(id) {
    return this._setTrackFlag(id, "muted", true);
  }
  unmuteTrack(id) {
    return this._setTrackFlag(id, "muted", false);
  }
  soloTrack(id) {
    return this._setTrackFlag(id, "solo", true);
  }
  unsoloTrack(id) {
    return this._setTrackFlag(id, "solo", false);
  }
  _findTrack(id) {
    return this._currentPattern().tracks.find(t => t.id === id);
  }
  _setTrackFlag(id, flag, value) {
    const t = this._findTrack(id);
    if (t) t[flag] = value;
    return this;
  }
  _buildTrack(instrument, notes, options) {
    var _a, _b, _c, _d, _e;
    return {
      instrument,
      notes,
      id: options == null ? void 0 : options.id,
      humanize: (options == null ? void 0 : options.humanize) ? {
        timing: (_a = options.humanize.timingMs) != null ? _a : 0,
        velocity: (_b = options.humanize.velocity) != null ? _b : 0
      } : void 0,
      volume: (_c = options == null ? void 0 : options.volume) != null ? _c : 1,
      muted: (_d = options == null ? void 0 : options.muted) != null ? _d : false,
      solo: (_e = options == null ? void 0 : options.solo) != null ? _e : false
    };
  }
  _currentPattern() {
    var _a;
    return (_a = this._patterns[this._chainOrder[this._chainIndex]]) != null ? _a : this._patterns[0];
  }
  _assertImplicitPattern(method) {
    if (this._patternsExplicit) {
      throw new Error(`${method}() is not available after setPatterns(); use setPatterns() to update the chain.`);
    }
  }
  _computePatternTotalTicks(pattern) {
    let max = 0;
    var _iterator23 = _createForOfIteratorHelper(pattern.tracks),
      _step23;
    try {
      for (_iterator23.s(); !(_step23 = _iterator23.n()).done;) {
        const track = _step23.value;
        var _iterator24 = _createForOfIteratorHelper(track.notes),
          _step24;
        try {
          for (_iterator24.s(); !(_step24 = _iterator24.n()).done;) {
            const note = _step24.value;
            const atTick = parseTicks(note.at, this._ppq, this._timeSignature);
            const durTick = note.duration !== void 0 ? parseTicks(note.duration, this._ppq, this._timeSignature) : 0;
            max = Math.max(max, atTick + durTick);
          }
        } catch (err) {
          _iterator24.e(err);
        } finally {
          _iterator24.f();
        }
      }
    } catch (err) {
      _iterator23.e(err);
    } finally {
      _iterator23.f();
    }
    return max;
  }
  get state() {
    return this._clock.state;
  }
  start(offsetTick) {
    if (this._clock.state === "playing") return this;
    if (this._clock.state === "paused" && offsetTick === void 0) {
      this._clock.resume();
      this._scheduledThrough = this._context.currentTime;
      this._startLoop();
      this._emitStateChange("playing");
      return this;
    }
    const startTick = offsetTick != null ? offsetTick : 0;
    this._clock.start(startTick);
    this._scheduledThrough = this._context.currentTime;
    this._endScheduled = false;
    this._chainIndex = 0;
    this._resetRepeatEvents(startTick);
    this._startLoop();
    this._emitStateChange("playing");
    return this;
  }
  pause() {
    if (this._clock.state !== "playing") return this;
    this._clock.pause();
    this._stopLoop();
    this._emitStateChange("paused");
    return this;
  }
  stop() {
    this._clock.stop();
    this._stopLoop();
    this._endScheduled = false;
    var _iterator25 = _createForOfIteratorHelper(this._activeVoices.values()),
      _step25;
    try {
      for (_iterator25.s(); !(_step25 = _iterator25.n()).done;) {
        const stopFn = _step25.value;
        stopFn();
      }
    } catch (err) {
      _iterator25.e(err);
    } finally {
      _iterator25.f();
    }
    this._activeVoices.clear();
    this._emitStateChange("stopped");
    return this;
  }
  stopNote(noteId, time) {
    const stopFn = this._activeVoices.get(noteId);
    if (stopFn) {
      stopFn(time);
      this._activeVoices.delete(noteId);
    }
    return this;
  }
  togglePlayPause() {
    if (this._clock.state === "playing") return this.pause();
    return this.start();
  }
  get bpm() {
    return this._clock.bpm;
  }
  set bpm(value) {
    this._clock.bpm = value;
  }
  get timeSignature() {
    return __spreadValues({}, this._timeSignature);
  }
  set timeSignature(value) {
    this._timeSignature = normaliseTimeSignature(value);
    this._clock.timeSignature = this._timeSignature;
    var _iterator26 = _createForOfIteratorHelper(this._patterns),
      _step26;
    try {
      for (_iterator26.s(); !(_step26 = _iterator26.n()).done;) {
        const p = _step26.value;
        p.totalTicks = this._computePatternTotalTicks(p);
      }
    } catch (err) {
      _iterator26.e(err);
    } finally {
      _iterator26.f();
    }
  }
  get position() {
    return this._tickToPosition(this._clock.currentTick);
  }
  set position(value) {
    const targetTick = parseTicks(String(value), this._ppq, this._timeSignature);
    this._clock.seek(targetTick);
    if (this._clock.state === "playing") {
      this._scheduledThrough = this._context.currentTime;
      this._endScheduled = false;
      this._resetRepeatEvents(targetTick);
    }
  }
  get loop() {
    return this._loop;
  }
  set loop(value) {
    this._loop = value;
  }
  get loopStart() {
    return this._loopStartTick;
  }
  set loopStart(value) {
    this._loopStartTick = parseTicks(String(value), this._ppq, this._timeSignature);
  }
  get loopEnd() {
    var _a;
    const p = this._currentPattern();
    return (_a = p.loopEndOverride) != null ? _a : p.totalTicks;
  }
  set loopEnd(value) {
    this._currentPattern().loopEndOverride = parseTicks(String(value), this._ppq, this._timeSignature);
  }
  get progress() {
    if (!this._loop) return 0;
    const loopEnd = this.loopEnd;
    const duration = loopEnd - this._loopStartTick;
    if (duration <= 0) return 0;
    const tick = this._clock.currentTick;
    return Math.max(0, Math.min(1, (tick - this._loopStartTick) / duration));
  }
  scheduleRepeat(callback, interval) {
    let startAt = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : 0;
    const intervalTicks = parseTicks(String(interval), this._ppq, this._timeSignature);
    const startTick = parseTicks(String(startAt), this._ppq, this._timeSignature);
    const event = {
      callback,
      intervalTicks,
      nextTick: startTick,
      startTick
    };
    this._repeatEvents.push(event);
    return () => {
      this._repeatEvents = this._repeatEvents.filter(e => e !== event);
    };
  }
  on(event, callback) {
    if (!this._listeners.has(event)) {
      this._listeners.set(event, new Set());
    }
    this._listeners.get(event).add(callback);
    return this;
  }
  off(event, callback) {
    var _a;
    (_a = this._listeners.get(event)) == null ? void 0 : _a.delete(callback);
    return this;
  }
  _startLoop() {
    if (this._intervalId !== void 0) return;
    this._intervalId = setInterval(() => this._flush(), this._intervalMs);
  }
  _stopLoop() {
    if (this._intervalId !== void 0) {
      clearInterval(this._intervalId);
      this._intervalId = void 0;
    }
  }
  _flush() {
    var _a;
    const now = this._context.currentTime;
    const windowEnd = now + this._lookaheadSec;
    const fromTick = this._clock.audioTimeToTick(this._scheduledThrough);
    const toTick = this._clock.audioTimeToTick(windowEnd);
    const pattern = this._currentPattern();
    const isMultiPattern = this._chainOrder.length > 1;
    const patternEndTick = (_a = pattern.loopEndOverride) != null ? _a : pattern.totalTicks;
    const isLastInChain = this._chainIndex === this._chainOrder.length - 1;
    const patternStartTick = isMultiPattern ? 0 : this._loopStartTick;
    const willAdvance = patternEndTick > patternStartTick && toTick >= patternEndTick && (isMultiPattern || this._loop) && !(isLastInChain && !this._loop);
    if (willAdvance) {
      this._scheduleWindow(fromTick, patternEndTick);
      const restartAudioTime = this._clock.tickToAudioTime(patternEndTick);
      if (isMultiPattern) {
        this._chainIndex = (this._chainIndex + 1) % this._chainOrder.length;
        this._emit("patternChange", this._chainOrder[this._chainIndex], restartAudioTime);
        if (this._chainIndex === 0) {
          this._emit("loop");
        }
      } else {
        this._emit("loop");
      }
      const nextStartTick = isMultiPattern ? 0 : this._loopStartTick;
      this._clock.seekAt(nextStartTick, restartAudioTime);
      this._resetRepeatEvents(nextStartTick);
      const overflowToTick = this._clock.audioTimeToTick(windowEnd);
      this._scheduleWindow(nextStartTick, overflowToTick);
      this._scheduledThrough = windowEnd;
      return;
    }
    this._scheduleWindow(fromTick, toTick);
    this._scheduledThrough = windowEnd;
    if (!this._loop && !this._endScheduled && isLastInChain && patternEndTick > 0 && toTick >= patternEndTick) {
      this._endScheduled = true;
      const endAudioTime = this._clock.tickToAudioTime(patternEndTick);
      const delay = Math.max(0, (endAudioTime - now) * 1e3);
      setTimeout(() => {
        this._stopLoop();
        this._clock.stop();
        this._emit("end");
        this._emit("statechange", "stopped");
      }, delay);
    }
  }
  _scheduleWindow(fromTick, toTick) {
    var _a, _b, _c, _d;
    const tracks = this._currentPattern().tracks;
    const anySolo = tracks.some(t => t.solo);
    for (let trackIndex = 0; trackIndex < tracks.length; trackIndex++) {
      const track = tracks[trackIndex];
      if (track.muted) continue;
      if (anySolo && !track.solo) continue;
      const trackHumanize = (_a = track.humanize) != null ? _a : this._humanize;
      for (let noteIndex = 0; noteIndex < track.notes.length; noteIndex++) {
        const note = track.notes[noteIndex];
        const noteTick = parseTicks(note.at, this._ppq, this._timeSignature);
        if (noteTick < fromTick || noteTick >= toTick) continue;
        if (note.chance !== void 0 && note.chance < 100) {
          if (Math.random() * 100 >= note.chance) continue;
        }
        const audioTime = this._clock.tickToAudioTime(noteTick);
        const durationSec = note.duration !== void 0 ? this._clock.ticksToSeconds(parseTicks(note.duration, this._ppq, this._timeSignature)) : void 0;
        const timingOffset = trackHumanize.timing ? (Math.random() * 2 - 1) * trackHumanize.timing / 1e3 : 0;
        const velocityOffset = trackHumanize.velocity ? Math.round((Math.random() * 2 - 1) * trackHumanize.velocity) : 0;
        const baseNoteId = (_b = note.id) != null ? _b : noteIndex;
        const noteEvent = {
          noteId: baseNoteId,
          trackIndex,
          noteIndex,
          note
        };
        const ratchetCount = note.ratchet && note.ratchet > 1 && durationSec !== void 0 ? Math.floor(note.ratchet) : 1;
        const ratchetDecay = (_c = note.ratchetVelocityDecay) != null ? _c : 0;
        const ratchetStepSec = ratchetCount > 1 && durationSec !== void 0 ? durationSec / ratchetCount : 0;
        const ratchetDurationSec = ratchetCount > 1 ? ratchetStepSec : durationSec;
        for (let r = 0; r < ratchetCount; r++) {
          const ratchetOffsetSec = r * ratchetStepSec;
          const ratchetVelocityScale = ratchetCount > 1 ? Math.pow(1 - ratchetDecay, r) : 1;
          const subNoteId = ratchetCount > 1 ? `${baseNoteId}#${r}` : baseNoteId;
          const result = track.instrument.start({
            note: note.note,
            time: Math.max(0, audioTime + timingOffset + ratchetOffsetSec),
            duration: ratchetDurationSec,
            velocity: ((_d = note.velocity) != null ? _d : 100) * track.volume * ratchetVelocityScale + velocityOffset,
            noteId: subNoteId,
            onStart: () => this._emit("noteOn", noteEvent),
            onEnded: () => {
              this._activeVoices.delete(subNoteId);
              this._emit("noteOff", noteEvent);
            }
          });
          if (typeof result === "function") {
            this._activeVoices.set(subNoteId, result);
          }
        }
      }
    }
    var _iterator27 = _createForOfIteratorHelper(this._repeatEvents),
      _step27;
    try {
      for (_iterator27.s(); !(_step27 = _iterator27.n()).done;) {
        const rep = _step27.value;
        while (rep.nextTick >= fromTick && rep.nextTick < toTick) {
          rep.callback(this._clock.tickToAudioTime(rep.nextTick));
          rep.nextTick += rep.intervalTicks;
        }
      }
    } catch (err) {
      _iterator27.e(err);
    } finally {
      _iterator27.f();
    }
    this._emitBeatsInWindow(fromTick, toTick);
    this._emitStepsInWindow(fromTick, toTick);
  }
  _emitStepsInWindow(fromTick, toTick) {
    if (!this._stepTicks) return;
    const firstStep = Math.ceil((fromTick - 1e-3) / this._stepTicks) * this._stepTicks;
    for (let t = firstStep; t < toTick; t += this._stepTicks) {
      if (t < 0) continue;
      const stepIndex = Math.floor(t / this._stepTicks);
      const audioTime = this._clock.tickToAudioTime(t);
      this._emit("step", stepIndex, audioTime);
    }
  }
  _emitBeatsInWindow(fromTick, toTick) {
    const beatTicks = this._ppq * (4 / this._timeSignature.denominator);
    const barTicks = beatTicks * this._timeSignature.numerator;
    const firstBeat = Math.ceil((fromTick - 1e-3) / beatTicks) * beatTicks;
    for (let t = firstBeat; t < toTick; t += beatTicks) {
      if (t < 0) continue;
      const audioTime = this._clock.tickToAudioTime(t);
      const beat = Math.floor(t / beatTicks) + 1;
      this._emit("beat", beat, audioTime);
      if (t % barTicks === 0) {
        const bar = Math.floor(t / barTicks) + 1;
        this._emit("bar", bar, audioTime);
      }
    }
  }
  _emit(event) {
    const handlers = this._listeners.get(event);
    if (handlers) {
      for (var _len2 = arguments.length, args = new Array(_len2 > 1 ? _len2 - 1 : 0), _key2 = 1; _key2 < _len2; _key2++) {
        args[_key2 - 1] = arguments[_key2];
      }
      var _iterator28 = _createForOfIteratorHelper(handlers),
        _step28;
      try {
        for (_iterator28.s(); !(_step28 = _iterator28.n()).done;) {
          const fn = _step28.value;
          fn(...args);
        }
      } catch (err) {
        _iterator28.e(err);
      } finally {
        _iterator28.f();
      }
    }
  }
  _emitStateChange(state) {
    const eventName = state === "playing" ? "start" : state === "paused" ? "pause" : "stop";
    this._emit(eventName);
    this._emit("statechange", state);
  }
  _tickToPosition(tick) {
    const beatTicks = this._ppq * (4 / this._timeSignature.denominator);
    const barTicks = beatTicks * this._timeSignature.numerator;
    const bar = Math.floor(tick / barTicks) + 1;
    const ticksInBar = tick % barTicks;
    const beat = Math.floor(ticksInBar / beatTicks) + 1;
    const ticksInBeat = Math.round(ticksInBar % beatTicks);
    return `${bar}:${beat}:${ticksInBeat}`;
  }
  _resetRepeatEvents(fromTick) {
    var _iterator29 = _createForOfIteratorHelper(this._repeatEvents),
      _step29;
    try {
      for (_iterator29.s(); !(_step29 = _iterator29.n()).done;) {
        const rep = _step29.value;
        rep.nextTick = rep.startTick;
        if (fromTick > rep.startTick && rep.intervalTicks > 0) {
          const steps = Math.ceil((fromTick - rep.startTick) / rep.intervalTicks);
          rep.nextTick = rep.startTick + steps * rep.intervalTicks;
        }
      }
    } catch (err) {
      _iterator29.e(err);
    } finally {
      _iterator29.f();
    }
  }
};
var Sequencer = exports.Sequencer = asConstructable(SequencerImpl);
function sfzToPreset(sfzText, options) {
  var _a;
  const formats = (_a = options.formats) != null ? _a : ["ogg", "m4a"];
  const tokens = tokenize(resolveDefines(sfzText));
  let mode = "global";
  const globalProps = {};
  let groupProps = {};
  let regionProps = {};
  const groups = [];
  let currentGroup = null;
  function closeScope() {
    if (mode === "global") {
      Object.assign(globalProps, regionProps);
    } else if (mode === "group") {
      groupProps = __spreadValues({}, regionProps);
      currentGroup = buildGroup(groupProps);
      groups.push(currentGroup);
    } else if (mode === "region") {
      const merged = __spreadValues(__spreadValues(__spreadValues({}, globalProps), groupProps), regionProps);
      const region = buildRegion(merged, options.pathFromSampleName);
      if (region) {
        if (!currentGroup) {
          currentGroup = {
            regions: []
          };
          groups.push(currentGroup);
        }
        currentGroup.regions.push(region);
      }
    }
    regionProps = {};
  }
  var _iterator30 = _createForOfIteratorHelper(tokens),
    _step30;
  try {
    for (_iterator30.s(); !(_step30 = _iterator30.n()).done;) {
      const token = _step30.value;
      if (token.type === "header") {
        closeScope();
        mode = token.value;
        if (mode === "group") {
          groupProps = {};
          currentGroup = null;
        }
      } else {
        regionProps[token.key] = token.value;
      }
    }
  } catch (err) {
    _iterator30.e(err);
  } finally {
    _iterator30.f();
  }
  closeScope();
  const nonEmptyGroups = groups.filter(g => g.regions.length > 0);
  return {
    samples: {
      baseUrl: options.baseUrl,
      formats
    },
    groups: nonEmptyGroups
  };
}
function buildGroup(props) {
  const group = {
    regions: []
  };
  const lokey = num(props, "lokey");
  const hikey = num(props, "hikey");
  if (lokey !== void 0 && hikey !== void 0) {
    group.keyRange = [lokey, hikey];
  }
  const lovel = num(props, "lovel");
  const hivel = num(props, "hivel");
  if (lovel !== void 0 && hivel !== void 0) {
    group.velRange = [lovel, hivel];
  }
  const seqLength = num(props, "seq_length");
  if (seqLength !== void 0) group.seqLength = seqLength;
  const groupNum = num(props, "group");
  if (groupNum !== void 0) group.group = groupNum;
  const offBy = num(props, "off_by");
  if (offBy !== void 0) group.offBy = offBy;
  const volume = num(props, "volume");
  if (volume !== void 0) group.volume = volume;
  const ampRelease = num(props, "ampeg_release");
  if (ampRelease !== void 0) group.ampRelease = ampRelease;
  const tune = num(props, "tune");
  if (tune !== void 0) group.tune = tune / 100;
  return group;
}
function buildRegion(props, pathFromSampleName) {
  const sampleRaw = str(props, "sample");
  if (!sampleRaw) return null;
  const sample = pathFromSampleName(sampleRaw);
  const region = {
    sample
  };
  const key = num(props, "key");
  if (key !== void 0) {
    region.key = key;
  } else {
    const lokey = num(props, "lokey");
    const hikey = num(props, "hikey");
    if (lokey !== void 0 && hikey !== void 0) {
      region.keyRange = [lokey, hikey];
    }
  }
  const pitchKeycenter = num(props, "pitch_keycenter");
  if (pitchKeycenter !== void 0) {
    region.pitch = pitchKeycenter;
  } else if (region.keyRange) {
    region.pitch = region.keyRange[0];
  } else if (key !== void 0) {
    region.pitch = key;
  }
  const lovel = num(props, "lovel");
  const hivel = num(props, "hivel");
  if (lovel !== void 0 && hivel !== void 0) {
    region.velRange = [lovel, hivel];
  }
  const seqPosition = num(props, "seq_position");
  if (seqPosition !== void 0) region.seqPosition = seqPosition;
  const groupNum = num(props, "group");
  if (groupNum !== void 0) region.group = groupNum;
  const offBy = num(props, "off_by");
  if (offBy !== void 0) region.offBy = offBy;
  const volume = num(props, "volume");
  if (volume !== void 0) region.volume = volume;
  const tune = num(props, "tune");
  if (tune !== void 0) region.tune = tune / 100;
  const ampRelease = num(props, "ampeg_release");
  if (ampRelease !== void 0) region.ampRelease = ampRelease;
  return region;
}
function resolveDefines(sfz) {
  const defines = {};
  const lines = sfz.split("\n");
  const output = [];
  var _iterator31 = _createForOfIteratorHelper(lines),
    _step31;
  try {
    for (_iterator31.s(); !(_step31 = _iterator31.n()).done;) {
      const line = _step31.value;
      const trimmed = line.trim();
      const match = trimmed.match(/^#define\s+(\$\w+)\s+(.+)$/);
      if (match) {
        defines[match[1]] = match[2].trim();
      } else {
        output.push(line);
      }
    }
  } catch (err) {
    _iterator31.e(err);
  } finally {
    _iterator31.f();
  }
  let result = output.join("\n");
  for (var _i9 = 0, _Object$entries3 = Object.entries(defines); _i9 < _Object$entries3.length; _i9++) {
    const _Object$entries3$_i = _slicedToArray(_Object$entries3[_i9], 2),
      key = _Object$entries3$_i[0],
      value = _Object$entries3$_i[1];
    result = result.split(key).join(value);
  }
  return result;
}
function tokenize(sfz) {
  const tokens = [];
  var _iterator32 = _createForOfIteratorHelper(sfz.split("\n")),
    _step32;
  try {
    for (_iterator32.s(); !(_step32 = _iterator32.n()).done;) {
      let line = _step32.value;
      const commentIdx = line.indexOf("//");
      if (commentIdx >= 0) line = line.slice(0, commentIdx);
      line = line.trim();
      if (!line) continue;
      let pos = 0;
      while (pos < line.length) {
        while (pos < line.length && line[pos] === " ") pos++;
        if (pos >= line.length) break;
        if (line[pos] === "<") {
          const end = line.indexOf(">", pos);
          if (end < 0) break;
          const headerName = line.slice(pos + 1, end).trim().toLowerCase();
          tokens.push({
            type: "header",
            value: headerName
          });
          pos = end + 1;
          continue;
        }
        const eqIdx = line.indexOf("=", pos);
        if (eqIdx < 0) break;
        const key = line.slice(pos, eqIdx).trim();
        let valueEnd = eqIdx + 1;
        const rest = line.slice(eqIdx + 1);
        const nextKeyMatch = rest.match(/\s+\S+=\S/);
        let rawValue;
        if (nextKeyMatch && nextKeyMatch.index !== void 0) {
          rawValue = rest.slice(0, nextKeyMatch.index).trim();
          valueEnd = eqIdx + 1 + nextKeyMatch.index + nextKeyMatch[0].length - nextKeyMatch[0].trimStart().length;
        } else {
          rawValue = rest.trim();
          valueEnd = line.length;
        }
        if (key && rawValue !== void 0) {
          const numVal = Number(rawValue);
          tokens.push({
            type: "prop",
            key,
            value: isNaN(numVal) ? rawValue : numVal
          });
        }
        pos = valueEnd;
      }
    }
  } catch (err) {
    _iterator32.e(err);
  } finally {
    _iterator32.f();
  }
  return tokens;
}
function num(props, key) {
  const v = props[key];
  if (typeof v === "number") return v;
  return void 0;
}
function str(props, key) {
  const v = props[key];
  if (typeof v === "string") return v;
  return void 0;
}
function fetchOk(url) {
  return __async(this, null, function* () {
    const res = yield fetch(url);
    if (!res.ok) {
      throw new Error(`smplr: failed to fetch ${url} (${res.status} ${res.statusText})`);
    }
    return res;
  });
}
function createTremolo(context, depth) {
  const input = context.createGain();
  const output = context.createGain();
  input.channelCount = 2;
  input.channelCountMode = "explicit";
  const splitter = context.createChannelSplitter(2);
  const ampL = context.createGain();
  const ampR = context.createGain();
  const merger = context.createChannelMerger(2);
  const lfoL = context.createOscillator();
  lfoL.type = "sine";
  lfoL.frequency.value = 1;
  lfoL.start();
  const lfoLAmp = context.createGain();
  const lfoR = context.createOscillator();
  lfoR.type = "sine";
  lfoR.frequency.value = 1.1;
  lfoR.start();
  const lfoRAmp = context.createGain();
  input.connect(splitter);
  splitter.connect(ampL, 0);
  splitter.connect(ampR, 1);
  ampL.connect(merger, 0, 0);
  ampR.connect(merger, 0, 1);
  lfoL.connect(lfoLAmp);
  lfoLAmp.connect(ampL.gain);
  lfoR.connect(lfoRAmp);
  lfoRAmp.connect(ampR.gain);
  merger.connect(output);
  const unsubscribe = depth(depth2 => {
    lfoLAmp.gain.value = depth2;
    lfoRAmp.gain.value = depth2;
  });
  input.disconnect = () => {
    unsubscribe();
    lfoL.stop();
    lfoR.stop();
    input.disconnect(splitter);
    splitter.disconnect(ampL, 0);
    splitter.disconnect(ampR, 1);
    ampL.disconnect(merger, 0, 0);
    ampR.disconnect(merger, 0, 1);
    lfoL.disconnect(lfoLAmp);
    lfoLAmp.disconnect(ampL.gain);
    lfoR.disconnect(lfoRAmp);
    lfoRAmp.disconnect(ampR.gain);
    merger.disconnect(output);
  };
  return {
    input,
    output
  };
}
function getElectricPianoNames() {
  return Object.keys(INSTRUMENTS2);
}
function gsPath(name) {
  return "samples/" + name.replace(/\.\w+$/, "");
}
function vcslPath(name) {
  return name.replace(/\.\w+$/, "");
}
var GS_BASE = "https://smpldsnds.github.io/sfzinstruments-greg-sullivan-e-pianos";
var INSTRUMENTS2 = {
  CP80: {
    sfzUrl: `${GS_BASE}/cp80/CP80.sfz`,
    baseUrl: `${GS_BASE}/cp80`,
    pathFromSampleName: gsPath
  },
  PianetT: {
    sfzUrl: `${GS_BASE}/planet-t/Pianet T.sfz`,
    baseUrl: `${GS_BASE}/planet-t`,
    pathFromSampleName: gsPath
  },
  WurlitzerEP200: {
    sfzUrl: `${GS_BASE}/wurlitzer-ep200/Wurlitzer EP200.sfz`,
    baseUrl: `${GS_BASE}/wurlitzer-ep200`,
    pathFromSampleName: gsPath
  },
  TX81Z: {
    sfzUrl: "https://smpldsnds.github.io/sgossner-vcsl/Electrophones/TX81Z - FM Piano.sfz",
    baseUrl: "https://smpldsnds.github.io/sgossner-vcsl/Electrophones",
    pathFromSampleName: vcslPath
  }
};
var ElectricPiano = exports.ElectricPiano = Instrument((ctx, options, smplr) => {
  const config = INSTRUMENTS2[options.instrument];
  if (!config) {
    throw new Error(`Unknown electric piano: "${options.instrument}". Valid names: ${Object.keys(INSTRUMENTS2).join(", ")}`);
  }
  const depth = createControl(0);
  const tremolo = {
    level: level => depth.set(midiVelToGain(level))
  };
  const tremoloNode = createTremolo(ctx, depth.subscribe);
  smplr.output.addInsert(tremoloNode);
  const ready = fetchOk(config.sfzUrl).then(r => r.text()).then(sfzText => {
    var _a;
    return smplr.loadInstrument(sfzToPreset(sfzText, {
      baseUrl: config.baseUrl,
      pathFromSampleName: config.pathFromSampleName,
      formats: (_a = options.formats) != null ? _a : ["ogg", "m4a"]
    }));
  });
  return {
    extras: {
      tremolo
    },
    ready
  };
});
var VCSL_BASE_URL = "https://smpldsnds.github.io/sgossner-vcsl";
var instrumentsPromise;
function getVersilianInstruments() {
  return instrumentsPromise != null ? instrumentsPromise : instrumentsPromise = fetchOk(VCSL_BASE_URL + "/sfz_files.json").then(res => res.json());
}
var Versilian = exports.Versilian = Instrument(function (ctx) {
  let options = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
  let smplr = arguments.length > 2 ? arguments[2] : undefined;
  return loadVersilianInstrument(smplr, options);
});
function loadVersilianInstrument(smplr, options) {
  var _a;
  const instrument = (_a = options.instrument) != null ? _a : "Strings/Violin/Violin - Arco";
  const sfzUrl = `${VCSL_BASE_URL}/${instrument}.sfz`;
  const base = instrument.slice(0, instrument.lastIndexOf("/") + 1);
  const sampleBaseUrl2 = `${VCSL_BASE_URL}/${base}`;
  return fetchOk(sfzUrl).then(r => r.text()).then(sfzText => smplr.loadInstrument(sfzToPreset(sfzText, {
    baseUrl: sampleBaseUrl2,
    pathFromSampleName: name => name.replace(/\.wav$/i, ""),
    formats: ["ogg", "m4a"]
  })));
}
function getMalletNames() {
  return Object.keys(NAME_TO_PATH);
}
var Mallet = exports.Mallet = Instrument(function (ctx) {
  let options = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
  let smplr = arguments.length > 2 ? arguments[2] : undefined;
  var _a;
  return loadVersilianInstrument(smplr, __spreadProps(__spreadValues({}, options), {
    instrument: NAME_TO_PATH[(_a = options.instrument) != null ? _a : ""]
  }));
});
var NAME_TO_PATH = exports.NAME_TO_PATH = {
  "Balafon - Hard Mallet": "Idiophones/Struck Idiophones/Balafon - Hard Mallet",
  "Balafon - Keyswitch": "Idiophones/Struck Idiophones/Balafon - Keyswitch",
  "Balafon - Soft Mallet": "Idiophones/Struck Idiophones/Balafon - Soft Mallet",
  "Balafon - Traditional Mallet": "Idiophones/Struck Idiophones/Balafon - Traditional Mallet",
  "Tubular Bells 1": "Idiophones/Struck Idiophones/Tubular Bells 1",
  "Tubular Bells 2": "Idiophones/Struck Idiophones/Tubular Bells 2",
  "Vibraphone - Bowed": "Idiophones/Struck Idiophones/Vibraphone - Bowed",
  "Vibraphone - Hard Mallets": "Idiophones/Struck Idiophones/Vibraphone - Hard Mallets",
  "Vibraphone - Keyswitch": "Idiophones/Struck Idiophones/Vibraphone - Keyswitch",
  "Vibraphone - Soft Mallets": "Idiophones/Struck Idiophones/Vibraphone - Soft Mallets",
  "Xylophone - Hard Mallets": "Idiophones/Struck Idiophones/Xylophone - Hard Mallets",
  "Xylophone - Keyswitch": "Idiophones/Struck Idiophones/Xylophone - Keyswitch",
  "Xylophone - Medium Mallets": "Idiophones/Struck Idiophones/Xylophone - Medium Mallets",
  "Xylophone - Soft Mallets": "Idiophones/Struck Idiophones/Xylophone - Soft Mallets"
};
function spreadKeyRanges(samples) {
  if (samples.length === 0) return [];
  const sorted = [...samples].sort((_ref5, _ref6) => {
    let _ref7 = _slicedToArray(_ref5, 1),
      a = _ref7[0];
    let _ref8 = _slicedToArray(_ref6, 1),
      b = _ref8[0];
    return a - b;
  });
  return sorted.map((_ref9, i) => {
    let _ref0 = _slicedToArray(_ref9, 2),
      midi = _ref0[0],
      name = _ref0[1];
    const low = i === 0 ? 0 : Math.floor((sorted[i - 1][0] + midi) / 2) + 1;
    const high = i === sorted.length - 1 ? 127 : Math.floor((midi + sorted[i + 1][0]) / 2);
    return {
      keyRange: [low, high],
      pitch: midi,
      sample: name
    };
  });
}
var INSTRUMENT_VARIATIONS = {
  "300 STRINGS CELLO": ["300 STRINGS", "CELL"],
  "300 STRINGS VIOLA": ["300 STRINGS", "VIOL"]
};
function getMellotronNames() {
  return ["300 STRINGS CELLO", "300 STRINGS VIOLA", "8VOICE CHOIR", "BASSA+STRNGS", "BOYS CHOIR", "CHA CHA FLT", "CHM CLARINET", "CHMB 3 VLNS", "CHMB ALTOSAX", "CHMB FEMALE", "CHMB MALE VC", "CHMB TNR SAX", "CHMB TRMBONE", "CHMB TRUMPET", "CHMBLN CELLO", "CHMBLN FLUTE", "CHMBLN OBOE", "DIXIE+TRMBN", "FOXTROT+SAX", "HALFSP.BRASS", "MIXED STRGS", "MKII BRASS", "MKII GUITAR", "MKII ORGAN", "MKII SAX", "MKII VIBES", "MKII VIOLINS", "MOVE BS+STGS", "STRGS+BRASS", "TROMB+TRMPT", "TRON 16VLNS", "TRON CELLO", "TRON FLUTE", "TRON VIOLA"];
}
var Mellotron = exports.Mellotron = Instrument(function (ctx) {
  let options = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
  let smplr = arguments.length > 2 ? arguments[2] : undefined;
  var _a;
  const instrument = (_a = options.instrument) != null ? _a : "MKII VIOLINS";
  const variation = INSTRUMENT_VARIATIONS[instrument];
  const instrumentName = variation ? variation[0] : instrument;
  const baseUrl = `https://smpldsnds.github.io/archiveorg-mellotron/${instrumentName}/`;
  return fetchOk(baseUrl + "files.json").then(r => r.json()).then(names => smplr.loadInstrument(mellotronToPreset(names, {
    instrument: instrumentName,
    variation: variation == null ? void 0 : variation[1]
  })));
});
function mellotronToPreset(sampleNames2, config) {
  var _a;
  const entries = [];
  var _iterator33 = _createForOfIteratorHelper(sampleNames2),
    _step33;
  try {
    for (_iterator33.s(); !(_step33 = _iterator33.n()).done;) {
      const sampleName = _step33.value;
      if (config.variation && !sampleName.includes(config.variation)) continue;
      const midi = toMidi((_a = sampleName.split(" ")[0]) != null ? _a : "");
      if (midi === void 0) continue;
      entries.push([midi, sampleName]);
    }
  } catch (err) {
    _iterator33.e(err);
  } finally {
    _iterator33.f();
  }
  const spread = spreadKeyRanges(entries);
  const baseUrl = `https://smpldsnds.github.io/archiveorg-mellotron/${config.instrument}/`;
  const regions = spread.map(_ref1 => {
    let keyRange = _ref1.keyRange,
      pitch = _ref1.pitch,
      sample = _ref1.sample;
    return {
      sample,
      keyRange,
      pitch,
      loopAuto: {
        startRatio: 0.1,
        endRatio: 0.9
      }
    };
  });
  return {
    samples: {
      baseUrl,
      formats: ["ogg", "m4a"]
    },
    groups: [{
      regions
    }]
  };
}
var PROCESSOR = `"use strict";(()=>{var f=class extends AudioWorkletProcessor{_pDLength;_preDelay;_pDWrite;_lp1;_lp2;_lp3;_excPhase;_taps;_Delays;sampleRate;static get parameterDescriptors(){return[["preDelay",0,0,sampleRate-1,"k-rate"],["bandwidth",.9999,0,1,"k-rate"],["inputDiffusion1",.75,0,1,"k-rate"],["inputDiffusion2",.625,0,1,"k-rate"],["decay",.5,0,1,"k-rate"],["decayDiffusion1",.7,0,.999999,"k-rate"],["decayDiffusion2",.5,0,.999999,"k-rate"],["damping",.005,0,1,"k-rate"],["excursionRate",.5,0,2,"k-rate"],["excursionDepth",.7,0,2,"k-rate"],["wet",1,0,1,"k-rate"],["dry",0,0,1,"k-rate"]].map(e=>new Object({name:e[0],defaultValue:e[1],minValue:e[2],maxValue:e[3],automationRate:e[4]}))}constructor(e){super(),this.sampleRate=sampleRate,this._Delays=[],this._pDLength=sampleRate+(128-sampleRate%128),this._preDelay=new Float32Array(this._pDLength),this._pDWrite=0,this._lp1=0,this._lp2=0,this._lp3=0,this._excPhase=0,[.004771345,.003595309,.012734787,.009307483,.022579886,.149625349,.060481839,.1249958,.030509727,.141695508,.089244313,.106280031].forEach(a=>this.makeDelay(a,sampleRate)),this._taps=Int16Array.from([.008937872,.099929438,.064278754,.067067639,.066866033,.006283391,.035818689,.011861161,.121870905,.041262054,.08981553,.070931756,.011256342,.004065724],a=>Math.round(a*sampleRate))}makeDelay(e,a){let t=Math.round(e*a),s=2**Math.ceil(Math.log2(t));this._Delays.push([new Float32Array(s),t-1,0,s-1])}writeDelay(e,a){return this._Delays[e][0][this._Delays[e][1]]=a}readDelay(e){return this._Delays[e][0][this._Delays[e][2]]}readDelayAt(e,a){let t=this._Delays[e];return t[0][t[2]+a&t[3]]}readDelayCAt(e,a){let t=this._Delays[e],s=a-~~a,d=~~a+t[2]-1,r=t[3],D=t[0][d++&r],l=t[0][d++&r],h=t[0][d++&r],y=t[0][d&r],u=(3*(l-h)-D+y)/2,m=2*h+D-(5*l+y)/2,c=(h-D)/2;return((u*s+m)*s+c)*s+l}process(e,a,t){let s=~~t.preDelay[0],d=t.bandwidth[0],r=t.inputDiffusion1[0],D=t.inputDiffusion2[0],l=t.decay[0],h=t.decayDiffusion1[0],y=t.decayDiffusion2[0],u=1-t.damping[0],m=t.excursionRate[0]/sampleRate,c=t.excursionDepth[0]*sampleRate/1e3,w=t.wet[0]*.6,A=t.dry[0];if(e[0].length==2)for(let i=127;i>=0;i--)this._preDelay[this._pDWrite+i]=(e[0][0][i]+e[0][1][i])*.5,a[0][0][i]=e[0][0][i]*A,a[0][1][i]=e[0][1][i]*A;else if(e[0].length>0){this._preDelay.set(e[0][0],this._pDWrite);for(let i=127;i>=0;i--)a[0][0][i]=a[0][1][i]=e[0][0][i]*A}else this._preDelay.set(new Float32Array(128),this._pDWrite);let o=0;for(;o<128;){let i=0,b=0;this._lp1+=d*(this._preDelay[(this._pDLength+this._pDWrite-s+o)%this._pDLength]-this._lp1);let p=this.writeDelay(0,this._lp1-r*this.readDelay(0));p=this.writeDelay(1,r*(p-this.readDelay(1))+this.readDelay(0)),p=this.writeDelay(2,r*p+this.readDelay(1)-D*this.readDelay(2)),p=this.writeDelay(3,D*(p-this.readDelay(3))+this.readDelay(2));let k=D*p+this.readDelay(3),g=c*(1+Math.cos(this._excPhase*6.28)),x=c*(1+Math.sin(this._excPhase*6.2847)),_=this.writeDelay(4,k+l*this.readDelay(11)+h*this.readDelayCAt(4,g));this.writeDelay(5,this.readDelayCAt(4,g)-h*_),this._lp2+=u*(this.readDelay(5)-this._lp2),_=this.writeDelay(6,l*this._lp2-y*this.readDelay(6)),this.writeDelay(7,this.readDelay(6)+y*_),_=this.writeDelay(8,k+l*this.readDelay(7)+h*this.readDelayCAt(8,x)),this.writeDelay(9,this.readDelayCAt(8,x)-h*_),this._lp3+=u*(this.readDelay(9)-this._lp3),_=this.writeDelay(10,l*this._lp3-y*this.readDelay(10)),this.writeDelay(11,this.readDelay(10)+y*_),i=this.readDelayAt(9,this._taps[0])+this.readDelayAt(9,this._taps[1])-this.readDelayAt(10,this._taps[2])+this.readDelayAt(11,this._taps[3])-this.readDelayAt(5,this._taps[4])-this.readDelayAt(6,this._taps[5])-this.readDelayAt(7,this._taps[6]),b=this.readDelayAt(5,this._taps[7])+this.readDelayAt(5,this._taps[8])-this.readDelayAt(6,this._taps[9])+this.readDelayAt(7,this._taps[10])-this.readDelayAt(9,this._taps[11])-this.readDelayAt(10,this._taps[12])-this.readDelayAt(11,this._taps[13]),a[0][0][o]+=i*w,a[0][1][o]+=b*w,this._excPhase+=m,o++;for(let R=0,n=this._Delays[0];R<this._Delays.length;n=this._Delays[++R])n[1]=n[1]+1&n[3],n[2]=n[2]+1&n[3]}return this._pDWrite=(this._pDWrite+128)%this._pDLength,!0}};registerProcessor("DattorroReverb",f);})();`;
var PARAMS = ["preDelay", "bandwidth", "inputDiffusion1", "inputDiffusion2", "decay", "decayDiffusion1", "decayDiffusion2", "damping", "excursionRate", "excursionDepth", "wet", "dry"];
var init = new WeakMap();
function createDattorroReverbEffect(context) {
  return __async(this, null, function* () {
    if (!context.audioWorklet) {
      console.warn("AudioWorklet not supported in this context. Reverb not available.");
      return void 0;
    }
    let ready = init.get(context);
    if (!ready) {
      const blob = new Blob([PROCESSOR], {
        type: "application/javascript"
      });
      const url = URL.createObjectURL(blob);
      ready = context.audioWorklet.addModule(url).finally(() => URL.revokeObjectURL(url));
      init.set(context, ready);
    }
    yield ready;
    const reverb = new AudioWorkletNode(context, "DattorroReverb", {
      outputChannelCount: [2]
    });
    return reverb;
  });
}
var _effect, _ready, _output;
var ReverbImpl = class {
  constructor(context) {
    __privateAdd(this, _effect);
    __privateAdd(this, _ready);
    __privateAdd(this, _output);
    this.input = context.createGain();
    __privateSet(this, _output, context.destination);
    __privateSet(this, _ready, createDattorroReverbEffect(context).then(reverb => {
      if (reverb) {
        this.input.connect(reverb);
        reverb.connect(__privateGet(this, _output));
        __privateSet(this, _effect, reverb);
      }
      return this;
    }));
  }
  get paramNames() {
    return PARAMS;
  }
  getParam(name) {
    var _a;
    return (_a = __privateGet(this, _effect)) == null ? void 0 : _a.parameters.get(name);
  }
  get isReady() {
    return __privateGet(this, _effect) !== void 0;
  }
  ready() {
    return __privateGet(this, _ready);
  }
  connect(output) {
    __privateSet(this, _output, output);
    __privateGet(this, _ready).then(() => {
      if (__privateGet(this, _effect)) {
        __privateGet(this, _effect).disconnect();
        __privateGet(this, _effect).connect(__privateGet(this, _output));
      }
    });
  }
};
_effect = new WeakMap();
_ready = new WeakMap();
_output = new WeakMap();
var Reverb = exports.Reverb = asConstructable(ReverbImpl);
function isSmplrPreset(x) {
  return typeof x === "object" && x !== null && "groups" in x && Array.isArray(x.groups);
}
var Sampler = exports.Sampler = Instrument(function (ctx) {
  let options = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
  let smplr = arguments.length > 2 ? arguments[2] : undefined;
  var _a, _b;
  const storage = (_a = options.storage) != null ? _a : HttpStorage;
  const loadFromInput = input => {
    if (isSmplrPreset(input)) {
      return smplr.loadInstrument(input);
    }
    return getSource(ctx, input).then(source => buildSamplerBuffers(source, ctx, storage, options)).then(_ref10 => {
      let json = _ref10.json,
        buffers = _ref10.buffers;
      return smplr.loadInstrument(json, buffers);
    });
  };
  const initialInput = "preset" in options && options.preset ? options.preset : (_b = options.buffers) != null ? _b : {};
  return {
    extras: {
      reload: loadFromInput
    },
    ready: loadFromInput(initialInput)
  };
});
function getSource(ctx, raw) {
  if (typeof raw === "function") {
    const ab = {};
    return raw(ctx, ab).then(() => ab);
  }
  return Promise.resolve(raw);
}
function buildSamplerBuffers(source, context, storage, options) {
  return __async(this, null, function* () {
    const _samplerToPreset = samplerToPreset(source, options),
      json = _samplerToPreset.json,
      urlMap = _samplerToPreset.urlMap,
      preloaded = _samplerToPreset.preloaded;
    yield Promise.all(Object.entries(urlMap).map(_0 => __async(null, [_0], function (_ref11) {
      let _ref12 = _slicedToArray(_ref11, 2),
        name = _ref12[0],
        url = _ref12[1];
      return function* () {
        const buffer = yield loadAudioBuffer(context, url, storage);
        if (buffer) preloaded.set(name, buffer);
      }();
    })));
    return {
      json,
      buffers: preloaded
    };
  });
}
function samplerToPreset(source) {
  let options = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
  const keys = Object.keys(source);
  const preloaded = new Map();
  const urlMap = {};
  const aliases = {};
  const midiEntries = [];
  const nonMidiKeys = [];
  for (var _i0 = 0, _keys = keys; _i0 < _keys.length; _i0++) {
    const key = _keys[_i0];
    const midi = toMidi(key);
    if (midi !== void 0) {
      midiEntries.push([midi, key]);
    } else {
      nonMidiKeys.push(key);
    }
  }
  const allMidi = nonMidiKeys.length === 0;
  const entries = [];
  if (allMidi && midiEntries.length > 0) {
    const spread = spreadKeyRanges(midiEntries.map(_ref13 => {
      let _ref14 = _slicedToArray(_ref13, 2),
        midi = _ref14[0],
        key = _ref14[1];
      return [midi, key];
    }));
    for (let i = 0; i < midiEntries.length; i++) {
      const _midiEntries$i = _slicedToArray(midiEntries[i], 2),
        midi = _midiEntries$i[0],
        key = _midiEntries$i[1];
      const _spread$i = spread[i],
        keyRange = _spread$i.keyRange,
        pitch = _spread$i.pitch;
      entries.push({
        midi,
        key,
        sampleName: key,
        keyRange,
        pitch
      });
    }
  } else {
    var _iterator34 = _createForOfIteratorHelper(midiEntries),
      _step34;
    try {
      for (_iterator34.s(); !(_step34 = _iterator34.n()).done;) {
        const _step34$value = _slicedToArray(_step34.value, 2),
          midi = _step34$value[0],
          key = _step34$value[1];
        entries.push({
          midi,
          key,
          sampleName: key,
          keyRange: [midi, midi],
          pitch: midi
        });
      }
    } catch (err) {
      _iterator34.e(err);
    } finally {
      _iterator34.f();
    }
    let seqMidi = 0;
    var _iterator35 = _createForOfIteratorHelper(nonMidiKeys),
      _step35;
    try {
      for (_iterator35.s(); !(_step35 = _iterator35.n()).done;) {
        const key = _step35.value;
        while (entries.some(e => e.midi === seqMidi)) seqMidi++;
        const midi = seqMidi++;
        aliases[key] = midi;
        entries.push({
          midi,
          key,
          sampleName: key,
          keyRange: [midi, midi],
          pitch: midi
        });
      }
    } catch (err) {
      _iterator35.e(err);
    } finally {
      _iterator35.f();
    }
  }
  for (var _i1 = 0, _entries = entries; _i1 < _entries.length; _i1++) {
    const _entries$_i = _entries[_i1],
      key = _entries$_i.key,
      sampleName = _entries$_i.sampleName;
    const value = source[key];
    if (value instanceof AudioBuffer) {
      preloaded.set(sampleName, value);
    } else if (typeof value === "string") {
      urlMap[sampleName] = value;
    }
  }
  const json = {
    samples: {
      baseUrl: "",
      formats: ["ogg"]
    },
    groups: [{
      regions: entries.map(_ref15 => {
        let sampleName = _ref15.sampleName,
          keyRange = _ref15.keyRange,
          pitch = _ref15.pitch;
        return {
          sample: sampleName,
          keyRange,
          pitch
        };
      })
    }],
    aliases: Object.keys(aliases).length > 0 ? aliases : void 0,
    defaults: {
      ampRelease: options.decayTime,
      lpfCutoffHz: options.lpfCutoffHz,
      detune: options.detune
    }
  };
  return {
    json,
    urlMap,
    preloaded
  };
}
function getSmolkenNames() {
  return ["Pizzicato", "Arco", "Switched"];
}
function getSmolkenUrl(instrument) {
  const FILES = {
    Arco: "arco",
    Pizzicato: "pizz",
    Switched: "switched"
  };
  return `https://smpldsnds.github.io/sfzinstruments-dsmolken-double-bass/d_smolken_rubner_bass_${FILES[instrument]}.sfz`;
}
var SMOLKEN_BASE_URL = "https://smpldsnds.github.io/sfzinstruments-dsmolken-double-bass";
var Smolken = exports.Smolken = Instrument(function (ctx) {
  let options = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
  let smplr = arguments.length > 2 ? arguments[2] : undefined;
  var _a;
  const sfzUrl = getSmolkenUrl((_a = options.instrument) != null ? _a : "Arco");
  return fetchOk(sfzUrl).then(r => r.text()).then(sfzText => smplr.loadInstrument(sfzToPreset(sfzText, {
    baseUrl: SMOLKEN_BASE_URL,
    pathFromSampleName: name => name.replace(/\\/g, "/").replace(/\.wav$/i, ""),
    formats: ["ogg", "m4a"]
  })));
});
function gleitzKitUrl(name, kit) {
  var _a;
  const format = (_a = findFirstSupportedFormat(["ogg", "mp3"])) != null ? _a : "mp3";
  console.debug(`Soundfont: using ${format} format for ${name}`);
  return `https://gleitz.github.io/midi-js-soundfonts/${kit}/${name}-${format}.js`;
}
var SOUNDFONT_KITS = ["MusyngKite", "FluidR3_GM"];
var DEFAULT_SOUNDFONT_KIT = SOUNDFONT_KITS[0];
var SOUNDFONT_INSTRUMENTS = ["accordion", "acoustic_bass", "acoustic_grand_piano", "acoustic_guitar_nylon", "acoustic_guitar_steel", "agogo", "alto_sax", "applause", "bagpipe", "banjo", "baritone_sax", "bassoon", "bird_tweet", "blown_bottle", "brass_section", "breath_noise", "bright_acoustic_piano", "celesta", "cello", "choir_aahs", "church_organ", "clarinet", "clavinet", "contrabass", "distortion_guitar", "drawbar_organ", "dulcimer", "electric_bass_finger", "electric_bass_pick", "electric_grand_piano", "electric_guitar_clean", "electric_guitar_jazz", "electric_guitar_muted", "electric_piano_1", "electric_piano_2", "english_horn", "fiddle", "flute", "french_horn", "fretless_bass", "fx_1_rain", "fx_2_soundtrack", "fx_3_crystal", "fx_4_atmosphere", "fx_5_brightness", "fx_6_goblins", "fx_7_echoes", "fx_8_scifi", "glockenspiel", "guitar_fret_noise", "guitar_harmonics", "gunshot", "harmonica", "harpsichord", "helicopter", "honkytonk_piano", "kalimba", "koto", "lead_1_square", "lead_2_sawtooth", "lead_3_calliope", "lead_4_chiff", "lead_5_charang", "lead_6_voice", "lead_7_fifths", "lead_8_bass__lead", "marimba", "melodic_tom", "music_box", "muted_trumpet", "oboe", "ocarina", "orchestra_hit", "orchestral_harp", "overdriven_guitar", "pad_1_new_age", "pad_2_warm", "pad_3_polysynth", "pad_4_choir", "pad_5_bowed", "pad_6_metallic", "pad_7_halo", "pad_8_sweep", "pan_flute", "percussive_organ", "piccolo", "pizzicato_strings", "recorder", "reed_organ", "reverse_cymbal", "rock_organ", "seashore", "shakuhachi", "shamisen", "shanai", "sitar", "slap_bass_1", "slap_bass_2", "soprano_sax", "steel_drums", "string_ensemble_1", "string_ensemble_2", "synth_bass_1", "synth_bass_2", "synth_brass_1", "synth_brass_2", "synth_choir", "synth_drum", "synth_strings_1", "synth_strings_2", "taiko_drum", "tango_accordion", "telephone_ring", "tenor_sax", "timpani", "tinkle_bell", "tremolo_strings", "trombone", "trumpet", "tuba", "tubular_bells", "vibraphone", "viola", "violin", "voice_oohs", "whistle", "woodblock", "xylophone"];
function getGoldstSoundfontLoopsUrl(instrument, kit) {
  if (instrument.startsWith("http")) return void 0;
  return `https://goldst.dev/midi-js-soundfonts/${kit}/${instrument}-loop.json`;
}
function fetchSoundfontLoopData(url) {
  let sampleRate = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 44100;
  return __async(this, null, function* () {
    if (!url) return void 0;
    try {
      const req = yield fetchOk(url);
      const raw = yield req.json();
      const loopData = {};
      Object.keys(raw).forEach(key => {
        const midi = toMidi(key);
        if (midi === void 0) return;
        const offsets = raw[key];
        loopData[midi] = [offsets[0] / sampleRate, offsets[1] / sampleRate];
      });
      return loopData;
    } catch (err) {
      return void 0;
    }
  });
}
function getSoundfontKits() {
  return SOUNDFONT_KITS;
}
function getSoundfontNames() {
  return SOUNDFONT_INSTRUMENTS;
}
var Soundfont = exports.Soundfont = Instrument(function (ctx) {
  let options = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
  let smplr = arguments.length > 2 ? arguments[2] : undefined;
  const config = getSoundfontConfig(options);
  const gain = ctx.createGain();
  gain.gain.value = config.extraGain;
  smplr.output.addInsert(gain);
  return loadSoundfontData(ctx, config, options.notesToLoad).then(_ref16 => {
    let preset = _ref16.preset,
      buffers = _ref16.buffers;
    return smplr.loadInstrument(preset, buffers);
  });
});
function loadSoundfontData(context, config, notesToLoad) {
  return __async(this, null, function* () {
    const _yield$Promise$all = yield Promise.all([fetchMidiJs(config), fetchSoundfontLoopData(config.loopDataUrl)]),
      _yield$Promise$all2 = _slicedToArray(_yield$Promise$all, 2),
      json = _yield$Promise$all2[0],
      loopData = _yield$Promise$all2[1];
    const noteNames = Object.keys(json).filter(noteName => toMidi(noteName) !== void 0);
    const buffers = new Map();
    const failed = new Set();
    while (true) {
      const preset = soundfontToPreset(noteNames.filter(noteName => !failed.has(noteName)), loopData);
      const missing = sampleNames(filterPreset(preset, notesToLoad).preset).filter(noteName => !buffers.has(noteName));
      if (missing.length === 0) return {
        preset,
        buffers
      };
      yield Promise.all(missing.map(noteName => __async(null, null, function* () {
        const buffer = yield decodeNote(context, noteName, json[noteName]);
        if (buffer) buffers.set(noteName, buffer);else failed.add(noteName);
      })));
    }
  });
}
function fetchMidiJs(config) {
  return __async(this, null, function* () {
    const sourceFile = yield (yield config.storage.fetch(config.instrumentUrl)).text();
    return midiJsToJson(sourceFile);
  });
}
function decodeNote(context, noteName, data) {
  return __async(this, null, function* () {
    try {
      const audioData = base64ToArrayBuffer(removeBase64Prefix(data));
      return yield context.decodeAudioData(audioData);
    } catch (error) {
      console.warn(`Soundfont: failed to decode note ${noteName}`, error instanceof Error ? error.message : error);
      return void 0;
    }
  });
}
function sampleNames(preset) {
  const names = new Set();
  var _iterator36 = _createForOfIteratorHelper(preset.groups),
    _step36;
  try {
    for (_iterator36.s(); !(_step36 = _iterator36.n()).done;) {
      const group = _step36.value;
      var _iterator37 = _createForOfIteratorHelper(group.regions),
        _step37;
      try {
        for (_iterator37.s(); !(_step37 = _iterator37.n()).done;) {
          const region = _step37.value;
          names.add(region.sample);
        }
      } catch (err) {
        _iterator37.e(err);
      } finally {
        _iterator37.f();
      }
    }
  } catch (err) {
    _iterator36.e(err);
  } finally {
    _iterator36.f();
  }
  return [...names];
}
function soundfontToPreset(noteNames, loopData) {
  const entries = [];
  var _iterator38 = _createForOfIteratorHelper(noteNames),
    _step38;
  try {
    for (_iterator38.s(); !(_step38 = _iterator38.n()).done;) {
      const noteName = _step38.value;
      const midi = toMidi(noteName);
      if (midi === void 0) continue;
      entries.push([midi, noteName]);
    }
  } catch (err) {
    _iterator38.e(err);
  } finally {
    _iterator38.f();
  }
  const spread = spreadKeyRanges(entries);
  const regions = spread.map(_ref17 => {
    let keyRange = _ref17.keyRange,
      pitch = _ref17.pitch,
      sample = _ref17.sample;
    const region = {
      sample,
      keyRange,
      pitch
    };
    if (loopData) {
      const loop = loopData[pitch];
      if (loop) {
        region.loop = true;
        region.loopStart = loop[0];
        region.loopEnd = loop[1];
      }
    }
    return region;
  });
  return {
    samples: {
      baseUrl: "",
      formats: ["ogg"]
    },
    groups: [{
      regions
    }]
  };
}
function getSoundfontConfig(options) {
  var _a, _b, _c, _d, _e;
  if (!options.instrument && !options.instrumentUrl) {
    throw Error("Soundfont: instrument or instrumentUrl is required");
  }
  const config = {
    kit: (_a = options.kit) != null ? _a : DEFAULT_SOUNDFONT_KIT,
    instrument: options.instrument,
    storage: (_b = options.storage) != null ? _b : HttpStorage,
    extraGain: (_c = options.extraGain) != null ? _c : 5,
    loadLoopData: (_d = options.loadLoopData) != null ? _d : false,
    loopDataUrl: options.loopDataUrl,
    instrumentUrl: (_e = options.instrumentUrl) != null ? _e : ""
  };
  if (config.instrument && config.instrument.startsWith("http")) {
    console.warn("Use 'instrumentUrl' instead of 'instrument' to load from a URL");
    config.instrumentUrl = config.instrument;
    config.instrument = void 0;
  }
  if (!config.instrumentUrl) {
    if (config.instrument) {
      config.instrumentUrl = gleitzKitUrl(config.instrument, config.kit);
    } else {
      throw Error("Soundfont: 'instrument' or 'instrumentUrl' configuration parameter is required");
    }
  } else {
    if (config.kit !== DEFAULT_SOUNDFONT_KIT || config.instrument) {
      console.warn("Soundfont: 'kit' and 'instrument' config parameters are ignored because 'instrumentUrl' is explicitly set.");
    }
  }
  if (config.loadLoopData && config.instrument && !config.loopDataUrl) {
    config.loopDataUrl = getGoldstSoundfontLoopsUrl(config.instrument, config.kit);
  }
  return config;
}
function midiJsToJson(source) {
  const header = source.indexOf("MIDI.Soundfont.");
  if (header < 0) throw Error("Invalid MIDI.js Soundfont format");
  const start = source.indexOf("=", header) + 2;
  const end = source.lastIndexOf(",");
  return JSON.parse(source.slice(start, end) + "}");
}
function removeBase64Prefix(audioBase64) {
  return audioBase64.slice(audioBase64.indexOf(",") + 1);
}
function base64ToArrayBuffer(base64) {
  const decoded = atob(base64);
  const len = decoded.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = decoded.charCodeAt(i);
  }
  return bytes.buffer;
}
function sf2InstrumentToPreset(sf2Instrument, context) {
  const buffers = new Map();
  const regions = [];
  var _iterator39 = _createForOfIteratorHelper(sf2Instrument.zones),
    _step39;
  try {
    for (_iterator39.s(); !(_step39 = _iterator39.n()).done;) {
      const zone = _step39.value;
      const sample = zone.sample,
        keyRange = zone.keyRange,
        rootKey = zone.rootKey;
      const header = sample.header;
      const sampleName = header.name;
      const pitch = rootKey !== void 0 && rootKey >= 0 && rootKey <= 127 ? rootKey : header.originalPitch;
      const float32 = new Float32Array(sample.data.length);
      for (let i = 0; i < sample.data.length; i++) float32[i] = sample.data[i] / 32768;
      const audioBuffer = context.createBuffer(1, float32.length, header.sampleRate);
      audioBuffer.getChannelData(0).set(float32);
      buffers.set(sampleName, audioBuffer);
      const hasLoop = header.startLoop >= 0 && header.endLoop > header.startLoop;
      regions.push(__spreadValues(__spreadValues({
        sample: sampleName,
        pitch
      }, keyRange && {
        keyRange: [keyRange.lo, keyRange.hi]
      }), hasLoop && {
        loop: true,
        loopStart: header.startLoop / header.sampleRate,
        loopEnd: header.endLoop / header.sampleRate
      }));
    }
  } catch (err) {
    _iterator39.e(err);
  } finally {
    _iterator39.f();
  }
  return {
    json: {
      samples: {
        baseUrl: "",
        formats: []
      },
      groups: [{
        regions
      }]
    },
    buffers
  };
}
var Soundfont2 = exports.Soundfont2 = Instrument((ctx, options, smplr) => {
  let soundfont = void 0;
  let instrumentNamesList = [];
  const baseLoadInstrument = smplr.loadInstrument.bind(smplr);
  const extras = {
    get instrumentNames() {
      return instrumentNamesList;
    },
    loadInstrument(instrumentName) {
      const sf2inst = soundfont == null ? void 0 : soundfont.instruments.find(inst => inst.header.name === instrumentName);
      if (!sf2inst) {
        throw new Error(`Soundfont2: instrument "${instrumentName}" not found`);
      }
      const _sf2InstrumentToPrese = sf2InstrumentToPreset(sf2inst, ctx),
        json = _sf2InstrumentToPrese.json,
        buffers = _sf2InstrumentToPrese.buffers;
      return baseLoadInstrument(json, buffers);
    }
  };
  const ready = loadSoundfont(options).then(sf2 => {
    soundfont = sf2;
    instrumentNamesList = sf2.instruments.map(inst => inst.header.name);
  });
  return {
    extras,
    ready
  };
});
var Soundfont2Sampler = exports.Soundfont2Sampler = Soundfont2;
function loadSoundfont(options) {
  return __async(this, null, function* () {
    const buffer = yield fetch(options.url).then(res => res.arrayBuffer());
    const data = new Uint8Array(buffer);
    return options.createSoundfont(data);
  });
}
var BASE_URL = "https://smpldsnds.github.io/sfzinstruments-splendid-grand-piano/samples";
var DEFAULTS = {
  baseUrl: BASE_URL,
  storage: HttpStorage,
  detune: 0,
  volume: 100,
  velocity: 100,
  decayTime: 0.5
};
var SplendidGrandPiano = exports.SplendidGrandPiano = Instrument(function (ctx) {
  let options = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
  let smplr = arguments.length > 2 ? arguments[2] : undefined;
  const _a = __spreadValues(__spreadValues({}, DEFAULTS), options),
    notesToLoad = _a.notesToLoad,
    config = __objRest(_a, ["notesToLoad"]);
  return smplr.loadInstrument(pianoToPreset(config), {
    notesToLoad: __spreadValues({
      fallback: "nearest"
    }, notesToLoad)
  });
});
function pianoToPreset(options) {
  var _a;
  const notesToLoad = options.notesToLoad;
  const layers = notesToLoad ? LAYERS.filter(layer => layer.vel_range[0] <= notesToLoad.velocityRange[1] && layer.vel_range[1] >= notesToLoad.velocityRange[0]) : LAYERS;
  const groups = layers.map(layer => {
    const samples = notesToLoad ? layer.samples.filter(_ref18 => {
      let _ref19 = _slicedToArray(_ref18, 1),
        midi = _ref19[0];
      return notesToLoad.notes.includes(midi);
    }) : layer.samples;
    const regions = spreadKeyRanges(samples).map(_ref20 => {
      let keyRange = _ref20.keyRange,
        pitch = _ref20.pitch,
        sample = _ref20.sample;
      return {
        keyRange,
        pitch,
        sample
      };
    });
    const group = {
      velRange: layer.vel_range,
      regions
    };
    if ("cutoff" in layer && layer.cutoff !== void 0) {
      group.lpfCutoffHz = layer.cutoff;
    }
    return group;
  });
  return {
    samples: {
      baseUrl: options.baseUrl,
      formats: (_a = options.formats) != null ? _a : ["ogg", "m4a"]
    },
    defaults: {
      ampRelease: options.decayTime,
      detune: options.detune
    },
    groups
  };
}
var LAYERS = exports.LAYERS = [{
  name: "PPP",
  vel_range: [1, 40],
  cutoff: 1e3,
  samples: [[23, "PP B-1"], [27, "PP D#0"], [29, "PP F0"], [31, "PP G0"], [33, "PP A0"], [35, "PP B0"], [37, "PP C#1"], [38, "PP D1"], [40, "PP E1"], [41, "PP F1"], [43, "PP G1"], [45, "PP A1"], [47, "PP B1"], [48, "PP C2"], [50, "PP D2"], [52, "PP E2"], [53, "PP F2"], [55, "PP G2"], [56, "PP G#2"], [57, "PP A2"], [58, "PP A#2"], [59, "PP B2"], [60, "PP C3"], [62, "PP D3"], [64, "PP E3"], [65, "PP F3"], [67, "PP G3"], [69, "PP A3"], [71, "PP B3"], [72, "PP C4"], [74, "PP D4"], [76, "PP E4"], [77, "PP F4"], [79, "PP G4"], [80, "PP G#4"], [81, "PP A4"], [82, "PP A#4"], [83, "PP B4"], [85, "PP C#5"], [86, "PP D5"], [87, "PP D#5"], [89, "PP F5"], [90, "PP F#5"], [91, "PP G5"], [92, "PP G#5"], [93, "PP A5"], [94, "PP A#5"], [95, "PP B5"], [96, "PP C6"], [97, "PP C#6"], [98, "PP D6"], [99, "PP D#6"], [100, "PP E6"], [101, "PP F6"], [102, "PP F#6"], [103, "PP G6"], [104, "PP G#6"], [105, "PP A6"], [106, "PP A#6"], [107, "PP B6"], [108, "PP C7"]]
}, {
  name: "PP",
  vel_range: [41, 67],
  samples: [[23, "PP B-1"], [27, "PP D#0"], [29, "PP F0"], [31, "PP G0"], [33, "PP A0"], [35, "PP B0"], [37, "PP C#1"], [38, "PP D1"], [40, "PP E1"], [41, "PP F1"], [43, "PP G1"], [45, "PP A1"], [47, "PP B1"], [48, "PP C2"], [50, "PP D2"], [52, "PP E2"], [53, "PP F2"], [55, "PP G2"], [56, "PP G#2"], [57, "PP A2"], [58, "PP A#2"], [59, "PP B2"], [60, "PP C3"], [62, "PP D3"], [64, "PP E3"], [65, "PP F3"], [67, "PP G3"], [69, "PP A3"], [71, "PP B3"], [72, "PP C4"], [74, "PP D4"], [76, "PP E4"], [77, "PP F4"], [79, "PP G4"], [80, "PP G#4"], [81, "PP A4"], [82, "PP A#4"], [83, "PP B4"], [85, "PP C#5"], [86, "PP D5"], [87, "PP D#5"], [89, "PP F5"], [90, "PP F#5"], [91, "PP G5"], [92, "PP G#5"], [93, "PP A5"], [94, "PP A#5"], [95, "PP B5"], [96, "PP C6"], [97, "PP C#6"], [98, "PP D6"], [99, "PP D#6"], [100, "PP E6"], [101, "PP F6"], [102, "PP F#6"], [103, "PP G6"], [104, "PP G#6"], [105, "PP A6"], [106, "PP A#6"], [107, "PP B6"], [108, "PP C7"]]
}, {
  name: "MP",
  vel_range: [68, 84],
  samples: [[23, "Mp B-1"], [27, "Mp D#0"], [29, "Mp F0"], [31, "Mp G0"], [33, "Mp A0"], [35, "Mp B0"], [37, "Mp C#1"], [38, "Mp D1"], [40, "Mp E1"], [41, "Mp F1"], [43, "Mp G1"], [45, "Mp A1"], [47, "Mp B1"], [48, "Mp C2"], [50, "Mp D2"], [52, "Mp E2"], [53, "Mp F2"], [55, "Mp G2"], [56, "Mp G#2"], [57, "Mp A2"], [58, "Mp A#2"], [59, "Mp B2"], [60, "Mp C3"], [62, "Mp D3"], [64, "Mp E3"], [65, "Mp F3"], [67, "Mp G3"], [69, "Mp A3"], [71, "Mp B3"], [72, "Mp C4"], [74, "Mp D4"], [76, "Mp E4"], [77, "Mp F4"], [79, "Mp G4"], [80, "Mp G#4"], [81, "Mp A4"], [82, "Mp A#4"], [83, "Mp B4"], [85, "Mp C#5"], [86, "Mp D5"], [87, "Mp D#5"], [88, "Mp E5"], [89, "Mp F5"], [90, "Mp F#5"], [91, "Mp G5"], [92, "Mp G#5"], [93, "Mp A5"], [94, "Mp A#5"], [95, "Mp B5"], [96, "Mp C6"], [97, "Mp C#6"], [98, "Mp D6"], [99, "Mp D#6"], [100, "PP E6"], [101, "Mp F6"], [102, "Mp F#6"], [103, "Mp G6"], [104, "Mp G#6"], [105, "Mp A6"], [106, "Mp A#6"], [107, "PP B6"], [108, "PP C7"]]
}, {
  name: "MF",
  vel_range: [85, 100],
  samples: [[23, "Mf B-1"], [27, "Mf D#0"], [29, "Mf F0"], [31, "Mf G0"], [33, "Mf A0"], [35, "Mf B0"], [37, "MF C#1"], [38, "MF D1"], [40, "MF E1"], [41, "MF F1"], [43, "MF G1"], [45, "MF A1"], [47, "MF B1"], [48, "MF C2"], [50, "MF D2"], [52, "MF E2"], [53, "MF F2"], [55, "MF G2"], [56, "MF G#2"], [57, "MF A2"], [58, "MF A#2"], [59, "MF B2"], [60, "MF C3"], [62, "MF D3"], [64, "MF E3"], [65, "MF F3"], [67, "MF G3"], [69, "MF A3"], [71, "MF B3"], [72, "MF C4"], [74, "Mf D4"], [76, "Mf E4"], [77, "Mf F4"], [79, "Mf G4"], [80, "Mf G#4"], [81, "Mf A4"], [82, "Mf A#4"], [83, "Mf B4"], [85, "Mf C#5"], [86, "Mf D5"], [87, "Mf D#5"], [88, "Mf E5"], [89, "Mf F5"], [90, "Mf F#5"], [91, "Mf G5"], [92, "Mf G#5"], [93, "Mf A5"], [94, "Mf A#5"], [95, "Mf B5"], [96, "Mf C6"], [97, "Mf C#6"], [98, "Mf D6"], [99, "Mf D#6"], [100, "Mf E6"], [101, "Mf F6"], [102, "Mf F#6"], [103, "Mf G6"], [104, "Mf G#6"], [105, "Mf A6"], [106, "Mf A#6"], [107, "Mf B6"], [108, "PP C7"]]
}, {
  name: "FF",
  vel_range: [101, 127],
  samples: [[23, "FF B-1"], [27, "FF D#0"], [29, "FF F0"], [31, "FF G0"], [33, "FF A0"], [35, "FF B0"], [37, "FF C#1"], [38, "FF D1"], [40, "FF E1"], [41, "FF F1"], [43, "FF G1"], [45, "FF A1"], [47, "FF B1"], [48, "FF C2"], [50, "FF D2"], [52, "FF E2"], [53, "FF F2"], [55, "FF G2"], [56, "FF G#2"], [57, "FF A2"], [58, "FF A#2"], [59, "FF B2"], [60, "FF C3"], [62, "FF D3"], [64, "FF E3"], [65, "FF F3"], [67, "FF G3"], [69, "FF A3"], [71, "FF B3"], [72, "FF C4"], [74, "FF D4"], [76, "FF E4"], [77, "FF F4"], [79, "FF G4"], [80, "FF G#4"], [81, "FF A4"], [82, "FF A#4"], [83, "FF B4"], [85, "FF C#5"], [86, "FF D5"], [88, "FF E5"], [89, "FF F5"], [91, "FF G5"], [93, "FF A5"], [95, "Mf B5"], [96, "Mf C6"], [97, "Mf C#6"], [98, "Mf D6"], [99, "Mf D#6"], [100, "Mf E6"], [102, "Mf F#6"], [103, "Mf G6"], [104, "Mf G#6"], [105, "Mf A6"], [106, "Mf A#6"], [107, "Mf B6"], [108, "Mf C7"]]
}];

  window.Smplr = exports;
})();
