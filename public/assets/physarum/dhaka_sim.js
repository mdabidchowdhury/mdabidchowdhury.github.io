/**
 * Dhaka Physarum + Monsoon Interactive Browser Simulator
 * Jeff Jones (2010) slime-mould chemotaxis on real Metropolitan Dhaka geography
 * (OSM rivers, Copernicus GLO-30 DEM elevation, WorldPop hubs, OSM arterials & MRT-6).
 *
 * Engine:
 *   - Primary: WebGL2 Transform Feedback (100k-200k agents @ 60 fps on desktop)
 *   - Fallback: Canvas2D TypedArray engine (~25k agents) if WebGL2 is unavailable
 *
 * Zero-penetration obstacle physics:
 *   - Reflective city boundaries
 *   - Midpoint + endpoint sensing against rivers, DEM floodwater, and painted roadblocks
 *   - Strict trail clamping to 0 on all blocked cells
 */
(function () {
  'use strict';

  const ASSET_BASE = 'assets/physarum';

  // Default tuned Dhaka parameters (scaled for 400x572 grid vs 786x1124 desktop grid)
  const DEFAULTS = {
    monsoonLevel: 0.0,    // meters (0.0 .. 10.0)
    sensorAngle: 48.0,    // degrees (10 .. 80)
    sensorDist: 10.0,     // pixels (3 .. 30)
    turnAngle: 24.0,      // degrees
    speed: 0.95,          // px / step
    decay: 0.08,          // 0.02 .. 0.20
    deposit: 0.34,
    foodRate: 1.6,
    chemoWeight: 0.28,
    brushMode: 'food',    // 'food' | 'flood' | 'erase'
    brushRadius: 9,
    showMrt: true,
    showLabels: true,
    showRoads: true,
    quality: 'auto',      // 'mobile' | 'balanced' | 'high'
  };

  const QUALITY_COUNTS = {
    mobile: 30000,
    balanced: 100000,
    high: 200000,
  };

  function isMobileDevice() {
    return (
      window.matchMedia('(max-width: 768px)').matches ||
      /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '')
    );
  }

  function loadImage(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Failed to load ' + url));
      img.src = url;
    });
  }

  function extractImagePixels(img) {
    const c = document.createElement('canvas');
    c.width = img.naturalWidth || img.width;
    c.height = img.naturalHeight || img.height;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0);
    return ctx.getImageData(0, 0, c.width, c.height).data;
  }

  // -------------------------------------------------------------------------
  // WebGL2 Engine (Transform Feedback + Additive Deposit + 3x3 Diffuse)
  // -------------------------------------------------------------------------
  class WebGL2Physarum {
    constructor(canvas, W, H, mapData, auxData, demMaxM, nAgents) {
      this.canvas = canvas;
      this.W = W;
      this.H = H;
      this.demMaxM = demMaxM;
      this.nAgents = nAgents;
      this.mapData = mapData;
      this.auxData = auxData;

      const gl = canvas.getContext('webgl2', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: true,
      });
      if (!gl) throw new Error('WebGL2 unavailable');
      this.gl = gl;

      // Determine best trail FBO format (prefer RGBA16F when renderable, else RGBA8)
      this.useFloatTrail = false;
      this.trailScale = 12.0; // used in RGBA8 normalized mode
      const extFloat =
        gl.getExtension('EXT_color_buffer_float') ||
        gl.getExtension('EXT_color_buffer_half_float');
      if (extFloat) {
        if (this._testFloatFBO()) {
          this.useFloatTrail = true;
          this.trailScale = 1.0;
        }
      }

      this._initTextures();
      this._initShaders();
      this._initTrailFBOs();
      this._initQuadVAO();
      this.userMask = new Uint8Array(W * H * 4);
      this._uploadFullUserMask();
      this.setAgentCount(nAgents);
    }

    _testFloatFBO() {
      const gl = this.gl;
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, 4, 4, 0, gl.RGBA, gl.HALF_FLOAT, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      const fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.deleteFramebuffer(fbo);
      gl.deleteTexture(tex);
      return ok;
    }

    _compileShader(type, src) {
      const gl = this.gl;
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        const log = gl.getShaderInfoLog(sh);
        gl.deleteShader(sh);
        throw new Error('Shader compile error: ' + log);
      }
      return sh;
    }

    _createProgram(vsSrc, fsSrc, tfVaryings) {
      const gl = this.gl;
      const vs = this._compileShader(gl.VERTEX_SHADER, vsSrc);
      const fs = this._compileShader(gl.FRAGMENT_SHADER, fsSrc);
      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      if (tfVaryings) {
        gl.transformFeedbackVaryings(prog, tfVaryings, gl.INTERLEAVED_ATTRIBS);
      }
      gl.linkProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        const log = gl.getProgramInfoLog(prog);
        gl.deleteProgram(prog);
        throw new Error('Program link error: ' + log);
      }
      return prog;
    }

    _createDataTex(pixels, filter) {
      const gl = this.gl;
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, this.W, this.H, 0, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
      return tex;
    }

    _initTextures() {
      const gl = this.gl;
      this.texMaps = this._createDataTex(this.mapData, gl.NEAREST);
      this.texAux = this._createDataTex(this.auxData, gl.LINEAR);
      this.texUser = this._createDataTex(null, gl.NEAREST);
    }

    _initTrailFBOs() {
      const gl = this.gl;
      this.trailTex = [null, null];
      this.trailFBO = [null, null];
      this.trailIdx = 0;

      const internalFmt = this.useFloatTrail ? gl.RGBA16F : gl.RGBA8;
      const type = this.useFloatTrail ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE;

      for (let i = 0; i < 2; i++) {
        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, internalFmt, this.W, this.H, 0, gl.RGBA, type, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

        const fbo = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
        this.trailTex[i] = tex;
        this.trailFBO[i] = fbo;
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      this.clearTrail();
    }

    _initQuadVAO() {
      const gl = this.gl;
      this.quadVAO = gl.createVertexArray();
      gl.bindVertexArray(this.quadVAO);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 3, -1, -1, 3]),
        gl.STATIC_DRAW
      );
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindVertexArray(null);
      this.quadBuf = buf;
    }

    _initShaders() {
      // 1. Agent Transform Feedback Step Shader
      const stepVS = `#version 300 es
        precision highp float;
        layout(location = 0) in vec4 aState; // x, y, angle, rng

        uniform sampler2D uMaps;   // R: water, G: DEM, B: baseFood
        uniform sampler2D uAux;    // R: roads, G: chemo, B: shore
        uniform sampler2D uUser;   // R: userFood, G: userFlood, B: eraseBase
        uniform sampler2D uTrail;  // R: trail

        uniform vec2 uSize;
        uniform float uDemMax;
        uniform float uMonsoon;
        uniform float uSensorAngle;
        uniform float uSensorDist;
        uniform float uTurnAngle;
        uniform float uSpeed;
        uniform float uChemoWeight;
        uniform float uTrailScale;
        uniform float uFrameSeed;

        out vec4 vState;

        float hash11(float p) {
          p = fract(p * 0.1031);
          p *= p + 33.33;
          p *= p + p;
          return fract(p);
        }

        bool isBlocked(vec2 pos) {
          if (pos.x < 0.0 || pos.x >= uSize.x || pos.y < 0.0 || pos.y >= uSize.y) return true;
          vec2 uv = (floor(pos) + 0.5) / uSize;
          vec4 m = texture(uMaps, uv);
          if (m.r > 0.5) return true;
          if (uMonsoon > 0.01 && (m.g * uDemMax) <= uMonsoon) return true;
          vec4 u = texture(uUser, uv);
          if (u.g > 0.5) return true;
          return false;
        }

        float sense(vec2 pos, float ang) {
          vec2 dir = vec2(cos(ang), sin(ang));
          vec2 q = pos + uSensorDist * dir;
          if (isBlocked(q)) return -1.0;
          vec2 mid = pos + (0.5 * uSensorDist) * dir;
          if (isBlocked(mid)) return -1.0;
          vec2 uv = (q + 0.5) / uSize;
          float tVal = texture(uTrail, uv).r * uTrailScale;
          float cVal = texture(uAux, uv).g;
          return tVal + uChemoWeight * cVal;
        }

        void main() {
          vec2 p = aState.xy;
          float a = aState.z;
          float rng = fract(aState.w + hash11(float(gl_VertexID) * 0.0013 + uFrameSeed));

          // Evacuate agents caught inside rising monsoon floodwater or painted roadblocks
          if (isBlocked(p)) {
            for (int k = 0; k < 16; k++) {
              float r1 = hash11(rng * 91.7 + float(k) * 17.3 + uFrameSeed);
              float r2 = hash11(r1 * 53.1 + float(k) * 31.7 + 0.41);
              rng = r2;
              vec2 cand = vec2(r1 * (uSize.x - 2.0) + 1.0, r2 * (uSize.y - 2.0) + 1.0);
              if (!isBlocked(cand)) {
                p = cand;
                a = hash11(r2 * 13.7 + uFrameSeed) * 6.2831853;
                break;
              }
            }
            vState = vec4(p, a, rng);
            return;
          }

          float f  = sense(p, a);
          float fl = sense(p, a + uSensorAngle);
          float fr = sense(p, a - uSensorAngle);

          if (f > fl && f > fr) {
            // keep heading
          } else if (f < fl && f < fr) {
            float r = hash11(rng * 37.9 + uFrameSeed);
            rng = r;
            a += (r < 0.5 ? uTurnAngle : -uTurnAngle);
          } else if (fl > fr) {
            a += uTurnAngle;
          } else if (fr > fl) {
            a -= uTurnAngle;
          }

          vec2 nextP = p + uSpeed * vec2(cos(a), sin(a));

          // Reflective city borders (never wrap Dhaka)
          if (nextP.x < 0.0) {
            nextP.x = -nextP.x;
            a = 3.14159265 - a;
          } else if (nextP.x >= uSize.x) {
            nextP.x = 2.0 * uSize.x - nextP.x - 0.01;
            a = 3.14159265 - a;
          }
          if (nextP.y < 0.0) {
            nextP.y = -nextP.y;
            a = -a;
          } else if (nextP.y >= uSize.y) {
            nextP.y = 2.0 * uSize.y - nextP.y - 0.01;
            a = -a;
          }
          nextP = clamp(nextP, vec2(0.01), uSize - vec2(0.01));

          bool blocked = isBlocked(nextP) || isBlocked(0.5 * (p + nextP));
          if (!blocked) {
            p = nextP;
          } else {
            float r = hash11(rng * 73.1 + uFrameSeed + 0.17);
            rng = r;
            a = r * 6.2831853;
          }

          vState = vec4(p, a, rng);
        }
      `;

      const dummyFS = `#version 300 es
        precision lowp float;
        out vec4 fragColor;
        void main() { fragColor = vec4(0.0); }
      `;

      this.progStep = this._createProgram(stepVS, dummyFS, ['vState']);

      // 2. Additive Deposit Shader (gl.POINTS into trail FBO)
      const depVS = `#version 300 es
        precision highp float;
        layout(location = 0) in vec4 aState;
        uniform vec2 uSize;
        void main() {
          vec2 uv = (floor(aState.xy) + 0.5) / uSize;
          gl_Position = vec4(uv * 2.0 - 1.0, 0.0, 1.0);
          gl_PointSize = 1.0;
        }
      `;
      const depFS = `#version 300 es
        precision mediump float;
        uniform float uDeposit;
        out vec4 fragColor;
        void main() {
          fragColor = vec4(uDeposit, 0.0, 0.0, 1.0);
        }
      `;
      this.progDeposit = this._createProgram(depVS, depFS, null);

      // 3. 3x3 Diffuse + Decay + Food Emission + Strict Obstacle Clamping
      const quadVS = `#version 300 es
        precision highp float;
        layout(location = 0) in vec2 aPos;
        out vec2 vUv;
        void main() {
          vUv = aPos * 0.5 + 0.5;
          gl_Position = vec4(aPos, 0.0, 1.0);
        }
      `;
      const diffFS = `#version 300 es
        precision highp float;
        in vec2 vUv;
        uniform sampler2D uTrail;
        uniform sampler2D uMaps;
        uniform sampler2D uUser;
        uniform vec2 uTexel;
        uniform float uDemMax;
        uniform float uMonsoon;
        uniform float uDecay;
        uniform float uFoodEmit;
        out vec4 fragColor;

        void main() {
          vec4 m = texture(uMaps, vUv);
          vec4 u = texture(uUser, vUv);
          bool water = m.r > 0.5;
          bool flooded = (!water) && (uMonsoon > 0.01) && ((m.g * uDemMax) <= uMonsoon);
          bool roadblock = u.g > 0.5;
          if (water || flooded || roadblock) {
            fragColor = vec4(0.0, 0.0, 0.0, 1.0);
            return;
          }

          float s = 0.0;
          for (int dy = -1; dy <= 1; dy++) {
            for (int dx = -1; dx <= 1; dx++) {
              vec2 nuv = clamp(vUv + vec2(float(dx), float(dy)) * uTexel, uTexel * 0.5, 1.0 - uTexel * 0.5);
              s += texture(uTrail, nuv).r;
            }
          }
          float blurred = (s / 9.0) * (1.0 - uDecay);
          float baseFood = m.b * (1.0 - u.b);
          float effFood = max(baseFood, u.r);
          float val = blurred + effFood * uFoodEmit;
          fragColor = vec4(val, 0.0, 0.0, 1.0);
        }
      `;
      this.progDiffuse = this._createProgram(quadVS, diffFS, null);

      // 4. Final Dark Cartographic Screen Render Pass (North = TOP!)
      const renderVS = `#version 300 es
        precision highp float;
        layout(location = 0) in vec2 aPos;
        out vec2 vUv;
        void main() {
          // Flip Y for screen output so texture row 0 (North) renders at screen top!
          vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
          gl_Position = vec4(aPos, 0.0, 1.0);
        }
      `;
      const renderFS = `#version 300 es
        precision highp float;
        in vec2 vUv;
        uniform sampler2D uTrail;
        uniform sampler2D uMaps;
        uniform sampler2D uAux;
        uniform sampler2D uUser;
        uniform vec2 uTexel;
        uniform float uDemMax;
        uniform float uMonsoon;
        uniform float uGain;
        uniform float uTrailScale;
        uniform float uShowRoads;
        out vec4 fragColor;

        bool isFloodAt(vec2 uv) {
          vec4 m = texture(uMaps, uv);
          if (m.r > 0.5) return false;
          if (uMonsoon > 0.01 && (m.g * uDemMax) <= uMonsoon) return true;
          return texture(uUser, uv).g > 0.5;
        }

        void main() {
          vec4 m = texture(uMaps, vUv);
          vec4 aux = texture(uAux, vUv);
          vec4 usr = texture(uUser, vUv);

          // Dark cartographic basemap (#0D1117)
          vec3 col = vec3(0.051, 0.067, 0.090);

          // Subtle topographic elevation shading on dry Madhupur Terrace
          float elevShade = smoothstep(0.15, 0.75, m.g) * 0.028;
          col += vec3(elevShade * 0.85, elevShade * 0.95, elevShade * 0.75);

          // Faint arterial road grid (#94A3B8 ~16% alpha)
          if (uShowRoads > 0.5) {
            float rA = aux.r * 0.19;
            col = mix(col, vec3(0.580, 0.639, 0.722), rA);
          }

          // Glowing Physarum trail (deep teal -> luminous cyan-teal -> warm cream)
          float trail = max(texture(uTrail, vUv).r * uTrailScale, 0.0);
          float v = 1.0 - exp(-trail * uGain);
          float alpha = pow(clamp((v - 0.025) / 0.86, 0.0, 1.0), 0.84);

          vec3 c0 = vec3(0.055, 0.455, 0.565);
          vec3 c1 = vec3(0.176, 0.831, 0.749);
          vec3 c2 = vec3(0.996, 0.941, 0.541);
          vec3 slimeCol = v < 0.55
            ? mix(c0, c1, clamp(v / 0.55, 0.0, 1.0))
            : mix(c1, c2, clamp((v - 0.55) / 0.45, 0.0, 1.0));
          col = mix(col, slimeCol, alpha);

          // Highlight user-painted food disks softly in warm coral
          if (usr.r > 0.1) {
            col = mix(col, vec3(0.957, 0.320, 0.365), usr.r * 0.55);
          }

          // Translucent electric cyan monsoon floodwater + glowing shoreline
          bool water = m.r > 0.5;
          bool demFlood = (!water) && (uMonsoon > 0.01) && ((m.g * uDemMax) <= uMonsoon);
          bool userFlood = (!water) && (usr.g > 0.5);
          if (demFlood || userFlood) {
            vec3 floodTint = userFlood ? vec3(0.078, 0.565, 0.765) : vec3(0.024, 0.714, 0.831);
            float fAlpha = userFlood ? 0.68 : 0.58;
            col = mix(col, floodTint, fAlpha);
          } else if (!water) {
            // Check 4-neighbors for crisp glowing flood shoreline
            bool adj =
              isFloodAt(vUv + vec2(uTexel.x, 0.0)) ||
              isFloodAt(vUv - vec2(uTexel.x, 0.0)) ||
              isFloodAt(vUv + vec2(0.0, uTexel.y)) ||
              isFloodAt(vUv - vec2(0.0, uTexel.y));
            if (adj) {
              col = mix(col, vec3(0.404, 0.910, 0.976), 0.72);
            }
          }

          // Permanent rivers & crisp 1-px riverbank strictly ON TOP (zero bleed)
          if (water) {
            col = vec3(0.075, 0.161, 0.239); // #13293D
          } else if (aux.b > 0.5) {
            col = mix(col, vec3(0.133, 0.290, 0.424), 0.78); // #224A6C
          }

          fragColor = vec4(col, 1.0);
        }
      `;
      this.progRender = this._createProgram(renderVS, renderFS, null);

      // Cache uniform locations
      const gl = this.gl;
      this.uStep = {};
      [
        'uMaps', 'uAux', 'uUser', 'uTrail', 'uSize', 'uDemMax', 'uMonsoon',
        'uSensorAngle', 'uSensorDist', 'uTurnAngle', 'uSpeed', 'uChemoWeight',
        'uTrailScale', 'uFrameSeed',
      ].forEach((n) => (this.uStep[n] = gl.getUniformLocation(this.progStep, n)));

      this.uDep = {
        uSize: gl.getUniformLocation(this.progDeposit, 'uSize'),
        uDeposit: gl.getUniformLocation(this.progDeposit, 'uDeposit'),
      };

      this.uDiff = {};
      ['uTrail', 'uMaps', 'uUser', 'uTexel', 'uDemMax', 'uMonsoon', 'uDecay', 'uFoodEmit'].forEach(
        (n) => (this.uDiff[n] = gl.getUniformLocation(this.progDiffuse, n))
      );

      this.uRender = {};
      ['uTrail', 'uMaps', 'uAux', 'uUser', 'uTexel', 'uDemMax', 'uMonsoon', 'uGain', 'uTrailScale', 'uShowRoads'].forEach(
        (n) => (this.uRender[n] = gl.getUniformLocation(this.progRender, n))
      );
    }

    setAgentCount(nAgents) {
      const gl = this.gl;
      this.nAgents = nAgents;
      if (this.agentVBO) {
        gl.deleteBuffer(this.agentVBO[0]);
        gl.deleteBuffer(this.agentVBO[1]);
        gl.deleteVertexArray(this.agentVAO[0]);
        gl.deleteVertexArray(this.agentVAO[1]);
      }

      const initData = this._generateInitialAgents(nAgents);
      this.agentVBO = [gl.createBuffer(), gl.createBuffer()];
      this.agentVAO = [gl.createVertexArray(), gl.createVertexArray()];
      this.agentIdx = 0;

      for (let i = 0; i < 2; i++) {
        gl.bindVertexArray(this.agentVAO[i]);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.agentVBO[i]);
        gl.bufferData(gl.ARRAY_BUFFER, initData, gl.DYNAMIC_COPY);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
      }
      gl.bindVertexArray(null);
      gl.bindBuffer(gl.ARRAY_BUFFER, null);
      this.clearTrail();
    }

    _generateInitialAgents(n) {
      const out = new Float32Array(n * 4);
      const W = this.W;
      const H = this.H;
      const maps = this.mapData;
      const user = this.userMask;
      let seed = 133791;
      const rand = () => {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        return seed / 4294967296;
      };
      for (let i = 0; i < n; i++) {
        let px = W * 0.5;
        let py = H * 0.5;
        for (let tries = 0; tries < 32; tries++) {
          const cx = rand() * (W - 2) + 1;
          const cy = rand() * (H - 2) + 1;
          const idx = (Math.floor(cy) * W + Math.floor(cx)) * 4;
          if (maps[idx] < 128 && (!user || user[idx + 1] < 128)) {
            px = cx;
            py = cy;
            break;
          }
        }
        const off = i * 4;
        out[off] = px;
        out[off + 1] = py;
        out[off + 2] = rand() * Math.PI * 2;
        out[off + 3] = rand();
      }
      return out;
    }

    clearTrail() {
      const gl = this.gl;
      for (let i = 0; i < 2; i++) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.trailFBO[i]);
        gl.viewport(0, 0, this.W, this.H);
        gl.clearColor(0, 0, 0, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }

    resetAgents() {
      this.setAgentCount(this.nAgents);
    }

    _uploadFullUserMask() {
      const gl = this.gl;
      gl.bindTexture(gl.TEXTURE_2D, this.texUser);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, this.W, this.H, 0, gl.RGBA, gl.UNSIGNED_BYTE, this.userMask);
    }

    uploadUserRect(x0, y0, rw, rh) {
      const gl = this.gl;
      const sub = new Uint8Array(rw * rh * 4);
      for (let r = 0; r < rh; r++) {
        const srcOff = ((y0 + r) * this.W + x0) * 4;
        sub.set(this.userMask.subarray(srcOff, srcOff + rw * 4), r * rw * 4);
      }
      gl.bindTexture(gl.TEXTURE_2D, this.texUser);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, x0, y0, rw, rh, gl.RGBA, gl.UNSIGNED_BYTE, sub);
    }

    step(params, frameCounter) {
      const gl = this.gl;
      const readAgent = this.agentIdx;
      const writeAgent = 1 - readAgent;
      const readTrail = this.trailIdx;
      const writeTrail = 1 - readTrail;

      // Bind static & dynamic textures
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.texMaps);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.texAux);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, this.texUser);
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, this.trailTex[readTrail]);

      // --- Pass 1: Transform Feedback Agent Update ---
      gl.useProgram(this.progStep);
      gl.uniform1i(this.uStep.uMaps, 0);
      gl.uniform1i(this.uStep.uAux, 1);
      gl.uniform1i(this.uStep.uUser, 2);
      gl.uniform1i(this.uStep.uTrail, 3);
      gl.uniform2f(this.uStep.uSize, this.W, this.H);
      gl.uniform1f(this.uStep.uDemMax, this.demMaxM);
      gl.uniform1f(this.uStep.uMonsoon, params.monsoonLevel);
      gl.uniform1f(this.uStep.uSensorAngle, (params.sensorAngle * Math.PI) / 180.0);
      gl.uniform1f(this.uStep.uSensorDist, params.sensorDist);
      gl.uniform1f(this.uStep.uTurnAngle, (params.turnAngle * Math.PI) / 180.0);
      gl.uniform1f(this.uStep.uSpeed, params.speed);
      gl.uniform1f(this.uStep.uChemoWeight, params.chemoWeight);
      gl.uniform1f(this.uStep.uTrailScale, this.trailScale);
      gl.uniform1f(this.uStep.uFrameSeed, ((frameCounter * 0.6180339) % 97.0) + 0.13);

      gl.bindVertexArray(this.agentVAO[readAgent]);
      gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, this.agentVBO[writeAgent]);
      gl.enable(gl.RASTERIZER_DISCARD);
      gl.beginTransformFeedback(gl.POINTS);
      gl.drawArrays(gl.POINTS, 0, this.nAgents);
      gl.endTransformFeedback();
      gl.disable(gl.RASTERIZER_DISCARD);
      gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, null);
      gl.bindVertexArray(null);

      this.agentIdx = writeAgent;

      // --- Pass 2: Additive Deposit onto readTrail FBO ---
      // Unbind TEXTURE3 before attaching trailFBO[readTrail] to avoid WebGL feedback loop warnings
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, null);

      // Scale deposit inversely with agent count so 30k / 100k / 200k keep consistent brightness
      const densityScale = 100000 / Math.max(this.nAgents, 10000);
      const depVal = (params.deposit * Math.pow(densityScale, 0.72)) / this.trailScale;

      gl.bindFramebuffer(gl.FRAMEBUFFER, this.trailFBO[readTrail]);
      gl.viewport(0, 0, this.W, this.H);
      gl.useProgram(this.progDeposit);
      gl.uniform2f(this.uDep.uSize, this.W, this.H);
      gl.uniform1f(this.uDep.uDeposit, depVal);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.bindVertexArray(this.agentVAO[this.agentIdx]);
      gl.drawArrays(gl.POINTS, 0, this.nAgents);
      gl.disable(gl.BLEND);
      gl.bindVertexArray(null);

      // --- Pass 3: 3x3 Diffuse + Decay + Food Emission into writeTrail FBO ---
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.trailFBO[writeTrail]);
      gl.viewport(0, 0, this.W, this.H);
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, this.trailTex[readTrail]);
      gl.useProgram(this.progDiffuse);
      gl.uniform1i(this.uDiff.uTrail, 3);
      gl.uniform1i(this.uDiff.uMaps, 0);
      gl.uniform1i(this.uDiff.uUser, 2);
      gl.uniform2f(this.uDiff.uTexel, 1.0 / this.W, 1.0 / this.H);
      gl.uniform1f(this.uDiff.uDemMax, this.demMaxM);
      gl.uniform1f(this.uDiff.uMonsoon, params.monsoonLevel);
      gl.uniform1f(this.uDiff.uDecay, params.decay);
      gl.uniform1f(this.uDiff.uFoodEmit, params.foodRate / this.trailScale);

      gl.bindVertexArray(this.quadVAO);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindVertexArray(null);

      this.trailIdx = writeTrail;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }

    render(params) {
      const gl = this.gl;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.texMaps);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.texAux);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, this.texUser);
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, this.trailTex[this.trailIdx]);

      gl.useProgram(this.progRender);
      gl.uniform1i(this.uRender.uMaps, 0);
      gl.uniform1i(this.uRender.uAux, 1);
      gl.uniform1i(this.uRender.uUser, 2);
      gl.uniform1i(this.uRender.uTrail, 3);
      gl.uniform2f(this.uRender.uTexel, 1.0 / this.W, 1.0 / this.H);
      gl.uniform1f(this.uRender.uDemMax, this.demMaxM);
      gl.uniform1f(this.uRender.uMonsoon, params.monsoonLevel);
      gl.uniform1f(this.uRender.uGain, 0.24);
      gl.uniform1f(this.uRender.uTrailScale, this.trailScale);
      gl.uniform1f(this.uRender.uShowRoads, params.showRoads ? 1.0 : 0.0);

      gl.bindVertexArray(this.quadVAO);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindVertexArray(null);
    }
  }

  // -------------------------------------------------------------------------
  // Canvas2D TypedArray Fallback (~25,000 agents)
  // -------------------------------------------------------------------------
  class Canvas2DPhysarum {
    constructor(canvas, W, H, mapData, auxData, demMaxM) {
      this.canvas = canvas;
      this.canvas.width = W;
      this.canvas.height = H;
      this.ctx = canvas.getContext('2d');
      this.W = W;
      this.H = H;
      this.demMaxM = demMaxM;
      this.mapData = mapData;
      this.auxData = auxData;
      this.nAgents = 24000;

      const Npx = W * H;
      this.water = new Uint8Array(Npx);
      this.dem = new Float32Array(Npx);
      this.baseFood = new Float32Array(Npx);
      this.roads = new Float32Array(Npx);
      this.chemo = new Float32Array(Npx);
      this.shore = new Uint8Array(Npx);
      this.userMask = new Uint8Array(Npx * 4);
      this.blocked = new Uint8Array(Npx);

      for (let i = 0; i < Npx; i++) {
        const j = i * 4;
        this.water[i] = mapData[j] > 128 ? 1 : 0;
        this.dem[i] = (mapData[j + 1] / 255.0) * demMaxM;
        this.baseFood[i] = mapData[j + 2] / 255.0;
        this.roads[i] = auxData[j] / 255.0;
        this.chemo[i] = auxData[j + 1] / 255.0;
        this.shore[i] = auxData[j + 2] > 128 ? 1 : 0;
      }

      this.trail = new Float32Array(Npx);
      this.trailTmp = new Float32Array(Npx);
      this.imgData = this.ctx.createImageData(W, H);
      this.setAgentCount(this.nAgents);
    }

    setAgentCount(n) {
      this.nAgents = Math.min(n, 30000);
      this.ax = new Float32Array(this.nAgents);
      this.ay = new Float32Array(this.nAgents);
      this.aa = new Float32Array(this.nAgents);
      this.resetAgents();
    }

    resetAgents() {
      const W = this.W;
      const H = this.H;
      for (let i = 0; i < this.nAgents; i++) {
        let px = W * 0.5;
        let py = H * 0.5;
        for (let t = 0; t < 24; t++) {
          const cx = Math.random() * (W - 2) + 1;
          const cy = Math.random() * (H - 2) + 1;
          const idx = Math.floor(cy) * W + Math.floor(cx);
          if (!this.water[idx] && this.userMask[idx * 4 + 1] < 128) {
            px = cx;
            py = cy;
            break;
          }
        }
        this.ax[i] = px;
        this.ay[i] = py;
        this.aa[i] = Math.random() * Math.PI * 2;
      }
      this.trail.fill(0);
    }

    _uploadFullUserMask() {}
    uploadUserRect() {}

    _syncBlocked(monsoon) {
      const Npx = this.W * this.H;
      const useM = monsoon > 0.01;
      for (let i = 0; i < Npx; i++) {
        this.blocked[i] =
          this.water[i] ||
          (useM && this.dem[i] <= monsoon) ||
          this.userMask[i * 4 + 1] > 128
            ? 1
            : 0;
      }
    }

    step(params) {
      const W = this.W;
      const H = this.H;
      this._syncBlocked(params.monsoonLevel);

      const sa = (params.sensorAngle * Math.PI) / 180.0;
      const sd = params.sensorDist;
      const ra = (params.turnAngle * Math.PI) / 180.0;
      const sp = params.speed;
      const dep = params.deposit * 1.6;
      const cw = params.chemoWeight;

      const sense = (x, y, ang) => {
        const ca = Math.cos(ang);
        const sa0 = Math.sin(ang);
        const qx = x + sd * ca;
        const qy = y + sd * sa0;
        if (qx < 0 || qx >= W || qy < 0 || qy >= H) return -1;
        const qi = (qy | 0) * W + (qx | 0);
        if (this.blocked[qi]) return -1;
        const mx = x + 0.5 * sd * ca;
        const my = y + 0.5 * sd * sa0;
        if (this.blocked[(my | 0) * W + (mx | 0)]) return -1;
        return this.trail[qi] + cw * this.chemo[qi];
      };

      for (let i = 0; i < this.nAgents; i++) {
        let x = this.ax[i];
        let y = this.ay[i];
        let a = this.aa[i];
        const ci = (y | 0) * W + (x | 0);
        if (this.blocked[ci]) {
          for (let k = 0; k < 12; k++) {
            const nx = Math.random() * (W - 2) + 1;
            const ny = Math.random() * (H - 2) + 1;
            if (!this.blocked[(ny | 0) * W + (nx | 0)]) {
              x = nx;
              y = ny;
              a = Math.random() * Math.PI * 2;
              break;
            }
          }
          this.ax[i] = x;
          this.ay[i] = y;
          this.aa[i] = a;
          continue;
        }

        const f = sense(x, y, a);
        const fl = sense(x, y, a + sa);
        const fr = sense(x, y, a - sa);
        if (f > fl && f > fr) {
          // straight
        } else if (f < fl && f < fr) {
          a += Math.random() < 0.5 ? ra : -ra;
        } else if (fl > fr) {
          a += ra;
        } else if (fr > fl) {
          a -= ra;
        }

        let nx = x + sp * Math.cos(a);
        let ny = y + sp * Math.sin(a);
        if (nx < 0) { nx = -nx; a = Math.PI - a; }
        else if (nx >= W) { nx = 2 * W - nx - 0.01; a = Math.PI - a; }
        if (ny < 0) { ny = -ny; a = -a; }
        else if (ny >= H) { ny = 2 * H - ny - 0.01; a = -a; }
        nx = Math.max(0.01, Math.min(W - 0.01, nx));
        ny = Math.max(0.01, Math.min(H - 0.01, ny));

        const ni = (ny | 0) * W + (nx | 0);
        if (!this.blocked[ni]) {
          x = nx;
          y = ny;
          this.trail[ni] += dep;
        } else {
          a = Math.random() * Math.PI * 2;
        }
        this.ax[i] = x;
        this.ay[i] = y;
        this.aa[i] = a;
      }

      // 3x3 Diffuse + Decay
      const keep = 1.0 - params.decay;
      const fRate = params.foodRate;
      const tr = this.trail;
      const tmp = this.trailTmp;
      for (let y = 1; y < H - 1; y++) {
        const row = y * W;
        for (let x = 1; x < W - 1; x++) {
          const idx = row + x;
          if (this.blocked[idx]) {
            tmp[idx] = 0;
            continue;
          }
          const sum =
            tr[idx - W - 1] + tr[idx - W] + tr[idx - W + 1] +
            tr[idx - 1] + tr[idx] + tr[idx + 1] +
            tr[idx + W - 1] + tr[idx + W] + tr[idx + W + 1];
          const uj = idx * 4;
          const bf = this.baseFood[idx] * (1.0 - this.userMask[uj + 2] / 255.0);
          const uf = this.userMask[uj] / 255.0;
          tmp[idx] = (sum / 9.0) * keep + Math.max(bf, uf) * fRate;
        }
      }
      this.trail = tmp;
      this.trailTmp = tr;
    }

    render(params) {
      const W = this.W;
      const H = this.H;
      const out = this.imgData.data;
      const monsoon = params.monsoonLevel;
      const useM = monsoon > 0.01;
      const showRoads = params.showRoads;
      const gain = 0.25;

      for (let i = 0; i < W * H; i++) {
        const j = i * 4;
        if (this.water[i]) {
          out[j] = 19; out[j + 1] = 41; out[j + 2] = 61; out[j + 3] = 255;
          continue;
        }
        let r = 13, g = 17, b = 23;
        if (showRoads && this.roads[i] > 0.01) {
          const ra = this.roads[i] * 0.19;
          r += (148 - r) * ra;
          g += (163 - g) * ra;
          b += (184 - b) * ra;
        }
        const v = 1.0 - Math.exp(-this.trail[i] * gain);
        if (v > 0.03) {
          const a = Math.min(1.0, (v - 0.03) / 0.85);
          let sr, sg, sb;
          if (v < 0.55) {
            const t = v / 0.55;
            sr = 14 + (45 - 14) * t;
            sg = 116 + (212 - 116) * t;
            sb = 144 + (191 - 144) * t;
          } else {
            const t = (v - 0.55) / 0.45;
            sr = 45 + (254 - 45) * t;
            sg = 212 + (240 - 212) * t;
            sb = 191 + (138 - 191) * t;
          }
          r += (sr - r) * a;
          g += (sg - g) * a;
          b += (sb - b) * a;
        }
        if ((useM && this.dem[i] <= monsoon) || this.userMask[j + 1] > 128) {
          r = r * 0.40 + 6 * 0.60;
          g = g * 0.40 + 182 * 0.60;
          b = b * 0.40 + 212 * 0.60;
        } else if (this.shore[i]) {
          r = r * 0.25 + 34 * 0.75;
          g = g * 0.25 + 74 * 0.75;
          b = b * 0.25 + 108 * 0.75;
        }
        out[j] = r | 0;
        out[j + 1] = g | 0;
        out[j + 2] = b | 0;
        out[j + 3] = 255;
      }
      this.ctx.putImageData(this.imgData, 0, 0);
    }
  }

  // -------------------------------------------------------------------------
  // Crisp HiDPI 2D Overlay Renderer (MRT-6, Anchor Labels, Rivers, Scale Bar)
  // -------------------------------------------------------------------------
  function drawOverlay(overlayCanvas, meta, params) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = overlayCanvas.getBoundingClientRect();
    const cw = Math.max(1, Math.round(rect.width * dpr));
    const ch = Math.max(1, Math.round(rect.height * dpr));
    if (overlayCanvas.width !== cw || overlayCanvas.height !== ch) {
      overlayCanvas.width = cw;
      overlayCanvas.height = ch;
    }

    const ctx = overlayCanvas.getContext('2d');
    ctx.clearRect(0, 0, cw, ch);
    ctx.save();
    ctx.scale(dpr, dpr);

    const W = rect.width;
    const H = rect.height;
    const scale = W / 400.0;

    // 1. MRT Line 6 glowing magenta polyline + stations
    if (params.showMrt && meta.mrt6) {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const seg of meta.mrt6.tracks || []) {
        if (seg.length < 2) continue;
        ctx.beginPath();
        seg.forEach(([u, v], idx) => {
          if (idx === 0) ctx.moveTo(u * W, v * H);
          else ctx.lineTo(u * W, v * H);
        });
        ctx.strokeStyle = 'rgba(236, 72, 153, 0.35)';
        ctx.lineWidth = Math.max(4, 6.5 * scale);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.lineWidth = Math.max(2, 3.0 * scale);
        ctx.stroke();

        ctx.strokeStyle = '#EC4899';
        ctx.lineWidth = Math.max(1.5, 2.2 * scale);
        ctx.stroke();
      }
      for (const st of meta.mrt6.stations || []) {
        const sx = st.u * W;
        const sy = st.v * H;
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(2.2, 2.8 * scale), 0, Math.PI * 2);
        ctx.fillStyle = '#0F172A';
        ctx.fill();
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = 'rgba(255,255,255,0.92)';
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(1.2, 1.5 * scale), 0, Math.PI * 2);
        ctx.fillStyle = '#EC4899';
        ctx.fill();
      }
    }

    // 2. Subtle italic water labels & neighborhood hubs
    if (params.showLabels) {
      // River labels
      ctx.font = `italic 500 ${Math.max(9.5, Math.round(10.5 * scale))}px "DM Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const rv of meta.rivers || []) {
        ctx.save();
        ctx.translate(rv.u * W, rv.v * H);
        ctx.rotate((-rv.angle * Math.PI) / 180.0);
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(8, 17, 30, 0.85)';
        ctx.strokeText(rv.label, 0, 0);
        ctx.fillStyle = 'rgba(147, 197, 253, 0.78)';
        ctx.fillText(rv.label, 0, 0);
        ctx.restore();
      }

      // Secondary WorldPop hubs (tiny warm pins)
      const anchorIds = new Set((meta.anchors || []).map((a) => a.hub_id));
      for (const h of meta.hubs || []) {
        if (anchorIds.has(h.id)) continue;
        const hx = h.u * W;
        const hy = h.v * H;
        ctx.beginPath();
        ctx.arc(hx, hy, Math.max(2.0, 2.4 * scale), 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(251, 113, 133, 0.72)';
        ctx.fill();
        ctx.lineWidth = 0.9;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.stroke();
      }

      // 8 Iconic Dhaka Anchor Hubs + Haloed Sans-Serif Labels
      const fontSize = Math.max(10, Math.round(11.5 * scale));
      ctx.font = `600 ${fontSize}px "DM Sans", sans-serif`;
      for (const a of meta.anchors || []) {
        const ax = a.u * W;
        const ay = a.v * H;

        // Outer dark halo + white ring + coral center
        ctx.beginPath();
        ctx.arc(ax, ay, Math.max(4.4, 5.2 * scale), 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(9, 13, 20, 0.82)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(ax, ay, Math.max(3.3, 4.0 * scale), 0, Math.PI * 2);
        ctx.fillStyle = '#F8FAFC';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(ax, ay, Math.max(2.1, 2.5 * scale), 0, Math.PI * 2);
        ctx.fillStyle = '#F43F5E';
        ctx.fill();

        const lx = ax + a.dx * W * 1.15;
        const ly = ay + a.dy * H * 1.15;
        ctx.textAlign = a.align && a.align.startsWith('r') ? 'right' : 'left';
        ctx.textBaseline = a.align && a.align.endsWith('b') ? 'bottom' : 'middle';
        ctx.lineWidth = 3.2;
        ctx.lineJoin = 'round';
        ctx.strokeStyle = 'rgba(8, 12, 20, 0.92)';
        ctx.strokeText(a.label, lx, ly);
        ctx.fillStyle = '#F8FAFC';
        ctx.fillText(a.label, lx, ly);
      }
    }

    // 3. Compact Scale Bar (2 km) + North Arrow (bottom-right)
    const domainWkm = (meta.domain_km && meta.domain_km[0]) || 15.72;
    const barPx = (2.0 / domainWkm) * W;
    const pad = 12;
    const pillW = barPx + 42;
    const pillH = 28;
    const px0 = W - pad - pillW;
    const py0 = H - pad - pillH;

    ctx.fillStyle = 'rgba(11, 17, 27, 0.80)';
    ctx.strokeStyle = 'rgba(71, 85, 105, 0.65)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(px0, py0, pillW, pillH, 6);
    else ctx.rect(px0, py0, pillW, pillH);
    ctx.fill();
    ctx.stroke();

    // North arrow
    const nx = px0 + 14;
    const nyTop = py0 + 5;
    const nyBot = py0 + 20;
    ctx.strokeStyle = '#E2E8F0';
    ctx.fillStyle = '#E2E8F0';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(nx, nyBot - 2);
    ctx.lineTo(nx, nyTop + 4);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(nx, nyTop);
    ctx.lineTo(nx - 3.2, nyTop + 6);
    ctx.lineTo(nx + 3.2, nyTop + 6);
    ctx.closePath();
    ctx.fill();
    ctx.font = '700 8px "DM Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#94A3B8';
    ctx.fillText('N', nx, nyBot - 2);

    // Scale bar line
    const sx0 = px0 + 28;
    const sx1 = sx0 + barPx;
    const sy = py0 + 19;
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(sx0, sy - 3);
    ctx.lineTo(sx0, sy + 2);
    ctx.moveTo(sx0, sy);
    ctx.lineTo(sx1, sy);
    ctx.moveTo(sx1, sy - 3);
    ctx.lineTo(sx1, sy + 2);
    ctx.stroke();
    ctx.font = '600 9.5px "DM Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillStyle = '#E2E8F0';
    ctx.fillText('2 km', (sx0 + sx1) * 0.5, sy - 3);

    ctx.restore();
  }

  // -------------------------------------------------------------------------
  // Main Controller Bootstrap
  // -------------------------------------------------------------------------
  async function initDhakaSimulator() {
    const simCanvas = document.getElementById('sim-canvas');
    const overlayCanvas = document.getElementById('sim-overlay');
    const statusBanner = document.getElementById('sim-status-banner');
    if (!simCanvas || !overlayCanvas) return;

    // Warn cleanly if opened via file://
    if (window.location.protocol === 'file:') {
      if (statusBanner) {
        statusBanner.hidden = false;
        statusBanner.innerHTML =
          '<b>Local preview note:</b> Opened via <code>file://</code>. Serve this folder over HTTP (e.g., <code>python -m http.server 8000</code>) so the browser can load Dhaka map textures without CORS restrictions.';
      }
    }

    const els = {
      monsoon: document.getElementById('ctrl-monsoon'),
      monsoonVal: document.getElementById('val-monsoon'),
      floodPct: document.getElementById('hud-flood-pct'),
      hudLevel: document.getElementById('hud-level'),
      hudEngine: document.getElementById('hud-engine'),
      hudFps: document.getElementById('hud-fps'),
      sa: document.getElementById('ctrl-sa'),
      saVal: document.getElementById('val-sa'),
      sd: document.getElementById('ctrl-sd'),
      sdVal: document.getElementById('val-sd'),
      decay: document.getElementById('ctrl-decay'),
      decayVal: document.getElementById('val-decay'),
      togMrt: document.getElementById('tog-mrt'),
      togLabels: document.getElementById('tog-labels'),
      togRoads: document.getElementById('tog-roads'),
      btnPause: document.getElementById('btn-pause'),
      btnReset: document.getElementById('btn-reset'),
      btnClearFlood: document.getElementById('btn-clear-flood'),
      brushBtns: document.querySelectorAll('[data-brush]'),
      qualityBtns: document.querySelectorAll('[data-quality]'),
    };

    const params = Object.assign({}, DEFAULTS);
    params.quality = isMobileDevice() ? 'mobile' : 'balanced';

    // Load compact Dhaka map pack in parallel
    let meta, mapImg, auxImg;
    try {
      const [metaResp, img1, img2] = await Promise.all([
        fetch(`${ASSET_BASE}/dhaka_hubs.json`),
        loadImage(`${ASSET_BASE}/dhaka_sim_maps.png`),
        loadImage(`${ASSET_BASE}/dhaka_roads.png`),
      ]);
      if (!metaResp.ok) throw new Error('HTTP ' + metaResp.status);
      meta = await metaResp.json();
      mapImg = img1;
      auxImg = img2;
    } catch (err) {
      console.error('Dhaka map pack load failed:', err);
      if (statusBanner) {
        statusBanner.hidden = false;
        statusBanner.innerHTML =
          '<b>Could not load Dhaka map pack:</b> Serve via HTTP (<code>python -m http.server 8000</code>) or GitHub Pages.';
      }
      return;
    }

    const W = meta.width;
    const H = meta.height;
    const demMaxM = meta.dem_max_m || 20.0;
    const mapData = extractImagePixels(mapImg);
    const auxData = extractImagePixels(auxImg);

    // Precompute CPU lookup arrays for fast real-time Flooded Area % readout
    const Npx = W * H;
    const waterBits = new Uint8Array(Npx);
    const demMeters = new Float32Array(Npx);
    let totalLandPx = 0;
    for (let i = 0; i < Npx; i++) {
      const w = mapData[i * 4] > 128 ? 1 : 0;
      waterBits[i] = w;
      demMeters[i] = (mapData[i * 4 + 1] / 255.0) * demMaxM;
      if (!w) totalLandPx++;
    }

    // Set internal backing size to match Dhaka metric grid (400x572)
    simCanvas.width = W;
    simCanvas.height = H;

    let engine = null;
    let engineLabel = '';
    const initialCount = QUALITY_COUNTS[params.quality];
    try {
      engine = new WebGL2Physarum(simCanvas, W, H, mapData, auxData, demMaxM, initialCount);
      engineLabel = `WebGL2 · ${(engine.nAgents / 1000).toFixed(0)}k`;
    } catch (e) {
      console.warn('WebGL2 unavailable, falling back to Canvas2D:', e);
      engine = new Canvas2DPhysarum(simCanvas, W, H, mapData, auxData, demMaxM);
      engineLabel = `Canvas2D · ${(engine.nAgents / 1000).toFixed(0)}k`;
    }

    if (els.hudEngine) els.hudEngine.textContent = engineLabel;

    function updateFloodReadout() {
      const lvl = params.monsoonLevel;
      const useM = lvl > 0.01;
      const usr = engine.userMask;
      let flooded = 0;
      for (let i = 0; i < Npx; i++) {
        if (waterBits[i]) continue;
        if ((useM && demMeters[i] <= lvl) || usr[i * 4 + 1] > 128) {
          flooded++;
        }
      }
      const pct = (100.0 * flooded) / Math.max(totalLandPx, 1);
      if (els.floodPct) els.floodPct.textContent = `${pct.toFixed(1)}%`;
      if (els.hudLevel) els.hudLevel.textContent = `${lvl.toFixed(1)} m`;
      if (els.monsoonVal) els.monsoonVal.textContent = `${lvl.toFixed(1)} m`;
    }

    function paintAtClient(clientX, clientY, mode) {
      const rect = simCanvas.getBoundingClientRect();
      const gx = ((clientX - rect.left) / rect.width) * W;
      const gy = ((clientY - rect.top) / rect.height) * H;
      if (gx < 0 || gx >= W || gy < 0 || gy >= H) return;

      const r = params.brushRadius;
      const r2 = r * r;
      const x0 = Math.max(0, Math.floor(gx - r));
      const y0 = Math.max(0, Math.floor(gy - r));
      const x1 = Math.min(W - 1, Math.ceil(gx + r));
      const y1 = Math.min(H - 1, Math.ceil(gy + r));
      const usr = engine.userMask;

      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x - gx;
          const dy = y - gy;
          if (dx * dx + dy * dy > r2) continue;
          const idx = y * W + x;
          const j = idx * 4;
          if (mode === 'food') {
            if (!waterBits[idx]) {
              usr[j] = 255;       // userFood
              usr[j + 1] = 0;     // clear roadblock
              usr[j + 2] = 0;
            }
          } else if (mode === 'flood') {
            if (!waterBits[idx]) {
              usr[j] = 0;
              usr[j + 1] = 255;   // userFlood / roadblock
            }
          } else if (mode === 'erase') {
            usr[j] = 0;
            usr[j + 1] = 0;
            usr[j + 2] = 255;     // erase base food in painted spot
          }
        }
      }
      engine.uploadUserRect(x0, y0, x1 - x0 + 1, y1 - y0 + 1);
      if (mode === 'flood' || mode === 'erase') updateFloodReadout();
    }

    // Pointer painting (supports mouse left/right drag + touch drag)
    let isDrawing = false;
    let activePointerMode = params.brushMode;

    overlayCanvas.addEventListener('contextmenu', (e) => e.preventDefault());
    overlayCanvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      overlayCanvas.setPointerCapture(e.pointerId);
      isDrawing = true;
      activePointerMode = e.button === 2 ? 'flood' : params.brushMode;
      paintAtClient(e.clientX, e.clientY, activePointerMode);
    });
    overlayCanvas.addEventListener('pointermove', (e) => {
      if (!isDrawing) return;
      paintAtClient(e.clientX, e.clientY, activePointerMode);
    });
    const endDraw = () => { isDrawing = false; };
    overlayCanvas.addEventListener('pointerup', endDraw);
    overlayCanvas.addEventListener('pointercancel', endDraw);

    // Wire sliders & controls
    const syncOverlay = () => drawOverlay(overlayCanvas, meta, params);

    if (els.monsoon) {
      els.monsoon.value = String(params.monsoonLevel);
      els.monsoon.addEventListener('input', () => {
        params.monsoonLevel = parseFloat(els.monsoon.value);
        updateFloodReadout();
      });
    }
    if (els.sa) {
      els.sa.value = String(params.sensorAngle);
      if (els.saVal) els.saVal.textContent = `${params.sensorAngle.toFixed(0)}°`;
      els.sa.addEventListener('input', () => {
        params.sensorAngle = parseFloat(els.sa.value);
        if (els.saVal) els.saVal.textContent = `${params.sensorAngle.toFixed(0)}°`;
      });
    }
    if (els.sd) {
      els.sd.value = String(params.sensorDist);
      if (els.sdVal) els.sdVal.textContent = `${params.sensorDist.toFixed(0)} px`;
      els.sd.addEventListener('input', () => {
        params.sensorDist = parseFloat(els.sd.value);
        if (els.sdVal) els.sdVal.textContent = `${params.sensorDist.toFixed(0)} px`;
      });
    }
    if (els.decay) {
      els.decay.value = String(params.decay);
      if (els.decayVal) els.decayVal.textContent = params.decay.toFixed(2);
      els.decay.addEventListener('input', () => {
        params.decay = parseFloat(els.decay.value);
        if (els.decayVal) els.decayVal.textContent = params.decay.toFixed(2);
      });
    }

    if (els.togMrt) {
      els.togMrt.checked = params.showMrt;
      els.togMrt.addEventListener('change', () => {
        params.showMrt = els.togMrt.checked;
        syncOverlay();
      });
    }
    if (els.togLabels) {
      els.togLabels.checked = params.showLabels;
      els.togLabels.addEventListener('change', () => {
        params.showLabels = els.togLabels.checked;
        syncOverlay();
      });
    }
    if (els.togRoads) {
      els.togRoads.checked = params.showRoads;
      els.togRoads.addEventListener('change', () => {
        params.showRoads = els.togRoads.checked;
      });
    }

    els.brushBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.brush === params.brushMode);
      btn.addEventListener('click', () => {
        params.brushMode = btn.dataset.brush;
        els.brushBtns.forEach((b) => b.classList.toggle('active', b === btn));
      });
    });

    els.qualityBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.quality === params.quality);
      btn.addEventListener('click', () => {
        const q = btn.dataset.quality;
        params.quality = q;
        els.qualityBtns.forEach((b) => b.classList.toggle('active', b === btn));
        engine.setAgentCount(QUALITY_COUNTS[q]);
        if (els.hudEngine) {
          const prefix = engine instanceof WebGL2Physarum ? 'WebGL2' : 'Canvas2D';
          els.hudEngine.textContent = `${prefix} · ${(engine.nAgents / 1000).toFixed(0)}k`;
        }
      });
    });

    let paused = false;
    if (els.btnPause) {
      els.btnPause.addEventListener('click', () => {
        paused = !paused;
        els.btnPause.textContent = paused ? 'Resume' : 'Pause';
      });
    }
    if (els.btnReset) {
      els.btnReset.addEventListener('click', () => {
        engine.userMask.fill(0);
        engine._uploadFullUserMask();
        params.monsoonLevel = 0.0;
        if (els.monsoon) els.monsoon.value = '0';
        engine.resetAgents();
        updateFloodReadout();
      });
    }
    if (els.btnClearFlood) {
      els.btnClearFlood.addEventListener('click', () => {
        params.monsoonLevel = 0.0;
        if (els.monsoon) els.monsoon.value = '0';
        const usr = engine.userMask;
        for (let i = 0; i < Npx; i++) usr[i * 4 + 1] = 0;
        engine._uploadFullUserMask();
        updateFloodReadout();
      });
    }

    // ResizeObserver for crisp HiDPI overlay labels
    if (window.ResizeObserver) {
      new ResizeObserver(() => syncOverlay()).observe(overlayCanvas);
    } else {
      window.addEventListener('resize', syncOverlay);
    }

    updateFloodReadout();
    syncOverlay();

    // Warm up 45 quick steps so visitors immediately see forming Dhaka veins on load
    for (let w = 0; w < 45; w++) {
      engine.step(params, w + 1);
    }
    engine.render(params);

    // Pause simulation off-screen to save battery
    let isVisible = true;
    if (window.IntersectionObserver) {
      new IntersectionObserver(
        (entries) => {
          isVisible = entries[0].isIntersecting;
        },
        { threshold: 0.05 }
      ).observe(simCanvas);
    }

    // Expose tiny test hook for automated checks (read-only state inspection)
    window.__DHAKA_SIM__ = {
      getEngineName: () => (engine instanceof WebGL2Physarum ? 'webgl2' : 'canvas2d'),
      getAgentCount: () => engine.nAgents,
      setMonsoonLevel: (m) => {
        params.monsoonLevel = m;
        if (els.monsoon) els.monsoon.value = String(m);
        updateFloodReadout();
        for (let k = 0; k < 12; k++) engine.step(params, ++frameCounter);
        engine.render(params);
      },
    };

    let frameCounter = 50;
    let fpsFrames = 0;
    let fpsLast = performance.now();

    function loop(now) {
      requestAnimationFrame(loop);
      if (!isVisible) return;

      if (!paused) {
        const subSteps = engine instanceof WebGL2Physarum ? 2 : 1;
        for (let s = 0; s < subSteps; s++) {
          frameCounter++;
          engine.step(params, frameCounter);
        }
      }
      engine.render(params);

      fpsFrames++;
      if (now - fpsLast >= 600) {
        const fps = (fpsFrames * 1000) / (now - fpsLast);
        if (els.hudFps) els.hudFps.textContent = `${Math.round(fps)} fps`;
        fpsFrames = 0;
        fpsLast = now;
      }
    }

    requestAnimationFrame(loop);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDhakaSimulator);
  } else {
    initDhakaSimulator();
  }
})();
