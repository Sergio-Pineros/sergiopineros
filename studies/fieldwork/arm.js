import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
export function arm(canvas) {
  const scene = new T.Scene(),
    V = T.Vector3,
    pi = Math.PI,
    cam = new T.OrthographicCamera(-4, 4, 3, -3, 0.01, 60);
  let web, draw;
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true });
  if (gl) {
    web = new T.WebGLRenderer({
      canvas,
      context: gl,
      alpha: true,
      antialias: true,
    });
    web.setPixelRatio(Math.min(devicePixelRatio, 1.7));
    web.shadowMap.enabled = true;
    web.shadowMap.type = T.PCFSoftShadowMap;
    const pm = new T.PMREMGenerator(web),
      room = new RoomEnvironment();
    scene.environment = pm.fromScene(room, 0.04, 0.1, 100, {
      size: 64,
    }).texture;
    scene.environmentIntensity = 0.64;
    room.dispose();
    pm.dispose();
    draw = () => web.render(scene, cam);
  } else draw = software(scene, cam, canvas);
  const key = new T.DirectionalLight("#fffbf5", 2.05);
  key.position.set(-3, 9, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(768, 768);
  Object.assign(key.shadow.camera, {
    left: -5,
    right: 5,
    bottom: -5,
    top: 5,
    near: 0.3,
    far: 25,
  });
  key.shadow.normalBias = 0.014;
  scene.add(key, new T.HemisphereLight(0xf5faff, 0xaaa79e, 0.71));
  const mat = (color, metalness = 0.1, roughness = 0.33) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const porcelain = mat(0xe9e8e1, 0.22),
    black = mat(0x202329, 0.6),
    silver = mat(0x9ea5ac, 0.82),
    orange = mat(0xff5508, 0.13),
    dark = mat(0x090b0e, 0.18),
    pale = mat(0xd0d2cd, 0.44),
    paint = mat(0xf57734, 0.26);
  function attach(p, o, x = 0, y = 0, z = 0) {
    p.add(o);
    o.position.set(x, y, z);
    return o;
  }
  function mesh(p, g, m, ...xyz) {
    const o = attach(p, new T.Mesh(g, m), ...xyz);
    o.castShadow = o.receiveShadow = true;
    return o;
  }
  const group = (p, ...xyz) => attach(p, new T.Group(), ...xyz);
  function box(p, m, x, y, z, w, h, d, r = 0.03) {
    return mesh(
      p,
      r
        ? new RoundedBoxGeometry(w, h, d, web ? 3 : 1, r)
        : new T.BoxGeometry(w, h, d),
      m,
      x,
      y,
      z,
    );
  }
  function cyl(p, m, x, y, z, r, h, r2 = r) {
    return mesh(p, new T.CylinderGeometry(r, r2, h, web ? 48 : 18), m, x, y, z);
  }
  const plate = box(scene, pale, 0, -0.17, 0, 6.06, 0.34, 4.35, 0.095);
  box(scene, black, 0, -0.305, 0, 5.99, 0.105, 4.26, 0.045);
  for (let x = -2.75; x < 2.8; x += 0.5)
    for (let z = -1.75; z < 1.8; z += 0.5) {
      let b = cyl(scene, black, x, 0.001, z, 0.029, 0.005);
      b.castShadow = false;
    }
  for (let x of [-2.79, 2.79])
    for (let z of [-1.93, 1.93]) {
      cyl(scene, black, x, 0, z, 0.085, 0.01);
      cyl(scene, silver, x, 0.01, z, 0.066, 0.018);
      cyl(scene, black, x, 0.02, z, 0.029, 0.002);
    }
  if (web) {
    const ground = mesh(
      scene,
      new T.PlaneGeometry(40, 40),
      new T.ShadowMaterial({ opacity: 0.14 }),
      0,
      -0.36,
      0,
    );
    ground.rotation.x = -pi / 2;
    ground.castShadow = false;
  }
  const socket = group(scene, 0.85, 0, 1.15);
  box(socket, black, 0, 0.012, 0, 0.91, 0.04, 0.91);
  for (let s of [-1, 1]) {
    box(socket, orange, s * 0.37, 0.042, 0, 0.035, 0.012, 0.756);
    box(socket, orange, 0, 0.042, s * 0.37, 0.756, 0.012, 0.035);
  }
  const part = group(scene);
  box(part, orange, 0, 0.29, 0, 0.57, 0.57, 0.57, 0.047);
  cyl(part, paint, 0, 0.575, 0, 0.135, 0.007);
  cyl(part, black, 0, 0.58, 0, 0.096, 0.006);
  for (let x of [-0.19, 0.19])
    for (let z of [-0.19, 0.19]) cyl(part, dark, x, 0.576, z, 0.023, 0.006);
  const base = group(scene, 1.68, 0, -1.06);
  for (let [y, r, h, m] of [
    [0.066, 0.69, 0.13, black],
    [0.16, 0.52, 0.1, silver],
    [0.245, 0.49, 0.07, dark],
    [0.46, 0.475, 0.37, porcelain],
    [0.625, 0.48, 0.066, black],
    [0.665, 0.48, 0.022, orange],
    [0.76, 0.46, 0.15, porcelain],
  ])
    cyl(base, m, 0, y, 0, r, h);
  for (let i = 0; i < 10; i++)
    cyl(
      base,
      silver,
      0.59 * Math.cos((i * pi) / 5),
      0.145,
      0.59 * Math.sin((i * pi) / 5),
      0.042,
      0.048,
    );
  const boom = group(base, 0, 1.07, 0);
  function joint(p, r, h) {
    const disk = (m, rad, thick, z) => {
      const c = cyl(p, m, 0, 0, z, rad, thick);
      c.rotation.x = pi / 2;
    };
    disk(porcelain, r, h, 0);
    for (let k of [-1, 1]) {
      disk(dark, r * 0.87, 0.06, k * (h / 2 + 0.015));
      disk(silver, r * 0.79, 0.04, k * (h / 2 + 0.06));
      disk(black, r * 0.72, 0.05, k * (h / 2 + 0.095));
      disk(dark, r * 0.5, 0.014, k * (h / 2 + 0.126));
      disk(silver, r * 0.31, 0.02, k * (h / 2 + 0.14));
      disk(black, r * 0.23, 0.024, k * (h / 2 + 0.154));
      for (let i = 0; i < 6; i++) {
        let a = (i * pi) / 3,
          b = cyl(
            p,
            silver,
            Math.cos(a) * r * 0.605,
            Math.sin(a) * r * 0.605,
            k * (h / 2 + 0.128),
            0.021,
            0.02,
          );
        b.rotation.x = pi / 2;
      }
    }
  }
  function link(length, r) {
    const g = group(boom);
    box(g, porcelain, 0, length / 2, 0, r * 2, length, r * 1.88, 0.17);
    for (let s of [-1, 1]) {
      box(
        g,
        black,
        0,
        length * 0.5,
        r * 0.94 * s,
        r * 0.89,
        length * 0.56,
        0.034,
        0.016,
      );
      box(
        g,
        silver,
        0,
        length * 0.49,
        r * 1.016 * s,
        r * 0.5,
        length * 0.42,
        0.013,
        0.006,
      );
    }
    for (let [f, m, h] of [
      [0.71, black, 0.073],
      [0.68, orange, 0.039],
    ])
      box(g, m, 0, length * f, 0, 2 * r + 0.015, h, r * 1.88 + 0.01, 0.017);
    return g;
  }
  const l1 = 2.33,
    l2 = 2.21,
    upper = link(l1, 0.317),
    fore = link(l2, 0.252),
    elbow = group(boom),
    wrist = group(boom);
  joint(boom, 0.49, 0.71);
  joint(elbow, 0.426, 0.68);
  joint(wrist, 0.327, 0.51);
  const tool = group(scene);
  for (let [y, r, h, m] of [
    [0.89, 0.243, 0.25, porcelain],
    [0.73, 0.234, 0.095, black],
    [0.654, 0.22, 0.06, silver],
    [0.59, 0.215, 0.068, orange],
  ])
    cyl(tool, m, 0, y, 0, r, h);
  box(tool, black, 0, 0.424, 0, 1.03, 0.29, 0.39, 0.046);
  box(tool, silver, 0, 0.289, 0, 0.98, 0.063, 0.35, 0.018);
  for (let x of [-0.408, 0.408]) {
    cyl(tool, silver, x, 0.44, 0.199, 0.047, 0.015).rotation.x = pi / 2;
  }
  const fingers = [-1, 1].map((s) => {
    let g = group(tool);
    box(g, black, 0, 0, 0, 0.105, 0.53, 0.23, 0.016);
    box(g, silver, 0, 0.225, 0, 0.175, 0.11, 0.3, 0.015);
    box(g, dark, -s * 0.063, -0.12, 0, 0.04, 0.27, 0.22, 0.01);
    return g;
  });
  const target = group(scene);
  for (let k = 0; k < 4; k++) {
    const corn = group(target);
    corn.rotation.y = (k * pi) / 2;
    box(corn, orange, 0.47, 0.011, 0.38, 0.04, 0.021, 0.21, 0);
    box(corn, orange, 0.38, 0.011, 0.47, 0.21, 0.021, 0.04, 0);
  }
  let top = false,
    aspect = 1,
    pose;
  function position() {
    let h = Math.max(top ? 6.3 : 6.15, (top ? 6.8 : 7.48) / aspect);
    cam.top = h / 2;
    cam.bottom = -h / 2;
    cam.left = (-h * aspect) / 2;
    cam.right = -cam.left;
    cam.position.set(...(top ? [0, 14, 0.001] : [4, 7.8, 15]));
    cam.lookAt(0, top ? 0 : 1.49, 0);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
  }
  function render(s) {
    pose = s;
    let x = s.x - 1.68,
      z = s.z + 1.06,
      d = Math.hypot(x, z),
      y = s.h + 1.12 - 1.07,
      D = Math.hypot(d, y);
    let a =
      Math.atan2(y, d) +
      Math.acos(
        T.MathUtils.clamp((D * D + l1 * l1 - l2 * l2) / (2 * D * l1), -1, 1),
      );
    let X = l1 * Math.cos(a),
      Y = l1 * Math.sin(a),
      b = Math.atan2(y - Y, d - X);
    boom.rotation.y = -Math.atan2(z, x);
    upper.rotation.z = a - pi / 2;
    fore.rotation.z = b - pi / 2;
    fore.position.set(X, Y, 0);
    elbow.position.copy(fore.position);
    wrist.position.set(d, y, 0);
    tool.position.set(s.x, s.h, s.z);
    fingers.forEach(
      (g, i) => (g.position.x = (i ? 1 : -1) * (0.477 - s.grip * 0.109)),
    );
    part.position.set(s.px, s.py, s.pz);
    target.position.set(s.x, 0.006, s.z);
    target.visible = s.h > 0.56;
    draw();
  }
  new ResizeObserver(() => {
    let w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    aspect = w / h;
    if (web) web.setSize(w, h, false);
    else {
      canvas.width = Math.round(w * 1.3);
      canvas.height = Math.round(h * 1.3);
    }
    position();
    if (pose) render(pose);
  }).observe(canvas);
  position();
  return {
    render,
    switchView() {
      top = !top;
      position();
      render(pose);
      return top;
    },
    point(e) {
      let r = canvas.getBoundingClientRect(),
        ray = new T.Raycaster();
      ray.setFromCamera(
        {
          x: ((e.clientX - r.left) * 2) / r.width - 1,
          y: 1 - (2 * (e.clientY - r.top)) / r.height,
        },
        cam,
      );
      return ray.ray.intersectPlane(new T.Plane(new V(0, 1, 0), 0), new V());
    },
  };
}
// Triangle rasterization for browsers with GPU acceleration unavailable.
function software(scene, cam, canvas) {
  const c = canvas.getContext("2d"),
    view = new T.Matrix4(),
    M = new T.Matrix4(),
    N = new T.Matrix3(),
    sun = new T.Vector3(-0.4, 0.85, 0.55).normalize(),
    normal = new T.Vector3(),
    col = new T.Color();
  return () => {
    const w = canvas.width,
      h = canvas.height,
      im = c.createImageData(w, h),
      out = new Uint32Array(im.data.buffer),
      depth = new Float32Array(w * h).fill(10);
    scene.updateMatrixWorld();
    view.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    scene.traverseVisible((o) => {
      if (!o.isMesh) return;
      const g = o.geometry,
        P = g.attributes.position,
        A = g.attributes.normal,
        ind = g.index?.array;
      M.multiplyMatrices(view, o.matrixWorld);
      N.getNormalMatrix(o.matrixWorld);
      let xyz = new Float32Array(P.count * 3),
        p = new T.Vector3();
      for (let i = 0; i < P.count; i++) {
        p.fromBufferAttribute(P, i).applyMatrix4(M);
        xyz[3 * i] = ((p.x + 1) * w) / 2;
        xyz[3 * i + 1] = ((1 - p.y) * h) / 2;
        xyz[3 * i + 2] = p.z;
      }
      for (let i = 0; i < (ind ? ind.length : P.count); i += 3) {
        const a = 3 * (ind ? ind[i] : i),
          b = 3 * (ind ? ind[i + 1] : i + 1),
          f = 3 * (ind ? ind[i + 2] : i + 2);
        let x = xyz[a],
          y = xyz[a + 1],
          u = xyz[b] - x,
          v = xyz[b + 1] - y,
          j = xyz[f] - x,
          k = xyz[f + 1] - y,
          det = u * k - v * j;
        if (det >= -0.0001) continue;
        normal.fromBufferAttribute(A, a / 3).applyNormalMatrix(N);
        let light = 0.38 + 0.68 * Math.max(0, normal.dot(sun));
        col.copy(o.material.color).multiplyScalar(light).convertLinearToSRGB();
        let rgb =
          0xff000000 |
          Math.min(255, col.r * 255) |
          (Math.min(255, col.g * 255) << 8) |
          (Math.min(255, col.b * 255) << 16);
        let x0 = Math.max(0, Math.floor(x + Math.min(0, u, j))),
          x1 = Math.min(w - 1, x + Math.max(0, u, j)),
          y1 = Math.min(h - 1, y + Math.max(0, v, k));
        for (
          let Y = Math.max(0, Math.floor(y + Math.min(0, v, k)));
          Y <= y1;
          Y++
        )
          for (let X = x0; X <= x1; X++) {
            let l = ((X - x) * k - (Y - y) * j) / det,
              m = ((Y - y) * u - (X - x) * v) / det;
            if (l < 0 || m < 0 || l + m > 1) continue;
            let z = xyz[a] + (xyz[b] - xyz[a]) * l + (xyz[f] - xyz[a]) * m,
              n = Y * w + X;
            if (z < depth[n]) {
              out[n] = rgb;
              depth[n] = z;
            }
          }
      }
    });
    c.putImageData(im, 0, 0);
  };
}
