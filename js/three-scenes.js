/**
 * PageRent 3D Experience — Three.js WebGL Scenes with CSS 3D Fallback
 * - Hero: Floating hardcover book that rotates, opens pages on scroll, reacts to mouse parallax
 * - Floating Bookshelf: Scroll-driven camera glide through 3D book editions
 * - Detail Viewer: Drag-to-orbit interactive hardcover edition
 */
window.PageRent3D = (() => {
  let THREE_Promise = null;

  function canRunWebGL() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    if (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 2) return false;
    try {
      const c = document.createElement("canvas");
      return !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
      return false;
    }
  }

  function loadThree() {
    if (!THREE_Promise) {
      THREE_Promise = import("https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js");
    }
    return THREE_Promise;
  }

  function createCoverTexture(THREE, { title, author, bg = "#162621", accent = "#C9A227" }) {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 730;
    const ctx = canvas.getContext("2d");

    const grad = ctx.createLinearGradient(0, 0, 512, 730);
    grad.addColorStop(0, bg);
    grad.addColorStop(1, "#0d0d0c");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 730);

    // Subtle linen weave lines
    ctx.strokeStyle = "rgba(255,255,255,0.03)";
    ctx.lineWidth = 1;
    for (let y = 0; y < 730; y += 6) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }

    // Gold foil frame
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(32, 32, 448, 666);
    ctx.globalAlpha = 0.45;
    ctx.strokeRect(42, 42, 428, 646);
    ctx.globalAlpha = 1;

    // Eyebrow
    ctx.fillStyle = accent;
    ctx.font = "600 13px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("PAGERENT ARCHIVAL EDITION", 256, 86);

    // Title
    ctx.fillStyle = "#F7F4EC";
    ctx.font = "600 34px Georgia, serif";
    const words = String(title || "The Silent Librarian").split(" ");
    if (words.length > 2) {
      const mid = Math.ceil(words.length / 2);
      ctx.fillText(words.slice(0, mid).join(" "), 256, 165);
      ctx.fillText(words.slice(mid).join(" "), 256, 208);
    } else {
      ctx.fillText(title, 256, 185);
    }

    // Minimalist emblem
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(256, 365, 86, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "rgba(201,162,39,0.16)";
    ctx.beginPath();
    ctx.arc(256, 365, 54, 0, Math.PI * 2);
    ctx.fill();

    // Author
    ctx.fillStyle = "#E7E2D5";
    ctx.font = "500 18px Inter, sans-serif";
    ctx.fillText(String(author || "Clara Vance").toUpperCase(), 256, 610);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createPaperTexture(THREE) {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#F8F4EA";
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = "#E6DFCF";
    for (let x = 0; x < 256; x += 4) {
      ctx.fillRect(x, 0, 1, 256);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  async function initHeroBook(stageEl) {
    if (!stageEl || !canRunWebGL()) return;
    try {
      const THREE = await loadThree();
      const width = stageEl.clientWidth || 520;
      const height = stageEl.clientHeight || 460;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
      camera.position.set(0, 0.35, 6.2);

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      stageEl.appendChild(renderer.domElement);
      stageEl.classList.add("has-webgl");

      // Studio lighting
      const ambient = new THREE.AmbientLight(0xffffff, 1.35);
      scene.add(ambient);

      const keyLight = new THREE.DirectionalLight(0xfff9ef, 1.9);
      keyLight.position.set(4, 6, 5);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0xc9a227, 0.75);
      rimLight.position.set(-4, 2, -3);
      scene.add(rimLight);

      // Soft shadow floor
      const shadowGeo = new THREE.PlaneGeometry(10, 10);
      const shadowMat = new THREE.ShadowMaterial({ opacity: 0.12 });
      const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
      shadowPlane.rotation.x = -Math.PI / 2;
      shadowPlane.position.y = -1.95;
      shadowPlane.receiveShadow = true;
      scene.add(shadowPlane);

      // Articulated Hardcover Book Assembly
      const bookRoot = new THREE.Group();
      scene.add(bookRoot);

      const heroBookData = (window.CATALOG_DATA && window.CATALOG_DATA.books && window.CATALOG_DATA.books[0]) || {
        title: "Randamoozham",
        author: "M. T. Vasudevan Nair",
        spineColor: "#2C1814",
        accentColor: "#C9A227"
      };
      const coverTex = createCoverTexture(THREE, {
        title: heroBookData.title,
        author: heroBookData.author,
        bg: heroBookData.spineColor,
        accent: heroBookData.accentColor
      });
      const paperTex = createPaperTexture(THREE);

      const spineMat = new THREE.MeshStandardMaterial({ color: 0x162621, roughness: 0.65, metalness: 0.1 });
      const coverMat = new THREE.MeshStandardMaterial({ map: coverTex, roughness: 0.55, metalness: 0.15 });
      const paperMat = new THREE.MeshStandardMaterial({ map: paperTex, roughness: 0.85 });

      // Back cover
      const backCover = new THREE.Mesh(new THREE.BoxGeometry(2.15, 3.05, 0.06), spineMat);
      backCover.position.set(0, 0, -0.18);
      backCover.castShadow = true;
      bookRoot.add(backCover);

      // Page stack
      const pageBlock = new THREE.Mesh(new THREE.BoxGeometry(2.04, 2.94, 0.3), paperMat);
      pageBlock.position.set(0.03, 0, 0);
      pageBlock.castShadow = true;
      bookRoot.add(pageBlock);

      // Spine
      const spine = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.05, 0.42), spineMat);
      spine.position.set(-1.05, 0, 0);
      spine.castShadow = true;
      bookRoot.add(spine);

      // Hinged Front Cover Pivot
      const frontPivot = new THREE.Group();
      frontPivot.position.set(-1.05, 0, 0.18);
      bookRoot.add(frontPivot);

      const frontCover = new THREE.Mesh(new THREE.BoxGeometry(2.15, 3.05, 0.06), [
        spineMat,
        spineMat,
        spineMat,
        spineMat,
        coverMat,
        paperMat
      ]);
      frontCover.position.set(1.075, 0, 0);
      frontCover.castShadow = true;
      frontPivot.add(frontCover);

      // Interactive Turning Pages inside the book
      const innerPages = [];
      for (let i = 0; i < 3; i++) {
        const pPivot = new THREE.Group();
        pPivot.position.set(-1.0, 0, 0.14 - i * 0.03);
        const pageMesh = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.9, 0.012), paperMat);
        pageMesh.position.set(1.0, 0, 0);
        pPivot.add(pageMesh);
        bookRoot.add(pPivot);
        innerPages.push(pPivot);
      }

      // Subtle studio breathing & scroll-linked opening (no pointer hijacking)
      const clock = new THREE.Clock();
      let rafId = 0;

      function animate() {
        rafId = requestAnimationFrame(animate);
        const t = clock.getElapsedTime();
        const scrollFactor = Math.min(1, Math.max(0, window.scrollY / 420));

        // Gentle float + slow rotation + opens pages smoothly as user scrolls naturally
        bookRoot.position.y = Math.sin(t * 1.1) * 0.08;
        const targetRotY = -0.36 + Math.sin(t * 0.45) * 0.14 + scrollFactor * 0.28;
        const targetRotX = 0.08 + Math.cos(t * 0.35) * 0.04;
        bookRoot.rotation.y += (targetRotY - bookRoot.rotation.y) * 0.06;
        bookRoot.rotation.x += (targetRotX - bookRoot.rotation.x) * 0.06;

        const openAngle = -scrollFactor * 2.15;
        frontPivot.rotation.y += (openAngle - frontPivot.rotation.y) * 0.08;
        innerPages.forEach((p, idx) => {
          const targetP = -Math.max(0, scrollFactor - idx * 0.15) * 1.7;
          p.rotation.y += (targetP - p.rotation.y) * 0.08;
        });

        renderer.render(scene, camera);
      }
      animate();

      const onResize = () => {
        const w = stageEl.clientWidth;
        const h = stageEl.clientHeight;
        if (!w || !h) return;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener("resize", onResize);
      return () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener("resize", onResize);
        renderer.dispose();
      };
    } catch {
      /* Fallback CSS 3D remains visible */
    }
  }

  async function initBookshelfScene(stageEl, books) {
    if (!stageEl || !canRunWebGL() || !books?.length) return;
    try {
      const THREE = await loadThree();
      const width = stageEl.clientWidth || 560;
      const height = stageEl.clientHeight || 420;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
      camera.position.set(-4.5, 0.6, 5.4);

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height);

      stageEl.appendChild(renderer.domElement);
      stageEl.classList.add("has-webgl");

      scene.add(new THREE.AmbientLight(0xffffff, 1.3));
      const dir = new THREE.DirectionalLight(0xfff6e5, 1.6);
      dir.position.set(5, 8, 6);
      scene.add(dir);

      const shelfGroup = new THREE.Group();
      scene.add(shelfGroup);
      const paperMat = new THREE.MeshStandardMaterial({ color: 0xf4efe4, roughness: 0.9 });

      const sampleBooks = books.slice(0, 9);
      const meshes = sampleBooks.map((b, i) => {
        const tex = createCoverTexture(THREE, {
          title: b.title,
          author: b.author,
          bg: b.spineColor,
          accent: b.accentColor
        });
        const spineMat = new THREE.MeshStandardMaterial({ color: b.spineColor, roughness: 0.6 });
        const coverMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 });

        const mesh = new THREE.Mesh(
          new THREE.BoxGeometry(1.35, 1.95, 0.28),
          [paperMat, spineMat, paperMat, paperMat, coverMat, spineMat]
        );
        mesh.position.set((i - 4) * 1.45, (i % 2 === 0 ? 0.15 : -0.18), Math.sin(i * 0.7) * 0.55);
        mesh.rotation.y = -0.35 + (i % 3) * 0.12;
        shelfGroup.add(mesh);
        return mesh;
      });

      const clock = new THREE.Clock();
      function animate() {
        requestAnimationFrame(animate);
        const t = clock.getElapsedTime();
        const rect = stageEl.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        const progress = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height)));

        // Smooth camera glide along the floating bookshelf as user scrolls
        const targetX = -4.2 + progress * 8.4;
        const targetZ = 5.6 - Math.sin(progress * Math.PI) * 1.2;
        camera.position.x += (targetX - camera.position.x) * 0.06;
        camera.position.z += (targetZ - camera.position.z) * 0.06;
        camera.lookAt(camera.position.x * 0.55, 0, 0);

        meshes.forEach((m, idx) => {
          m.position.y += Math.sin(t * 1.1 + idx) * 0.0016;
        });

        renderer.render(scene, camera);
      }
      animate();

      window.addEventListener("resize", () => {
        const w = stageEl.clientWidth;
        const h = stageEl.clientHeight;
        if (!w || !h) return;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      });
    } catch {
      /* CSS fallback remains active */
    }
  }

  return { initHeroBook, initBookshelfScene };
})();
