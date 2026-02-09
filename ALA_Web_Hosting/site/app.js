/* ============================================================
   app.js  (Three.js Liquid Gradient Engine)
   Requires: three.min.js loaded BEFORE this file
   Creates: window.ALAApp
   ============================================================ */
(() => {
  "use strict";

  if (typeof THREE === "undefined") {
    console.error("THREE not found. Load three.min.js before app.js");
    return;
  }

  class TouchTexture {
    constructor() {
      this.size = 64;
      this.width = this.height = this.size;
      this.maxAge = 64;
      this.radius = 0.25 * this.size;
      this.speed = 1 / this.maxAge;
      this.trail = [];
      this.last = null;
      this._init();
    }
    _init() {
      this.canvas = document.createElement("canvas");
      this.canvas.width = this.width;
      this.canvas.height = this.height;
      this.ctx = this.canvas.getContext("2d", { alpha: false });
      this.ctx.fillStyle = "black";
      this.ctx.fillRect(0, 0, this.width, this.height);
      this.texture = new THREE.Texture(this.canvas);
      this.texture.needsUpdate = true;
    }
    clear() {
      this.ctx.fillStyle = "black";
      this.ctx.fillRect(0, 0, this.width, this.height);
    }
    addTouch(p) {
      let force = 0, vx = 0, vy = 0;
      const last = this.last;
      if (last) {
        const dx = p.x - last.x;
        const dy = p.y - last.y;
        if (dx === 0 && dy === 0) return;
        const dd = dx * dx + dy * dy;
        const d = Math.sqrt(dd);
        vx = dx / d;
        vy = dy / d;
        force = Math.min(dd * 20000, 2.0);
      }
      this.last = { x: p.x, y: p.y };
      this.trail.push({ x: p.x, y: p.y, age: 0, force, vx, vy });
    }
    drawPoint(pt) {
      const pos = { x: pt.x * this.width, y: (1 - pt.y) * this.height };

      let intensity = 1;
      if (pt.age < this.maxAge * 0.3) {
        intensity = Math.sin((pt.age / (this.maxAge * 0.3)) * (Math.PI / 2));
      } else {
        const t = 1 - (pt.age - this.maxAge * 0.3) / (this.maxAge * 0.7);
        intensity = -t * (t - 2);
      }
      intensity *= pt.force;

      const radius = this.radius;
      const color = `${((pt.vx + 1) / 2) * 255},${((pt.vy + 1) / 2) * 255},${intensity * 255}`;
      const offset = this.size * 5;

      this.ctx.shadowOffsetX = offset;
      this.ctx.shadowOffsetY = offset;
      this.ctx.shadowBlur = radius;
      this.ctx.shadowColor = `rgba(${color},${0.2 * intensity})`;

      this.ctx.beginPath();
      this.ctx.fillStyle = "rgba(255,0,0,1)";
      this.ctx.arc(pos.x - offset, pos.y - offset, radius, 0, Math.PI * 2);
      this.ctx.fill();
    }
    update() {
      this.clear();
      const speed = this.speed;
      for (let i = this.trail.length - 1; i >= 0; i--) {
        const p = this.trail[i];
        const f = p.force * speed * (1 - p.age / this.maxAge);
        p.x += p.vx * f;
        p.y += p.vy * f;
        p.age++;
        if (p.age > this.maxAge) this.trail.splice(i, 1);
        else this.drawPoint(p);
      }
      this.texture.needsUpdate = true;
    }
  }

  class GradientBackground {
    constructor(manager) {
      this.manager = manager;
      this.mesh = null;
      this.uniforms = {
        uTime: { value: 0 },
        uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
        uColor1: { value: new THREE.Vector3(0.945, 0.353, 0.133) },
        uColor2: { value: new THREE.Vector3(0.039, 0.055, 0.153) },
        uColor3: { value: new THREE.Vector3(0.945, 0.353, 0.133) },
        uColor4: { value: new THREE.Vector3(0.039, 0.055, 0.153) },
        uColor5: { value: new THREE.Vector3(0.945, 0.353, 0.133) },
        uColor6: { value: new THREE.Vector3(0.039, 0.055, 0.153) },
        uSpeed: { value: 1.5 },
        uIntensity: { value: 1.8 },
        uTouchTexture: { value: null },
        uGrainIntensity: { value: 0.08 },
        uDarkNavy: { value: new THREE.Vector3(0.039, 0.055, 0.153) },
        uGradientSize: { value: 0.45 },
        uGradientCount: { value: 12.0 },
        uColor1Weight: { value: 0.5 },
        uColor2Weight: { value: 1.8 }
      };
    }

    init() {
      const viewSize = this.manager.getViewSize();
      const geo = new THREE.PlaneGeometry(viewSize.width, viewSize.height, 1, 1);

      const mat = new THREE.ShaderMaterial({
        uniforms: this.uniforms,
        vertexShader: `
          varying vec2 vUv;
          void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position.xyz,1.);vUv=uv;}
        `,
        fragmentShader: `
          uniform float uTime;uniform vec2 uResolution;
          uniform vec3 uColor1;uniform vec3 uColor2;uniform vec3 uColor3;uniform vec3 uColor4;uniform vec3 uColor5;uniform vec3 uColor6;
          uniform float uSpeed;uniform float uIntensity;uniform sampler2D uTouchTexture;uniform float uGrainIntensity;
          uniform vec3 uDarkNavy;uniform float uGradientSize;uniform float uGradientCount;uniform float uColor1Weight;uniform float uColor2Weight;
          varying vec2 vUv;

          float grain(vec2 uv,float time){
            vec2 gUv=uv*uResolution*.5;
            float g=fract(sin(dot(gUv+time,vec2(12.9898,78.233)))*43758.5453);
            return g*2.0-1.0;
          }

          vec3 grad(vec2 uv,float t){
            float r=uGradientSize;

            vec2 c1=vec2(.5+sin(t*uSpeed*.4)*.4,.5+cos(t*uSpeed*.5)*.4);
            vec2 c2=vec2(.5+cos(t*uSpeed*.6)*.5,.5+sin(t*uSpeed*.45)*.5);
            vec2 c3=vec2(.5+sin(t*uSpeed*.35)*.45,.5+cos(t*uSpeed*.55)*.45);
            vec2 c4=vec2(.5+cos(t*uSpeed*.5)*.4,.5+sin(t*uSpeed*.4)*.4);
            vec2 c5=vec2(.5+sin(t*uSpeed*.7)*.35,.5+cos(t*uSpeed*.6)*.35);
            vec2 c6=vec2(.5+cos(t*uSpeed*.45)*.5,.5+sin(t*uSpeed*.65)*.5);

            vec2 c7=vec2(.5+sin(t*uSpeed*.55)*.38,.5+cos(t*uSpeed*.48)*.42);
            vec2 c8=vec2(.5+cos(t*uSpeed*.65)*.36,.5+sin(t*uSpeed*.52)*.44);
            vec2 c9=vec2(.5+sin(t*uSpeed*.42)*.41,.5+cos(t*uSpeed*.58)*.39);
            vec2 c10=vec2(.5+cos(t*uSpeed*.48)*.37,.5+sin(t*uSpeed*.62)*.43);
            vec2 c11=vec2(.5+sin(t*uSpeed*.68)*.33,.5+cos(t*uSpeed*.44)*.46);
            vec2 c12=vec2(.5+cos(t*uSpeed*.38)*.39,.5+sin(t*uSpeed*.56)*.41);

            float i1=1.-smoothstep(0.,r,length(uv-c1));
            float i2=1.-smoothstep(0.,r,length(uv-c2));
            float i3=1.-smoothstep(0.,r,length(uv-c3));
            float i4=1.-smoothstep(0.,r,length(uv-c4));
            float i5=1.-smoothstep(0.,r,length(uv-c5));
            float i6=1.-smoothstep(0.,r,length(uv-c6));
            float i7=1.-smoothstep(0.,r,length(uv-c7));
            float i8=1.-smoothstep(0.,r,length(uv-c8));
            float i9=1.-smoothstep(0.,r,length(uv-c9));
            float i10=1.-smoothstep(0.,r,length(uv-c10));
            float i11=1.-smoothstep(0.,r,length(uv-c11));
            float i12=1.-smoothstep(0.,r,length(uv-c12));

            vec3 col=vec3(0.);
            col+=uColor1*i1*(.55+.45*sin(t*uSpeed))*uColor1Weight;
            col+=uColor2*i2*(.55+.45*cos(t*uSpeed*1.2))*uColor2Weight;
            col+=uColor3*i3*(.55+.45*sin(t*uSpeed*.8))*uColor1Weight;
            col+=uColor4*i4*(.55+.45*cos(t*uSpeed*1.3))*uColor2Weight;
            col+=uColor5*i5*(.55+.45*sin(t*uSpeed*1.1))*uColor1Weight;
            col+=uColor6*i6*(.55+.45*cos(t*uSpeed*.9))*uColor2Weight;

            if(uGradientCount>6.0){
              col+=uColor1*i7*(.55+.45*sin(t*uSpeed*1.4))*uColor1Weight;
              col+=uColor2*i8*(.55+.45*cos(t*uSpeed*1.5))*uColor2Weight;
              col+=uColor3*i9*(.55+.45*sin(t*uSpeed*1.6))*uColor1Weight;
              col+=uColor4*i10*(.55+.45*cos(t*uSpeed*1.7))*uColor2Weight;
            }
            if(uGradientCount>10.0){
              col+=uColor5*i11*(.55+.45*sin(t*uSpeed*1.8))*uColor1Weight;
              col+=uColor6*i12*(.55+.45*cos(t*uSpeed*1.9))*uColor2Weight;
            }

            col=clamp(col,vec3(0.),vec3(1.))*uIntensity;
            float lum=dot(col,vec3(.299,.587,.114));
            col=mix(vec3(lum),col,1.35);
            col=pow(col,vec3(.92));
            float b=length(col);
            col=mix(uDarkNavy,col,max(b*1.2,.15));
            return clamp(col,vec3(0.),vec3(1.));
          }

          void main(){
            vec2 uv=vUv;
            vec4 tt=texture2D(uTouchTexture,uv);
            float vx=-(tt.r*2.-1.), vy=-(tt.g*2.-1.), inten=tt.b;

            uv.x+=vx*.8*inten; uv.y+=vy*.8*inten;
            float dist=length(uv-vec2(.5));
            uv+=vec2(sin(dist*20.-uTime*3.)*.04*inten + sin(dist*15.-uTime*2.)*.03*inten);

            vec3 col=grad(uv,uTime);
            col+=grain(uv,uTime)*uGrainIntensity;

            float ts=uTime*.5;
            col.r+=sin(ts)*.02; col.g+=cos(ts*1.4)*.02; col.b+=sin(ts*1.2)*.02;

            gl_FragColor=vec4(clamp(col,vec3(0.),vec3(1.)),1.);
          }
        `
      });

      this.mesh = new THREE.Mesh(geo, mat);
      this.manager.scene.add(this.mesh);
    }

    update(dt) { this.uniforms.uTime.value += dt; }
    onResize(w, h) {
      const v = this.manager.getViewSize();
      this.mesh.geometry.dispose();
      this.mesh.geometry = new THREE.PlaneGeometry(v.width, v.height, 1, 1);
      this.uniforms.uResolution.value.set(w, h);
    }
  }

  class App {
    constructor() {
      this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      document.body.appendChild(this.renderer.domElement);
      this.renderer.domElement.id = "webGLApp";

      this.camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 10000);
      this.camera.position.z = 50;

      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x0a0e27);

      this.clock = new THREE.Clock();

      this.touchTexture = new TouchTexture();
      this.gradientBackground = new GradientBackground(this);
      this.gradientBackground.uniforms.uTouchTexture.value = this.touchTexture.texture;

      this._init();
    }

    getUniforms() { return this.gradientBackground.uniforms; }

    setColorScheme(scheme) {
      const u = this.gradientBackground.uniforms;

      const schemes = {
        1: {
          c1: [0.945, 0.353, 0.133], c2: [0.039, 0.055, 0.153],
          size: 0.45, count: 12.0, speed: 1.5, w1: 0.5, w2: 1.8
        },
        2: {
          c1: [1.0, 0.424, 0.314], c2: [0.251, 0.878, 0.816],
          size: 1.0, count: 6.0, speed: 1.2, w1: 1.0, w2: 1.0
        },
        3: {
          c1: [0.945, 0.353, 0.133], c2: [0.039, 0.055, 0.153], c3: [0.251, 0.878, 0.816],
          size: 0.45, count: 12.0, speed: 1.5, w1: 0.5, w2: 1.8
        },
        4: {
          c1: [0.949, 0.4, 0.2], c2: [0.176, 0.42, 0.427], c3: [0.82, 0.686, 0.612],
          size: 1.0, count: 6.0, speed: 1.2, w1: 1.0, w2: 1.0
        },
        5: {
          c1: [0.945, 0.353, 0.133], c2: [0.0, 0.259, 0.22], c3: [0.945, 0.353, 0.133],
          c4: [0.0, 0.0, 0.0], c5: [0.945, 0.353, 0.133], c6: [0.0, 0.0, 0.0],
          size: 0.45, count: 12.0, speed: 1.5, w1: 0.5, w2: 1.8
        }
      };

      const s = schemes[scheme] || schemes[1];

      const setV = (uni, arr) => uni.value.set(arr[0], arr[1], arr[2]);
      setV(u.uColor1, s.c1);
      setV(u.uColor2, s.c2);
      setV(u.uColor3, s.c3 || s.c1);
      setV(u.uColor4, s.c4 || s.c2);
      setV(u.uColor5, s.c5 || s.c1);
      setV(u.uColor6, s.c6 || s.c2);

      u.uGradientSize.value = s.size;
      u.uGradientCount.value = s.count;
      u.uSpeed.value = s.speed;
      u.uColor1Weight.value = s.w1;
      u.uColor2Weight.value = s.w2;

      this.scene.background = new THREE.Color(0x0a0e27);
      u.uDarkNavy.value.set(0.039, 0.055, 0.153);
    }

    getViewSize() {
      const fov = (this.camera.fov * Math.PI) / 180;
      const height = Math.abs(this.camera.position.z * Math.tan(fov / 2) * 2);
      return { width: height * this.camera.aspect, height };
    }

    _init() {
      this.gradientBackground.init();
      this.setColorScheme(1);

      window.addEventListener("resize", () => this._onResize(), { passive: true });
      window.addEventListener("mousemove", (e) => this._onMouseMove(e), { passive: true });
      window.addEventListener("touchmove", (e) => this._onTouchMove(e), { passive: true });

      // force visible first frame
      this._render();
      this._tick();
    }

    _onMouseMove(e) {
      this.touchTexture.addTouch({ x: e.clientX / window.innerWidth, y: 1 - e.clientY / window.innerHeight });
    }
    _onTouchMove(e) {
      if (!e.touches || !e.touches[0]) return;
      const t = e.touches[0];
      this._onMouseMove({ clientX: t.clientX, clientY: t.clientY });
    }

    _update(dt) {
      this.touchTexture.update();
      this.gradientBackground.update(dt);
    }

    _render() {
      const dt = Math.min(this.clock.getDelta(), 0.1);
      this.renderer.render(this.scene, this.camera);
      this._update(dt);
    }

    _tick() {
      this._render();
      requestAnimationFrame(() => this._tick());
    }

    _onResize() {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.gradientBackground.onResize(window.innerWidth, window.innerHeight);
    }
  }

  window.ALAApp = new App();
})();
