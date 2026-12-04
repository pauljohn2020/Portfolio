
/* =========================================
   PARZIVAL — THE UNKNOWN
   Main JavaScript
   Central Hub + Portal Interaction
========================================= */

"use strict";

/* =========================================
   1. BASIC WEBSITE INTERACTIONS
========================================= */

const $ = (selector) => document.querySelector(selector);

const menuToggle = $("#menuToggle");
const navigation = $("#navigation");

menuToggle?.addEventListener("click", () => {
  navigation?.classList.toggle("open");
});

navigation?.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    navigation.classList.remove("open");
  });
});


/* =========================================
   2. REDUCE MOTION
========================================= */

const motionToggle = $("#motionToggle");

motionToggle?.addEventListener("click", () => {

  document.body.classList.toggle("reduce-motion");

  const enabled = document.body.classList.contains(
    "reduce-motion"
  );

  motionToggle.textContent = enabled
    ? "Enable Motion"
    : "Reduce Motion";

});


/* =========================================
   3. VAULT INTERACTION
========================================= */

const vaultLock = $("#vaultLock");
const vaultContent = $("#vaultContent");

$("#unlockVault")?.addEventListener("click", () => {

  if (!vaultLock || !vaultContent) return;

  vaultLock.style.display = "none";
  vaultContent.classList.add("open");

});

$("#lockVault")?.addEventListener("click", () => {

  if (!vaultLock || !vaultContent) return;

  vaultContent.classList.remove("open");
  vaultLock.style.display = "block";

});


/* =========================================
   4. SCROLL REVEAL
========================================= */

const sections = document.querySelectorAll(
  ".section-heading, .project-card, .vault-container, .about-content"
);

sections.forEach(element => {
  element.classList.add("reveal");
});

if ("IntersectionObserver" in window) {

  const observer = new IntersectionObserver(entries => {

    entries.forEach(entry => {

      if (entry.isIntersecting) {

        entry.target.classList.add("visible");
        observer.unobserve(entry.target);

      }

    });

  }, {
    threshold: 0.12
  });

  sections.forEach(element => observer.observe(element));

} else {

  sections.forEach(element => {
    element.classList.add("visible");
  });

}


/* =========================================
   5. THREE.JS WORLD VARIABLES
========================================= */

const canvas = $("#world");

let scene;
let camera;
let renderer;
let clock;

let particles;
let floatingObjects = [];

let worldReady = false;

let exploring = false;
let paused = false;

const keys = {};

let yaw = 0;
let pitch = 0;

const playerSpeed = 7;

const forward = new THREE.Vector3();
const right = new THREE.Vector3();
const movement = new THREE.Vector3();

const exploreHud = $("#exploreHud");


/* =========================================
   6. PORTAL SYSTEM VARIABLES
========================================= */

let portals = [];

let activePortal = null;

const interactionDistance = 4.5;

let interactionPrompt;


/* =========================================
   7. INITIALIZE THE WORLD
========================================= */

try {

  if (!window.THREE) {
    throw new Error("Three.js could not load.");
  }

  if (!canvas) {
    throw new Error("World canvas not found.");
  }

  initializeWorld();

  worldReady = true;

} catch (error) {

  console.warn("3D world unavailable:", error);

  if (canvas) {
    canvas.style.display = "none";
  }

}


/* =========================================
   8. CREATE THE SCENE
========================================= */

function initializeWorld() {

  scene = new THREE.Scene();

  scene.background = new THREE.Color(0x08060e);

  scene.fog = new THREE.FogExp2(
    0x08060e,
    0.018
  );


  // CAMERA

  camera = new THREE.PerspectiveCamera(
    65,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );

  camera.position.set(0, 2, 12);


  // RENDERER

  renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true,
    alpha: false
  });

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
  );

  renderer.outputEncoding = THREE.sRGBEncoding;


  clock = new THREE.Clock();


  // LIGHTING

  createLighting();


  // ENVIRONMENT

  createCentralIsland();

  createFloatingStructures();

  createEnvironmentPillars();

  createParticles();


  // PORTALS

  createPortals();


  // INTERACTION UI

  createInteractionPrompt();


  // START ANIMATION

  animateWorld();

}


/* =========================================
   9. LIGHTING
========================================= */

function createLighting() {

  const ambientLight = new THREE.AmbientLight(
    0x9b88bd,
    0.8
  );

  scene.add(ambientLight);

  // Main purple light
  const mainPurpleLight = new THREE.PointLight(
    0x8055c7,
    4,
    45
  );

  mainPurpleLight.position.set(0, 8, 2);
  scene.add(mainPurpleLight);

  // Secondary violet atmosphere
  const violetLight = new THREE.PointLight(
    0xb99aef,
    3,
    50
  );

  violetLight.position.set(-10, 3, -10);
  scene.add(violetLight);

  // Cool white light
  const whiteLight = new THREE.PointLight(
    0xe4d8fa,
    2,
    35
  );

  whiteLight.position.set(10, 4, -12);
  scene.add(whiteLight);

}


/* =========================================
   10. CENTRAL FLOATING ISLAND
========================================= */

function createCentralIsland() {

  // Main platform

  const platformGeometry = new THREE.CylinderGeometry(
    15,
    13,
    2,
    12
  );

  const platformMaterial = new THREE.MeshStandardMaterial({
    color: 0x17121f,
    roughness: 0.9,
    metalness: 0.25
  });

  const platform = new THREE.Mesh(
    platformGeometry,
    platformMaterial
  );

  platform.position.set(0, -2.3, -3);

  scene.add(platform);


  // Top surface

  const floorGeometry = new THREE.CylinderGeometry(
    14.9,
    14.9,
    0.15,
    12
  );

  const floorMaterial = new THREE.MeshStandardMaterial({
    color: 0x292031,
    roughness: 0.85,
    metalness: 0.3
  });

  const floor = new THREE.Mesh(
    floorGeometry,
    floorMaterial
  );

  floor.position.set(0, -1.2, -3);

  scene.add(floor);


  // Golden platform rim

  const rimGeometry = new THREE.TorusGeometry(
    14.5,
    0.09,
    8,
    64
  );

  const rimMaterial = new THREE.MeshStandardMaterial({
    color: 0x8055c7,
    emissive: 0x6035a0,
    emissiveIntensity: 0.7,
    metalness: 0.8
  });

  const rim = new THREE.Mesh(
    rimGeometry,
    rimMaterial
  );

  rim.rotation.x = Math.PI / 2;

  rim.position.set(0, -1.15, -3);

  scene.add(rim);


  // Floating rocks underneath

  for (let i = 0; i < 16; i++) {

    const rockGeometry = new THREE.DodecahedronGeometry(
      Math.random() * 1.5 + 0.6
    );

    const rockMaterial = new THREE.MeshStandardMaterial({
      color: 0x241c30,
      roughness: 1
    });

    const rock = new THREE.Mesh(
      rockGeometry,
      rockMaterial
    );

    const angle = Math.random() * Math.PI * 2;

    const radius = Math.random() * 9 + 3;

    rock.position.set(
      Math.cos(angle) * radius,
      -3.5 - Math.random() * 5,
      Math.sin(angle) * radius - 3
    );

    rock.rotation.set(
      Math.random() * Math.PI,
      Math.random() * Math.PI,
      Math.random() * Math.PI
    );

    scene.add(rock);

    floatingObjects.push(rock);

  }


  // Central glowing marker

  const markerGeometry = new THREE.CylinderGeometry(
    0.12,
    0.12,
    3,
    8
  );

  const markerMaterial = new THREE.MeshStandardMaterial({
    color: 0xb99aef,
    emissive: 0x8055c7,
    emissiveIntensity: 2
  });

  const marker = new THREE.Mesh(
    markerGeometry,
    markerMaterial
  );

  marker.position.set(0, 0.3, -3);

  scene.add(marker);

}


/* =========================================
   11. FLOATING STRUCTURES
========================================= */

function createFloatingStructures() {

  const geometries = [

    new THREE.OctahedronGeometry(1.2),

    new THREE.IcosahedronGeometry(1.1),

    new THREE.TetrahedronGeometry(1.3),

    new THREE.TorusGeometry(1, 0.08, 12, 60)

  ];


  const materials = [

    new THREE.MeshStandardMaterial({
      color: 0x8055c7,
      roughness: 0.45,
      metalness: 0.6,
      wireframe: true
    }),

    new THREE.MeshStandardMaterial({
      color: 0xb99aef,
      roughness: 0.3,
      metalness: 0.8,
      wireframe: true
    })

  ];


  for (let i = 0; i < 30; i++) {

    const geometry = geometries[
      Math.floor(Math.random() * geometries.length)
    ];

    const material = materials[
      Math.floor(Math.random() * materials.length)
    ];

    const object = new THREE.Mesh(
      geometry,
      material
    );

    object.position.set(
      (Math.random() - 0.5) * 60,
      (Math.random() - 0.5) * 35,
      -Math.random() * 65
    );

    const scale = Math.random() * 1.5 + 0.4;

    object.scale.setScalar(scale);

    object.rotation.set(
      Math.random() * Math.PI,
      Math.random() * Math.PI,
      Math.random() * Math.PI
    );

    object.userData.rotationSpeed = {
      x: (Math.random() - 0.5) * 0.003,
      y: (Math.random() - 0.5) * 0.003
    };

    scene.add(object);

    floatingObjects.push(object);

  }

}


/* =========================================
   12. ENVIRONMENT PILLARS
========================================= */

function createEnvironmentPillars() {

  const positions = [

    [-11, -3, -12],
    [11, -3, -12],
    [-13, -3, -1],
    [13, -3, -1],
    [-9, -3, 7],
    [9, -3, 7]

  ];


  positions.forEach((position, index) => {

    const height = 4 + Math.random() * 3;

    const geometry = new THREE.CylinderGeometry(
      0.35,
      0.65,
      height,
      6
    );

    const material = new THREE.MeshStandardMaterial({
      color: 0x33283e,
      roughness: 0.9,
      metalness: 0.4
    });

    const pillar = new THREE.Mesh(
      geometry,
      material
    );

    pillar.position.set(
      position[0],
      position[1] + height / 2,
      position[2]
    );

    scene.add(pillar);


    // Glowing pillar top

    const light = new THREE.PointLight(
      index % 2 === 0 ? 0xb99aef : 0x8055c7,
      1.5,
      8
    );

    light.position.set(
      position[0],
      position[1] + height,
      position[2]
    );

    scene.add(light);

  });

}


/* =========================================
   13. GOLDEN PARTICLES
========================================= */

function createParticles() {

  const particleCount = 1500;

  const positions = new Float32Array(
    particleCount * 3
  );

  for (let i = 0; i < particleCount; i++) {

    positions[i * 3] =
      (Math.random() - 0.5) * 100;

    positions[i * 3 + 1] =
      (Math.random() - 0.5) * 60;

    positions[i * 3 + 2] =
      (Math.random() - 0.5) * 100;

  }


  const geometry = new THREE.BufferGeometry();

  geometry.setAttribute(
    "position",
    new THREE.BufferAttribute(positions, 3)
  );


  const material = new THREE.PointsMaterial({
    color: 0xcab5f5,
    size: 0.055,
    transparent: true,
    opacity: 0.8,
    sizeAttenuation: true
  });


  particles = new THREE.Points(
    geometry,
    material
  );

  scene.add(particles);

}


/* =========================================
   14. CREATE PORTALS
========================================= */

function createPortals() {

  const portalData = [
  {
    name: "WORLDS",
    description: "Explore the games I've created.",
    position: [-6, 1.3, -10],
    destination: "#worlds",
    color: 0x8055c7
  },
  {
    name: "THE VAULT",
    description: "Discover the archives.",
    position: [0, 1.3, -13],
    destination: "#vault",
    color: 0xb99aef
  },
  {
    name: "IDENTITY",
    description: "Meet the creator behind the worlds.",
    position: [6, 1.3, -10],
    destination: "#about",
    color: 0xe4d8fa
  }
];


  portalData.forEach(data => {

    const portal = new THREE.Group();

    portal.position.set(
      data.position[0],
      data.position[1],
      data.position[2]
    );


    // Outer ring

    const ringGeometry = new THREE.TorusGeometry(
      1.7,
      0.16,
      16,
      64
    );

    const ringMaterial = new THREE.MeshStandardMaterial({
      color: data.color,
      emissive: data.color,
      emissiveIntensity: 1.5,
      metalness: 0.7,
      roughness: 0.25
    });

    const ring = new THREE.Mesh(
      ringGeometry,
      ringMaterial
    );

    portal.add(ring);


    // Inner portal surface

    const innerGeometry = new THREE.CircleGeometry(
      1.55,
      48
    );

    const innerMaterial = new THREE.MeshBasicMaterial({
      color: data.color,
      transparent: true,
      opacity: 0.12,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    const inner = new THREE.Mesh(
      innerGeometry,
      innerMaterial
    );

    inner.position.z = -0.05;

    portal.add(inner);


    // Portal glow

    const glowGeometry = new THREE.TorusGeometry(
      1.9,
      0.045,
      8,
      64
    );

    const glowMaterial = new THREE.MeshBasicMaterial({
      color: data.color,
      transparent: true,
      opacity: 0.45
    });

    const glow = new THREE.Mesh(
      glowGeometry,
      glowMaterial
    );

    portal.add(glow);


    // Portal pillars

    const pillarGeometry = new THREE.CylinderGeometry(
      0.15,
      0.2,
      4,
      8
    );

    const pillarMaterial = new THREE.MeshStandardMaterial({
      color: 0x30263b,
      metalness: 0.6,
      roughness: 0.5
    });


    [-1.9, 1.9].forEach(x => {

      const pillar = new THREE.Mesh(
        pillarGeometry,
        pillarMaterial
      );

      pillar.position.set(x, -1, 0);

      portal.add(pillar);

    });


    // Light surrounding portal

    const portalLight = new THREE.PointLight(
      data.color,
      2.5,
      12
    );

    portalLight.position.set(0, 0, 1);

    portal.add(portalLight);


    // Store portal information

    portal.userData = {
      name: data.name,
      description: data.description,
      destination: data.destination,
      ring: ring,
      glow: glow,
      light: portalLight,
      baseIntensity: 1.5
    };


    scene.add(portal);

    portals.push(portal);

  });

}


/* =========================================
   15. INTERACTION PROMPT
========================================= */

function createInteractionPrompt() {

  interactionPrompt = document.createElement("div");

  interactionPrompt.id = "portalPrompt";

  interactionPrompt.innerHTML = `
    <div class="portal-prompt-content">
      <span class="portal-key">E</span>
      <div>
        <strong id="portalPromptTitle">ENTER PORTAL</strong>
        <p id="portalPromptDescription"></p>
      </div>
    </div>
  `;


  Object.assign(interactionPrompt.style, {

    position: "fixed",
    left: "50%",
    bottom: "12%",
    transform: "translateX(-50%)",
    zIndex: "40",
    display: "none",
    padding: "14px 22px",
    background: "rgba(8, 6, 14, 0.92)",
    border: "1px solid rgba(128, 85, 199, 0.6)",
    color: "#eee9f3",
    fontFamily: "DM Sans, sans-serif",
    minWidth: "270px",
    textAlign: "left",
    backdropFilter: "blur(10px)"

  });


  const style = document.createElement("style");

  style.textContent = `

    .portal-prompt-content {
      display: flex;
      align-items: center;
      gap: 15px;
    }

    .portal-key {
      width: 38px;
      height: 38px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #8055c7;
      color: #ffffff;
      font-weight: 700;
      font-size: 1.1rem;
    }

    #portalPromptTitle {
      color: #e4d8fa;
      letter-spacing: 2px;
      font-size: 0.75rem;
    }

    #portalPromptDescription {
      color: #a49baf;
      font-size: 0.75rem;
      margin-top: 5px;
    }

  `;


  document.head.appendChild(style);

  document.body.appendChild(interactionPrompt);

}


/* =========================================
   16. PORTAL PROXIMITY DETECTION
========================================= */

function updatePortalDetection() {

  if (!exploring || paused) {

    hidePortalPrompt();

    return;

  }


  let closestPortal = null;

  let closestDistance = interactionDistance;


  portals.forEach(portal => {

    const distance = camera.position.distanceTo(
      portal.position
    );

    if (distance < closestDistance) {

      closestDistance = distance;

      closestPortal = portal;

    }

  });


  if (closestPortal) {

    activePortal = closestPortal;

    showPortalPrompt(closestPortal);

  } else {

    activePortal = null;

    hidePortalPrompt();

  }

}


/* =========================================
   17. SHOW PORTAL PROMPT
========================================= */

function showPortalPrompt(portal) {

  if (!interactionPrompt) return;

  interactionPrompt.style.display = "block";

  $("#portalPromptTitle").textContent =
    "ENTER " + portal.userData.name;

  $("#portalPromptDescription").textContent =
    portal.userData.description;

}


/* =========================================
   18. HIDE PORTAL PROMPT
========================================= */

function hidePortalPrompt() {

  if (!interactionPrompt) return;

  interactionPrompt.style.display = "none";

}


/* =========================================
   19. ENTER PORTAL
========================================= */

function enterPortal() {

  if (!activePortal || !exploring || paused) return;

  const destination = activePortal.userData.destination;

  hidePortalPrompt();

  exitExploration();


  // Move visitor to the relevant website section

  setTimeout(() => {

    const section = $(destination);

    if (section) {

      section.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });

    }

  }, 150);

}


/* =========================================
   20. ANIMATION LOOP
========================================= */

function animateWorld() {

  requestAnimationFrame(animateWorld);

  if (!worldReady) return;


  const delta = Math.min(
    clock.getDelta(),
    0.05
  );

  const elapsed = clock.elapsedTime;


  const reducedMotion = document.body.classList.contains(
    "reduce-motion"
  );


  if (!reducedMotion) {

    // Floating objects

    floatingObjects.forEach(object => {

      object.rotation.x +=
        object.userData.rotationSpeed?.x || 0.001;

      object.rotation.y +=
        object.userData.rotationSpeed?.y || 0.001;

    });


    // Particle movement

    particles.rotation.y += 0.00015;


    // Portal animation

    portals.forEach(portal => {

      const pulse = Math.sin(elapsed * 2) * 0.15;

      portal.userData.ring.rotation.z += 0.001;

      portal.userData.glow.scale.setScalar(
        1 + pulse
      );

      portal.userData.light.intensity =
        2.5 + Math.sin(elapsed * 3) * 0.5;

    });

  }


  // Camera behaviour

  if (!exploring) {

    updateScrollCamera();

  } else {

    updatePlayer(delta);

    updatePortalDetection();

  }


  renderer.render(scene, camera);

}


/* =========================================
   21. CAMERA MOVEMENT ON SCROLL
========================================= */

let scrollProgress = 0;

function updateScrollCamera() {

  if (exploring) return;


  const maxScroll =
    document.documentElement.scrollHeight -
    window.innerHeight;


  scrollProgress = maxScroll > 0
    ? window.scrollY / maxScroll
    : 0;


  const targetZ = 12 - scrollProgress * 22;

  const targetY = 2 - scrollProgress * 5;


  camera.position.z +=
    (targetZ - camera.position.z) * 0.025;

  camera.position.y +=
    (targetY - camera.position.y) * 0.025;


  camera.lookAt(
    Math.sin(scrollProgress * Math.PI) * 2,
    0,
    camera.position.z - 10
  );

}


/* =========================================
   22. ENTER EXPLORATION MODE
========================================= */

function enterExploration() {

  if (!worldReady) {

    alert("The 3D world is unavailable in this browser.");

    return;

  }


  exploring = true;

  paused = false;


  document.body.classList.add("exploring");

  exploreHud?.classList.add("active");


  camera.position.set(0, 2, 8);

  camera.rotation.order = "YXZ";

  yaw = 0;

  pitch = 0;


  canvas.style.pointerEvents = "auto";


  canvas.requestPointerLock?.();

  $("#exploreHint").textContent =
    "WASD to move · Mouse to look · E to enter portals · ESC to exit";

}


function exitExploration() {

  exploring = false;

  paused = false;


  document.body.classList.remove("exploring");

  exploreHud?.classList.remove("active");


  canvas.style.pointerEvents = "none";


  hidePortalPrompt();

  activePortal = null;


  if (document.pointerLockElement) {

    document.exitPointerLock();

  }


  for (const key in keys) {

    keys[key] = false;

  }


  // Restore scroll-based camera position

  updateScrollCamera();

}


/* =========================================
   23. EXPLORATION BUTTONS
========================================= */

$("#enterWorld")?.addEventListener(
  "click",
  enterExploration
);

$("#exitWorld")?.addEventListener(
  "click",
  exitExploration
);


/* =========================================
   24. KEYBOARD INPUT
========================================= */

window.addEventListener("keydown", (event) => {

  if (!exploring) return;

  const key = event.key.toLowerCase();

  if (key === "escape") {
    exitExploration();
    return;
  }

  if (key === "e") {
    event.preventDefault();
    enterPortal();
    return;
  }

  if (["w", "a", "s", "d"].includes(key)) {
    event.preventDefault();
    keys[key] = true;
  }

});

window.addEventListener("keyup", (event) => {

  const key = event.key.toLowerCase();

  keys[key] = false;

});

window.addEventListener("blur", () => {

  Object.keys(keys).forEach(key => {
    keys[key] = false;
  });

});


/* =========================================
   25. PLAYER MOVEMENT
========================================= */

function updatePlayer(delta) {

  if (!exploring) return;


  camera.rotation.order = "YXZ";

  camera.rotation.y = yaw;

  camera.rotation.x = pitch;


  camera.getWorldDirection(forward);

  forward.y = 0;

  forward.normalize();


  right.crossVectors(
    forward,
    camera.up
  ).normalize();


  movement.set(0, 0, 0);


  if (keys.w) movement.add(forward);

  if (keys.s) movement.sub(forward);

  if (keys.d) movement.add(right);

  if (keys.a) movement.sub(right);


  if (movement.lengthSq() > 0) {

    movement.normalize();


    const nextPosition = camera.position.clone();

    nextPosition.addScaledVector(
      movement,
      playerSpeed * delta
    );


    // Keep the player within the island area

    const relativeX = nextPosition.x;

    const relativeZ = nextPosition.z + 3;

    const distanceFromCentre = Math.sqrt(
      relativeX * relativeX +
      relativeZ * relativeZ
    );


    if (distanceFromCentre < 13) {

      camera.position.copy(nextPosition);

    }

  }

}


/* =========================================
   26. MOUSE LOOK
========================================= */

document.addEventListener(
  "mousemove",
  event => {

    if (!exploring || paused) return;

    if (document.pointerLockElement !== canvas) return;


    yaw -= event.movementX * 0.002;

    pitch -= event.movementY * 0.002;


    pitch = Math.max(
      -1.2,
      Math.min(1.2, pitch)
    );

  }
);


/* =========================================
   27. POINTER LOCK HANDLING
========================================= */

document.addEventListener("pointerlockchange", () => {

  if (!exploring) return;

  const locked = document.pointerLockElement === canvas;

  paused = !locked;

  if (locked) {

    $("#exploreHint").textContent =
      "WASD to move · Mouse to look · E to enter portals · ESC to exit";

  } else {

    $("#exploreHint").textContent =
      "Click the 3D world to resume exploration.";

    Object.keys(keys).forEach(key => {
      keys[key] = false;
    });

    hidePortalPrompt();

  }

});


/* =========================================
   28. CLICK TO RESUME EXPLORATION
========================================= */

canvas?.addEventListener("click", () => {

  if (!exploring || !paused) return;

  canvas.requestPointerLock?.();

});


/* =========================================
   29. WINDOW RESIZE
========================================= */

window.addEventListener("resize", () => {

  if (!worldReady) return;


  camera.aspect =
    window.innerWidth / window.innerHeight;


  camera.updateProjectionMatrix();


  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );


  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
  );

});


/* =========================================
   30. STARTUP
========================================= */

console.log(
  "PARZIVAL — To Make Things Matter."
);

console.log(
  "Central Hub Initialized."
);

console.log(
  "Portal System Ready."
);


