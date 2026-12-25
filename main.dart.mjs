// Compiles a dart2wasm-generated main module from `source` which can then
// be instantiated via the `instantiate` method.
//
// `source` needs to be a `Response` object (or promise thereof) e.g. created
// via the `fetch()` JS API.
export async function compileStreaming(source) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(
      await _compileStreaming(source, builtins), builtins);
}

// Compiles a dart2wasm-generated wasm module from `bytes` which is then
// instantiable via the `instantiate` method.
export async function compile(bytes) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(await WebAssembly.compile(bytes, builtins), builtins);
}

let _isCompileStreamingSupported;
async function _compileStreaming(source, builtins) {
  _isCompileStreamingSupported ??= WebAssembly.compileStreaming(
    new Response(
      new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,2,23,1,14,119,97,115,109,58,106,115,45,115,116,114,105,110,103,4,99,97,115,116,0,0]),
      {headers: {'Content-Type': 'application/wasm'}},
    ),
    builtins,
  ).then(() => false, (e) => e instanceof WebAssembly.CompileError);
  if (await _isCompileStreamingSupported) {
    return WebAssembly.compileStreaming(source, builtins);
  }
  return WebAssembly.compile(await (await source).arrayBuffer(), builtins);
}

class CompiledApp {
  constructor(module, builtins) {
    this.module = module;
    this.builtins = builtins;
  }

  // The second argument is an options object containing:
  // `loadDeferredModules` is a JS function that takes an array of module names
  //   matching wasm files produced by the dart2wasm compiler. It also takes a
  //   callback that should be invoked for each loaded module with 2 arguments:
  //   (1) the module name, (2) the loaded module in a format supported by
  //   `WebAssembly.compile` or `WebAssembly.compileStreaming`. The callback
  //   returns a Promise that resolves when the module is instantiated.
  //   loadDeferredModules should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  // `loadDeferredId` is a JS function that takes load ID produced by the
  //   compiler when the `use-load-ids` option is passed. Each load ID maps to
  //   one or more wasm files as specified in the emitted JSON file. It also
  //   takes a callback that should be invoked for each loaded module with 2
  //   arguments: (1) the module name, (2) the loaded module in a format
  //   supported by `WebAssembly.compile` or `WebAssembly.compileStreaming`.
  //   The callback returns a Promise that resolves when the module is
  //   instantiated.
  //   loadDeferredId should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  async instantiate(additionalImports, {loadDeferredModules, loadDeferredId} = {}) {
    let dartInstance;

    // Prints to the console
    function printToConsole(value) {
      if (typeof dartPrint == "function") {
        dartPrint(value);
        return;
      }
      if (typeof console == "object" && typeof console.log != "undefined") {
        console.log(value);
        return;
      }
      if (typeof print == "function") {
        print(value);
        return;
      }

      throw "Unable to print message: " + value;
    }

    // A special symbol attached to functions that wrap Dart functions.
    const jsWrappedDartFunctionSymbol = Symbol("JSWrappedDartFunction");

    function finalizeWrapper(dartFunction, wrapped) {
      wrapped.dartFunction = dartFunction;
      wrapped[jsWrappedDartFunctionSymbol] = true;
      return wrapped;
    }

    // Imports
    const dart2wasm = {
            AB: o => o,
      AC: Function.prototype.call.bind(DataView.prototype.getFloat64),
      AD: x0 => x0.state,
      AE: (x0,x1) => x0.createTextNode(x1),
      AF: (x0,x1) => { x0.className = x1 },
      AG: (x0,x1) => x0.observe(x1),
      AH: x0 => x0.height,
      AI: (x0,x1) => { x0.disabled = x1 },
      AJ: x0 => x0.state,
      AK: () => globalThis.document,
      B: s => printToConsole(s),
      BB: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      BC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      BD: (x0,x1,x2) => x0.addEventListener(x1,x2),
      BE: (x0,x1) => { x0.nonce = x1 },
      BF: (x0,x1) => { x0.tabIndex = x1 },
      BG: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      BH: x0 => x0.width,
      BI: (map, o, v) => map.set(o, v),
      BJ: (x0,x1) => globalThis.removeEventListener(x0,x1),
      BK: () => globalThis.removeSplashFromWeb(),
      C: Function.prototype.call.bind(Number.prototype.toString),
      CB: (a, i, v) => a[i] = v,
      CC: (t, s) => t.set(s),
      CD: (x0,x1) => x0.go(x1),
      CE: x0 => x0.nonce,
      CF: (x0,x1) => { x0.action = x1 },
      CG: x0 => new ResizeObserver(x0),
      CH: x0 => x0.clientHeight,
      CI: (map, o) => map.get(o),
      CJ: x0 => x0.suspend(),
      CK: x0 => x0.extraAssets,
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      DC: Function.prototype.call.bind(DataView.prototype.setFloat32),
      DD: (x0,x1) => x0.append(x1),
      DE: () => globalThis.window.flutterConfiguration,
      DF: (x0,x1) => { x0.method = x1 },
      DG: x0 => globalThis.parseFloat(x0),
      DH: x0 => x0.clientWidth,
      DI: () => new WeakMap(),
      DJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      DK: x0 => x0.fontManifest,
      E: (exn) => {
        let stackString = exn.toString();
        let frames = stackString.split('\n');
        let drop = 4;
        if (frames[0].startsWith('Error')) {
            drop += 1;
        }
        return frames.slice(drop).join('\n');
      },
      EB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI16ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      EC: Function.prototype.call.bind(DataView.prototype.getFloat32),
      ED: (x0,x1) => { x0.textContent = x1 },
      EE: (x0,x1) => x0.attachShadow(x1),
      EF: (x0,x1) => { x0.noValidate = x1 },
      EG: (x0,x1) => x0.getComputedStyle(x1),
      EH: x0 => x0.innerWidth,
      EI: (a, l) => a.length = l,
      EJ: () => globalThis.DeviceOrientationEvent.requestPermission(),
      EK: x0 => x0.assetManifest,
      F: () => new Error().stack,
      FB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      FC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      FD: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      FE: x0 => x0.preventDefault(),
      FF: x0 => x0.isConnected,
      FG: x0 => x0.documentElement,
      FH: (x0,x1) => x0.removeChild(x1),
      FI: (x0,x1,x2) => x0.set(x1,x2),
      FJ: (x0,x1) => globalThis.addEventListener(x0,x1),
      FK: x0 => x0.buildConfig,
      G: s => JSON.stringify(s),
      GB: Function.prototype.call.bind(String.prototype.toLowerCase),
      GC: Function.prototype.call.bind(DataView.prototype.getUint32),
      GD: x0 => x0.parentElement,
      GE: (x0,x1) => x0.contains(x1),
      GF: x0 => x0.click(),
      GG: x0 => x0.computedStyleMap(),
      GH: x0 => x0.firstChild,
      GI: x0 => x0.close(),
      GJ: () => globalThis.screen.orientation.angle,
      GK: x0 => x0.length,
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: (o, p, r) => o.replaceAll(p, () => r),
      HC: Function.prototype.call.bind(DataView.prototype.setUint32),
      HD: (x0,x1) => x0.querySelectorAll(x1),
      HE: (x0,x1) => x0.focus(x1),
      HF: (x0,x1) => x0.getElementsByClassName(x1),
      HG: (x0,x1) => x0.get(x1),
      HH: x0 => x0.viewConstraints,
      HI: x0 => x0.height,
      HJ: x0 => x0.gamma,
      HK: x0 => x0.getReader(),
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: (x0,x1) => x0[x1],
      IC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      ID: x0 => x0.length,
      IE: (x0,x1) => x0.closest(x1),
      IF: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      IG: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      IH: x0 => x0.hostElement,
      II: x0 => x0.width,
      IJ: x0 => x0.beta,
      IK: x0 => x0.value,
      J: (s, p, i) => s.lastIndexOf(p, i),
      JB: x0 => x0.length,
      JC: Function.prototype.call.bind(DataView.prototype.getInt32),
      JD: (x0,x1) => x0.item(x1),
      JE: (x0,x1) => x0.getAttribute(x1),
      JF: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF64ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      JG: x0 => x0.matches,
      JH: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      JI: (x0,x1,x2,x3,x4,x5) => x0.createImageBitmap(x1,x2,x3,x4,x5),
      JJ: x0 => globalThis.matchMedia(x0),
      JK: x0 => x0.done,
      K: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      KB: (x0,x1) => x0.exec(x1),
      KC: Function.prototype.call.bind(DataView.prototype.setInt32),
      KD: x0 => x0.userAgent,
      KE: x0 => x0.activeElement,
      KF: (x0,x1) => x0.contains(x1),
      KG: (x0,x1) => x0.matchMedia(x1),
      KH: x0 => ({runApp: x0}),
      KI: (x0,x1) => x0.createImageBitmap(x1),
      KJ: x0 => x0.matches,
      KK: x0 => x0.read(),
      L: o => o === undefined,
      LB: x0 => x0.flags,
      LC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      LD: x0 => x0.maxTouchPoints,
      LE: (x0,x1) => x0.add(x1),
      LF: (s) => +s,
      LG: x0 => x0.matches,
      LH: Function.prototype.call.bind(DataView.prototype.setBigInt64),
      LI: x0 => new Blob(x0),
      LJ: (a, i) => a.splice(i, 1),
      LK: x0 => x0.body,
      M: o => String(o),
      MB: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      MC: o => o instanceof Uint16Array,
      MD: x0 => x0.platform,
      ME: x0 => x0.classList,
      MF: x0 => x0.target,
      MG: x0 => x0.timeStamp,
      MH: Function.prototype.call.bind(DataView.prototype.getBigInt64),
      MI: x0 => x0.close(),
      MJ: a => a.pop(),
      MK: (x0,x1) => new OffscreenCanvas(x0,x1),
      N: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      NB: o => o instanceof RegExp,
      NC: Function.prototype.call.bind(DataView.prototype.getUint16),
      ND: x0 => x0.navigator,
      NE: x0 => x0.data,
      NF: (x0,x1) => x0.dispatchEvent(x1),
      NG: (x0,x1) => x0.hasAttribute(x1),
      NH: (o, start, length) => new BigInt64Array(o.buffer, o.byteOffset + start, length),
      NI: x0 => x0.naturalHeight,
      NJ: x0 => x0.playbackRate,
      NK: x0 => x0.assetBase,
      O: (x0,x1) => x0.didCreateEngineInitializer(x1),
      OB: s => s.trim(),
      OC: Function.prototype.call.bind(DataView.prototype.setUint16),
      OD: s => new Date(s * 1000).getTimezoneOffset() * 60,
      OE: x0 => x0.scrollTop,
      OF: (x0,x1) => x0.createEvent(x1),
      OG: x0 => x0.type,
      OH: () => typeof dartUseDateNowForTicks !== "undefined",
      OI: x0 => x0.naturalWidth,
      OJ: (x0,x1) => x0.getItem(x1),
      OK: x0 => x0.loader,
      P: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      PB: (a, s) => a.join(s),
      PC: o => o instanceof Int16Array,
      PD: Date.now,
      PE: (handle) => clearTimeout(handle),
      PF: (x0,x1,x2,x3) => x0.initEvent(x1,x2,x3),
      PG: (x0,x1) => x0.getModifierState(x1),
      PH: () => Date.now(),
      PI: (x0,x1) => { x0.src = x1 },
      PJ: (x0,x1) => x0.key(x1),
      PK: () => globalThis._flutter,
      Q: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      QB: (x0,x1) => x0.error(x1),
      QC: Function.prototype.call.bind(DataView.prototype.getInt16),
      QD: (x0,x1,x2) => x0.setAttribute(x1,x2),
      QE: (x0,x1) => x0.removeAttribute(x1),
      QF: x0 => x0.readText(),
      QG: x0 => x0.buttons,
      QH: () => 1000 * performance.now(),
      QI: x0 => x0.displayHeight,
      QJ: x0 => x0.length,
      R: (x0,x1) => ({initializeEngine: x0,autoStart: x1}),
      RB: () => globalThis.console,
      RC: Function.prototype.call.bind(DataView.prototype.setInt16),
      RD: (x0,x1,x2,x3) => x0.setProperty(x1,x2,x3),
      RE: (x0,x1) => { x0.value = x1 },
      RF: x0 => x0.clipboard,
      RG: x0 => x0.ctrlKey,
      RH: x0 => new Uint8Array(x0),
      RI: x0 => x0.displayWidth,
      RJ: x0 => x0.debugSkipFontRetryDelay,
      S: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      SB: s => s.trimRight(),
      SC: o => o instanceof Uint8ClampedArray,
      SD: x0 => x0.style,
      SE: (x0,x1) => { x0.value = x1 },
      SF: (x0,x1) => x0.writeText(x1),
      SG: x0 => x0.getBoundingClientRect(),
      SH: (x0,x1,x2) => x0.slice(x1,x2),
      SI: x0 => x0.duration,
      SJ: x0 => x0.fontFallbackBaseUrl,
      T: x0 => new Promise(x0),
      TB: (x0,x1,x2,x3) => x0.pushState(x1,x2,x3),
      TC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      TD: (x0,x1) => x0.createElement(x1),
      TE: x0 => x0.value,
      TF: x0 => x0.unlock(),
      TG: x0 => x0.y,
      TH: (x0,x1) => x0.decode(x1),
      TI: (x0,x1) => ({frameIndex: x0,completeFramesOnly: x1}),
      TJ: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9) => x0.drawImage(x1,x2,x3,x4,x5,x6,x7,x8,x9),
      U: (x0,x1,x2) => x0.call(x1,x2),
      UB: () => ({}),
      UC: Function.prototype.call.bind(DataView.prototype.setInt8),
      UD: x0 => x0.body,
      UE: x0 => x0.selectionDirection,
      UF: (x0,x1) => x0.lock(x1),
      UG: x0 => x0.x,
      UH: (x0,x1) => x0.adoptText(x1),
      UI: (x0,x1) => x0.decode(x1),
      UJ: (x0,x1) => x0.getContext(x1),
      V: (constructor, args) => {
        const factoryFunction = constructor.bind.apply(
            constructor, [null, ...args]);
        return new factoryFunction();
      },
      VB: (o, p, v) => o[p] = v,
      VC: Function.prototype.call.bind(DataView.prototype.getInt8),
      VD: x0 => x0.remove(),
      VE: x0 => x0.selectionStart,
      VF: x0 => x0.orientation,
      VG: x0 => x0.top,
      VH: x0 => x0.first(),
      VI: x0 => x0.image,
      VJ: (x0,x1) => { x0.height = x1 },
      W: x0 => new Array(x0),
      WB: () => [],
      WC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      WD: (x0,x1) => x0.getPropertyValue(x1),
      WE: x0 => x0.selectionEnd,
      WF: (x0,x1) => x0.querySelector(x1),
      WG: x0 => x0.left,
      WH: x0 => x0.next(),
      WI: x0 => x0.close(),
      WJ: (x0,x1) => { x0.width = x1 },
      X: o => [o],
      XB: (a, i) => a.push(i),
      XC: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      XD: (x0,x1) => x0.warn(x1),
      XE: x0 => x0.value,
      XF: (x0,x1) => { x0.content = x1 },
      XG: x0 => x0.offsetTop,
      XH: x0 => x0.current(),
      XI: (x0,x1,x2,x3,x4) => ({type: x0,data: x1,premultiplyAlpha: x2,colorSpaceConversion: x3,preferAnimation: x4}),
      XJ: (x0,x1) => x0.transferFromImageBitmap(x1),
      Y: (o0, o1) => [o0, o1],
      YB: b => !!b,
      YC: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      YD: x0 => x0.console,
      YE: x0 => x0.selectionDirection,
      YF: x0 => x0.head,
      YG: x0 => x0.scrollLeft,
      YH: (x0,x1) => new Intl.v8BreakIterator(x0,x1),
      YI: x0 => new window.ImageDecoder(x0),
      YJ: x0 => x0.rasterEndMilliseconds,
      Z: (o0, o1, o2) => [o0, o1, o2],
      ZB: x0 => new Int8Array(x0),
      ZC: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      ZD: (x0,x1) => { x0.id = x1 },
      ZE: x0 => x0.selectionStart,
      ZF: (x0,x1) => { x0.name = x1 },
      ZG: x0 => x0.offsetLeft,
      ZH: x0 => x0.v8BreakIterator,
      ZI: x0 => x0.name,
      ZJ: x0 => x0.rasterStartMilliseconds,
      a: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      aB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      aC: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      aD: (x0,x1) => x0.requestAnimationFrame(x1),
      aE: x0 => x0.selectionEnd,
      aF: (x0,x1) => { x0.title = x1 },
      aG: x0 => x0.offsetParent,
      aH: () => globalThis.Intl,
      aI: x0 => x0.repetitionCount,
      aJ: x0 => x0.imageBitmaps,
      b: (x0,x1,x2) => { x0[x1] = x2 },
      bB: x0 => new Uint8Array(x0),
      bC: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      bD: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      bE: (x0,x1) => { x0.name = x1 },
      bF: () => globalThis.document,
      bG: x0 => x0.offsetY,
      bH: (x0,x1) => x0.segment(x1),
      bI: x0 => x0.frameCount,
      bJ: x0 => x0.canvasKitMaximumSurfaces,
      c: o => o,
      cB: x0 => new Uint8ClampedArray(x0),
      cC: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      cD: x0 => x0.now(),
      cE: (x0,x1) => { x0.placeholder = x1 },
      cF: (x0,x1) => x0.vibrate(x1),
      cG: x0 => x0.offsetX,
      cH: x0 => x0.index,
      cI: x0 => x0.selectedTrack,
      cJ: x0 => x0.hostElement,
      d: (o, p) => o[p],
      dB: x0 => new Int16Array(x0),
      dC: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      dD: x0 => x0.performance,
      dE: (x0,x1) => { x0.autocomplete = x1 },
      dF: (o, p) => p in o,
      dG: x0 => x0.deltaMode,
      dH: x0 => x0.next(),
      dI: x0 => x0.completed,
      dJ: x0 => x0.location,
      e: () => globalThis,
      eB: x0 => new Uint16Array(x0),
      eC: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      eD: (a, l) => a.length = l,
      eE: (x0,x1) => { x0.type = x1 },
      eF: x0 => x0.arrayBuffer(),
      eG: x0 => x0.deltaY,
      eH: x0 => x0.value,
      eI: x0 => x0.ready,
      eJ: (x0,x1) => x0.getModifierState(x1),
      f: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      fB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI16ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      fC: x0 => x0.history,
      fD: (x0,x1) => x0.unregister(x1),
      fE: (x0,x1) => { x0.name = x1 },
      fF: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof ArrayBuffer) return 1;
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
          return 2;
        }
        return 3;
      },
      fG: x0 => x0.deltaX,
      fH: x0 => x0.done,
      fI: x0 => x0.tracks,
      fJ: x0 => x0.metaKey,
      g: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      gB: x0 => new Int32Array(x0),
      gC: () => globalThis.window,
      gD: () => globalThis.window.FinalizationRegistry,
      gE: (x0,x1) => { x0.placeholder = x1 },
      gF: x0 => x0.status,
      gG: x0 => x0.wheelDeltaY,
      gH: (o, m, a) => o[m].apply(o, a),
      gI: () => globalThis.window.ImageDecoder,
      gJ: x0 => x0.altKey,
      h: (x0,x1) => ({addView: x0,removeView: x1}),
      hB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      hC: x0 => x0.search,
      hD: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      hE: (x0,x1) => { x0.scrollTop = x1 },
      hF: (x0,x1) => x0.fetch(x1),
      hG: x0 => x0.wheelDeltaX,
      hH: x0 => x0.iterator,
      hI: (o, offsetInBytes, lengthInBytes) => {
        var dst = new ArrayBuffer(lengthInBytes);
        new Uint8Array(dst).set(new Uint8Array(o, offsetInBytes, lengthInBytes));
        return new DataView(dst);
      },
      hJ: x0 => x0.ctrlKey,
      i: (l, r) => l === r,
      iB: x0 => new Uint32Array(x0),
      iC: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      iD: x0 => new window.FinalizationRegistry(x0),
      iE: x0 => x0.tagName,
      iF: x0 => x0.content,
      iG: x0 => x0.bottom,
      iH: () => globalThis.Symbol,
      iI: (a, s, e) => a.slice(s, e),
      iJ: x0 => x0.isComposing,
      j: x0 => x0.random(),
      jB: x0 => new Float32Array(x0),
      jC: x0 => x0.location,
      jD: x0 => x0.scale,
      jE: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      jF: x0 => x0.document,
      jG: x0 => x0.right,
      jH: (x0,x1) => new Intl.Segmenter(x0,x1),
      jI: (x0,x1,x2) => x0.setItem(x1,x2),
      jJ: x0 => x0.code,
      k: o => o,
      kB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      kC: x0 => x0.pathname,
      kD: x0 => x0.visualViewport,
      kE: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      kF: x0 => x0.language,
      kG: x0 => x0.clientY,
      kH: x0 => x0.Segmenter,
      kI: x0 => x0.localStorage,
      kJ: x0 => x0.repeat,
      l: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      lB: x0 => new Float64Array(x0),
      lC: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      lD: x0 => x0.devicePixelRatio,
      lE: x0 => x0.visibilityState,
      lF: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      lG: x0 => x0.clientX,
      lH: x0 => x0.buffer,
      lI: () => globalThis.window,
      lJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      m: () => globalThis.Math,
      mB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF64ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      mC: o => {
        const proto = Object.getPrototypeOf(o);
        return proto === Object.prototype || proto === null;
      },
      mD: (d, digits) => d.toFixed(digits),
      mE: x0 => x0.hasFocus(),
      mF: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      mG: x0 => x0.changedTouches,
      mH: x0 => x0.wasmMemory,
      mI: () => new AudioContext(),
      mJ: x0 => globalThis.Wakelock.toggle(x0),
      n: (string, token) => string.split(token),
      nB: x0 => new ArrayBuffer(x0),
      nC: o => Object.keys(o),
      nD: x0 => x0.maxHeight,
      nE: x0 => x0.relatedTarget,
      nF: (x0,x1) => x0.querySelector(x1),
      nG: x0 => x0.key,
      nH: () => globalThis.window._flutter_skwasmInstance,
      nI: x0 => x0.createGain(),
      nJ: (x0,x1) => x0.appendChild(x1),
      o: o => o instanceof Array,
      oB: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      oC: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      oD: x0 => x0.maxWidth,
      oE: x0 => x0.index,
      oF: (x0,x1) => x0.querySelectorAll(x1),
      oG: x0 => x0.identifier,
      oH: () => new TextDecoder(),
      oI: (x0,x1) => x0.connect(x1),
      oJ: x0 => x0.id,
      p: (a, i) => a[i],
      pB: (x0,x1,x2) => new DataView(x0,x1,x2),
      pC: f => f.dartFunction,
      pD: x0 => x0.minHeight,
      pE: x0 => x0.unicode,
      pF: x0 => x0.tabIndex,
      pG: x0 => x0.touches,
      pH: (x0,x1,x2) => x0.insertBefore(x1,x2),
      pI: x0 => x0.createBufferSource(),
      pJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      q: a => a.length,
      qB: (o, p) => o[p],
      qC: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      qD: x0 => x0.minWidth,
      qE: (x0,x1) => { x0.lastIndex = x1 },
      qF: x0 => x0.parentNode,
      qG: x0 => x0.pressure,
      qH: x0 => x0.id,
      qI: (x0,x1) => x0.connect(x1),
      qJ: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      r: (string, times) => string.repeat(times),
      rB: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      rC: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      rD: x0 => x0.height,
      rE: x0 => x0.dotAll,
      rF: x0 => x0.clientY,
      rG: x0 => x0.tiltY,
      rH: x0 => x0.offsetHeight,
      rI: x0 => x0.start(),
      rJ: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      s: (decoder, codeUnits) => decoder.decode(codeUnits),
      sB: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      sC: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      sD: x0 => x0.width,
      sE: x0 => x0.ignoreCase,
      sF: x0 => x0.clientX,
      sG: x0 => x0.tiltX,
      sH: x0 => x0.offsetWidth,
      sI: (x0,x1) => { x0.loop = x1 },
      sJ: (x0,x1) => x0.createElement(x1),
      t: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      tB: Function.prototype.call.bind(DataView.prototype.setFloat64),
      tC: (o, i) => o[i],
      tD: x0 => x0.screen,
      tE: x0 => x0.multiline,
      tF: x0 => x0.shiftKey,
      tG: x0 => x0.pointerType,
      tH: x0 => x0.stopPropagation(),
      tI: (x0,x1) => { x0.buffer = x1 },
      tJ: (x0,x1) => { x0.id = x1 },
      u: () => new TextDecoder("utf-8", {fatal: true}),
      uB: o => o.byteOffset,
      uC: o => o.length,
      uD: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      uE: s => {
        if (/[[\]{}()*+?.\\^$|]/.test(s)) {
            s = s.replace(/[[\]{}()*+?.\\^$|]/g, '\\$&');
        }
        return s;
      },
      uF: x0 => x0.disconnect(),
      uG: x0 => x0.pointerId,
      uH: x0 => x0.disabled,
      uI: (x0,x1,x2,x3) => x0.createBuffer(x1,x2,x3),
      uJ: (x0,x1) => { x0.src = x1 },
      v: () => new TextDecoder("utf-8", {fatal: false}),
      vB: o => o.buffer,
      vC: o => {
        if (o === undefined) return 1;
        var type = typeof o;
        if (type === 'boolean') return 2;
        if (type === 'number') return 3;
        if (type === 'string') return 4;
        if (o instanceof Array) return 5;
        if (ArrayBuffer.isView(o)) {
          if (o instanceof Int8Array) return 6;
          if (o instanceof Uint8Array) return 7;
          if (o instanceof Uint8ClampedArray) return 8;
          if (o instanceof Int16Array) return 9;
          if (o instanceof Uint16Array) return 10;
          if (o instanceof Int32Array) return 11;
          if (o instanceof Uint32Array) return 12;
          if (o instanceof Float32Array) return 13;
          if (o instanceof Float64Array) return 14;
          if (o instanceof DataView) return 15;
        }
        if (o instanceof ArrayBuffer) return 16;
        // Feature check for `SharedArrayBuffer` before doing a type-check.
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
            return 17;
        }
        if (o instanceof Promise) return 18;
        return 19;
      },
      vD: (x0,x1) => x0.removeProperty(x1),
      vE: x0 => x0.keyCode,
      vF: x0 => new Intl.Locale(x0),
      vG: x0 => x0.getCoalescedEvents(),
      vH: (x0,x1) => { x0.min = x1 },
      vI: (x0,x1,x2) => x0.copyToChannel(x1,x2),
      vJ: (x0,x1) => { x0.async = x1 },
      w: s => s.trimLeft(),
      wB: (b, o) => new DataView(b, o),
      wC: x0 => x0.state,
      wD: (x0,x1) => x0.appendChild(x1),
      wE: (x0,x1) => x0.scrollIntoView(x1),
      wF: x0 => x0.region,
      wG: x0 => x0.blur(),
      wH: (x0,x1) => { x0.max = x1 },
      wI: (x0,x1) => { x0.value = x1 },
      wJ: (x0,x1) => { x0.charset = x1 },
      x: s => s.toUpperCase(),
      xB: (b, o, l) => new DataView(b, o, l),
      xC: x0 => x0.hash,
      xD: x0 => x0.debugShowSemanticsNodes,
      xE: x0 => x0.multiViewEnabled,
      xF: x0 => x0.script,
      xG: x0 => x0.button,
      xH: (x0,x1) => { x0.disabled = x1 },
      xI: x0 => x0.gain,
      xJ: (x0,x1) => { x0.type = x1 },
      y: Object.is,
      yB: Function.prototype.call.bind(DataView.prototype.getUint8),
      yC: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      yD: (o, c) => o instanceof c,
      yE: x0 => x0.parent,
      yF: x0 => x0.language,
      yG: (x0,x1) => x0.prepend(x1),
      yH: (x0,x1) => { x0.scrollLeft = x1 },
      yI: x0 => x0.destination,
      yJ: (x0,x1) => x0.querySelector(x1),
      z: (x0,x1) => x0.test(x1),
      zB: Function.prototype.call.bind(DataView.prototype.setUint8),
      zC: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      zD: x0 => x0.vendor,
      zE: (x0,x1) => x0.replaceWith(x1),
      zF: x0 => x0.languages,
      zG: x0 => x0.innerHeight,
      zH: (x0,x1) => { x0.spellcheck = x1 },
      zI: x0 => x0.resume(),
      zJ: x0 => x0.head,

    };

    const baseImports = {
      _: dart2wasm,
      Math: Math,
      Date: Date,
      Object: Object,
      Array: Array,
      Reflect: Reflect,
      WebAssembly: {
        JSTag: WebAssembly.JSTag,
      },
      "": new Proxy({}, { get(_, prop) { return prop; } }),

    };

    

    dartInstance = await WebAssembly.instantiate(this.module, {
      ...baseImports,
      ...additionalImports,
      
    });

    return new InstantiatedApp(this, dartInstance);
  }
}

class InstantiatedApp {
  constructor(compiledApp, instantiatedModule) {
    this.compiledApp = compiledApp;
    this.instantiatedModule = instantiatedModule;
  }

  // Call the main function with the given arguments.
  invokeMain(...args) {
    this.instantiatedModule.exports.$invokeMain(args);
  }
}
