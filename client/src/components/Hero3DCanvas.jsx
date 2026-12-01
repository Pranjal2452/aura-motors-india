import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  Volume2, RotateCcw, ArrowRight, Flame, Lightbulb, Play, Pause,
  Move3d, ChevronLeft, ChevronRight
} from 'lucide-react';
import { createIndianCar3D } from '../utils/car3DBuilder';

// Complete 16-Vehicle Indian Fleet for 3D Showroom
const HERO_INDIAN_MODELS = [
  {
    id: 1, modelKey: 'thar', category: 'suv',
    name: 'Mahindra Thar 4x4',
    tagline: 'LX Hardtop Off-Road Edition',
    subtitle: 'Shift-on-the-Fly 4WD • 226mm Ground Clearance',
    daily_rate: 3800, hp: '150 BHP', torque: '320 Nm', zeroToHundred: '10.2s', driveMode: '4x4 High / Low', fuel: 'mStallion Turbo Diesel',
    colors: [
      { name: 'Red Rage', hex: '#b91c1c' },
      { name: 'Napoli Black', hex: '#1c1917' },
      { name: 'Everest White', hex: '#f5f5f4' },
      { name: 'Aquamarine', hex: '#0f766e' }
    ],
    audioFreq: { base: 65, rev: 250, filter: 1600 }
  },
  {
    id: 2, modelKey: 'fortuner', category: 'suv',
    name: 'Toyota Fortuner Legender',
    tagline: 'Flagship 4x4 Automatic',
    subtitle: 'Quad-LED Split Face • JBL 11-Speaker Audio',
    daily_rate: 6500, hp: '204 BHP', torque: '500 Nm', zeroToHundred: '9.6s', driveMode: 'Torque Assist 4WD', fuel: '2.8L D-4D Turbo',
    colors: [
      { name: 'Platinum White Pearl', hex: '#f1f5f9' },
      { name: 'Attitude Black', hex: '#1c1917' },
      { name: 'Avant-Garde Bronze', hex: '#78350f' }
    ],
    audioFreq: { base: 55, rev: 210, filter: 1400 }
  },
  {
    id: 3, modelKey: 'nexon', category: 'electric',
    name: 'Tata Nexon.ev Empowered+',
    tagline: '465km Long Range Electric',
    subtitle: 'Zero Emission • V2L Charging • Horizon LED Bar',
    daily_rate: 2600, hp: '143 PS', torque: '215 Nm', zeroToHundred: '8.9s', driveMode: 'EV Sport / City / Eco', fuel: '100% Electric (Ziptron)',
    colors: [
      { name: 'Empowered Oxide', hex: '#0369a1' },
      { name: 'Intensi-Teal', hex: '#0f766e' },
      { name: 'Pristine White', hex: '#f5f5f4' }
    ],
    audioFreq: { base: 120, rev: 480, filter: 3200, isEV: true }
  },
  {
    id: 4, modelKey: 'xuv700', category: 'suv',
    name: 'Mahindra XUV700 AX7',
    tagline: 'Luxury Pack with AdrenoX',
    subtitle: 'ADAS Level 2 Autonomous • Skyroof Panoramic Glass',
    daily_rate: 4200, hp: '185 PS', torque: '420 Nm', zeroToHundred: '9.3s', driveMode: 'AWD Smart Auto', fuel: 'mHawk 2.2L Turbo',
    colors: [
      { name: 'Midnight Black', hex: '#1e293b' },
      { name: 'Electric Blue', hex: '#1d4ed8' },
      { name: 'Dazzling Silver', hex: '#cbd5e1' }
    ],
    audioFreq: { base: 60, rev: 230, filter: 1500 }
  },
  {
    id: 5, modelKey: 'creta', category: 'suv',
    name: 'Hyundai Creta SX(O) Turbo',
    tagline: 'Connected ADAS SUV',
    subtitle: 'Panoramic Sunroof • Bose 8-Speaker Audio • DCT',
    daily_rate: 2800, hp: '160 PS', torque: '253 Nm', zeroToHundred: '8.9s', driveMode: 'Snow / Mud / Sand', fuel: '1.5L Kappa Turbo GDi',
    colors: [
      { name: 'Robust Emerald Pearl', hex: '#065f46' },
      { name: 'Abyss Black', hex: '#18181b' },
      { name: 'Atlas White', hex: '#f8fafc' },
      { name: 'Fiery Red', hex: '#dc2626' }
    ],
    audioFreq: { base: 72, rev: 270, filter: 1700 }
  },
  {
    id: 6, modelKey: 'scorpio', category: 'suv',
    name: 'Mahindra Scorpio-N Z8 L',
    tagline: '4xPLOR Intelligent Terrain',
    subtitle: 'Command Seating • Sony 3D Audio • 4WD Low Range',
    daily_rate: 3600, hp: '175 PS', torque: '400 Nm', zeroToHundred: '9.8s', driveMode: '4xPLOR Shift-on-Fly', fuel: '2.2L mHawk Diesel',
    colors: [
      { name: 'Deep Forest', hex: '#14532d' },
      { name: 'Napoli Black', hex: '#1c1917' },
      { name: 'Dazzling Silver', hex: '#cbd5e1' },
      { name: 'Red Rage', hex: '#991b1b' }
    ],
    audioFreq: { base: 58, rev: 220, filter: 1450 }
  },
  {
    id: 7, modelKey: 'harrier', category: 'suv',
    name: 'Tata Harrier Fearless+ Dark',
    tagline: 'OmegaArc Flagship SUV',
    subtitle: 'Oberon Black Trim • Sequential LEDs • JBL 10-Speaker',
    daily_rate: 3400, hp: '170 PS', torque: '350 Nm', zeroToHundred: '9.7s', driveMode: 'Rough / Wet / Normal', fuel: '2.0L Kryotec Diesel',
    colors: [
      { name: 'Oberon Black', hex: '#18181b' },
      { name: 'Sunlit Yellow', hex: '#ca8a04' },
      { name: 'Coral Red', hex: '#b91c1c' }
    ],
    audioFreq: { base: 62, rev: 235, filter: 1550 }
  },
  {
    id: 8, modelKey: 'city', category: 'sedan',
    name: 'Honda City ZX e:HEV',
    tagline: 'Strong Hybrid Executive',
    subtitle: '27.13 km/l Hybrid • Honda Sensing ADAS • Sunroof',
    daily_rate: 2200, hp: '126 PS', torque: '253 Nm', zeroToHundred: '9.9s', driveMode: 'EV / Hybrid / Engine', fuel: 'Atkinson e:HEV Hybrid',
    colors: [
      { name: 'Obsidian Blue Pearl', hex: '#1e3a8a' },
      { name: 'Platinum White Pearl', hex: '#f8fafc' },
      { name: 'Radiant Red', hex: '#b91c1c' }
    ],
    audioFreq: { base: 95, rev: 340, filter: 2200, isEV: true }
  },
  {
    id: 9, modelKey: 'verna', category: 'sedan',
    name: 'Hyundai Verna SX(O) Turbo',
    tagline: '160PS Fastback Saloon',
    subtitle: 'Horizon LED Lightbar • Heated & Cooled Seats • 7-DCT',
    daily_rate: 2500, hp: '160 PS', torque: '253 Nm', zeroToHundred: '8.1s', driveMode: 'Sport / Normal / Eco', fuel: '1.5L Turbo GDi DCT',
    colors: [
      { name: 'Tellurian Brown', hex: '#57534e' },
      { name: 'Starry Night', hex: '#1e293b' },
      { name: 'Atlas White', hex: '#f8fafc' },
      { name: 'Fiery Red', hex: '#dc2626' }
    ],
    audioFreq: { base: 78, rev: 300, filter: 1850 }
  },
  {
    id: 10, modelKey: 'slavia', category: 'sedan',
    name: 'Skoda Slavia 1.5 TSI DSG',
    tagline: 'European Precision Sedan',
    subtitle: 'Active Cylinder Tech • Crystalline LEDs • 521L Boot',
    daily_rate: 2600, hp: '150 PS', torque: '250 Nm', zeroToHundred: '8.7s', driveMode: '7-Speed DSG Sport', fuel: '1.5L TSI EVO Petrol',
    colors: [
      { name: 'Crystal Blue', hex: '#0284c7' },
      { name: 'Tornado Red', hex: '#b91c1c' },
      { name: 'Carbon Steel', hex: '#3f3f46' },
      { name: 'Candy White', hex: '#f5f5f4' }
    ],
    audioFreq: { base: 75, rev: 295, filter: 1900 }
  },
  {
    id: 11, modelKey: 'swift', category: 'compact',
    name: 'Maruti Swift ZXi+ Dual Tone',
    tagline: 'Agile Urban Hatchback',
    subtitle: '25.75 km/l Z-Series • Floating Black Roof • 9" Screen',
    daily_rate: 1400, hp: '82 PS', torque: '112 Nm', zeroToHundred: '11.4s', driveMode: 'FWD 5-Speed Manual', fuel: '1.2L Z-Series Petrol',
    colors: [
      { name: 'Sizzling Red', hex: '#dc2626' },
      { name: 'Luster Blue', hex: '#2563eb' },
      { name: 'Pearl Arctic White', hex: '#f8fafc' }
    ],
    audioFreq: { base: 85, rev: 290, filter: 1800 }
  },
  {
    id: 12, modelKey: 'i20', category: 'compact',
    name: 'Hyundai i20 N-Line N8 DCT',
    tagline: 'Performance Hot Hatch',
    subtitle: 'Twin-Tip Exhaust • All-4 Disc Brakes • Red N Calipers',
    daily_rate: 1900, hp: '120 PS', torque: '172 Nm', zeroToHundred: '9.5s', driveMode: 'N-Line Sport DCT', fuel: '1.0L Turbo GDi',
    colors: [
      { name: 'Thunder Blue', hex: '#1d4ed8' },
      { name: 'Titan Grey', hex: '#52525b' },
      { name: 'Atlas White', hex: '#f8fafc' }
    ],
    audioFreq: { base: 82, rev: 330, filter: 2100 }
  },
  {
    id: 13, modelKey: 'tiago', category: 'electric',
    name: 'Tata Tiago.ev Tech LUX',
    tagline: 'Urban Zero-Emission EV',
    subtitle: 'DC Fast Charging • Multi-Mode Regen • Harman Audio',
    daily_rate: 1600, hp: '75 PS', torque: '114 Nm', zeroToHundred: '11.2s', driveMode: 'EV Sport / City', fuel: '24kWh Ziptron EV',
    colors: [
      { name: 'Teal Blue', hex: '#0d9488' },
      { name: 'Tropical Mist', hex: '#0284c7' },
      { name: 'Pristine White', hex: '#f5f5f4' }
    ],
    audioFreq: { base: 135, rev: 510, filter: 3300, isEV: true }
  },
  {
    id: 14, modelKey: 'mgzs', category: 'electric',
    name: 'MG ZS EV Exclusive Pro',
    tagline: 'Global Panoramic EV SUV',
    subtitle: '50.3kWh Battery • Dual-Pane Skyroof • Traffic Assist',
    daily_rate: 3200, hp: '177 PS', torque: '280 Nm', zeroToHundred: '8.5s', driveMode: 'Eco / Normal / Sport', fuel: '50.3kWh Lithium-Ion',
    colors: [
      { name: 'Glaze Red', hex: '#b91c1c' },
      { name: 'Ferris White', hex: '#f8fafc' },
      { name: 'Ashen Silver', hex: '#94a3b8' },
      { name: 'Starry Black', hex: '#18181b' }
    ],
    audioFreq: { base: 115, rev: 460, filter: 3100, isEV: true }
  },
  {
    id: 15, modelKey: 'bmw3', category: 'luxury',
    name: 'BMW 3 Series Gran Limousine',
    tagline: 'M Sport Long Wheelbase',
    subtitle: 'Kidney Grille • Curved Twin Display • Harman Kardon',
    daily_rate: 8500, hp: '258 BHP', torque: '400 Nm', zeroToHundred: '6.2s', driveMode: 'Sport+ / Comfort / Eco', fuel: '2.0L TwinPower Turbo',
    colors: [
      { name: 'Portimao Blue', hex: '#1d4ed8' },
      { name: 'Mineral White', hex: '#f8fafc' },
      { name: 'Carbon Black', hex: '#0f172a' },
      { name: 'Skyscraper Grey', hex: '#64748b' }
    ],
    audioFreq: { base: 68, rev: 340, filter: 2300 }
  },
  {
    id: 16, modelKey: 'gla', category: 'luxury',
    name: 'Mercedes-Benz GLA 220d AMG',
    tagline: '4MATIC AMG Line',
    subtitle: 'Diamond Star Grille • Burmester Audio • 64-Col Light',
    daily_rate: 9200, hp: '190 BHP', torque: '400 Nm', zeroToHundred: '7.3s', driveMode: '4MATIC Dynamic Select', fuel: '2.0L OM654 Diesel',
    colors: [
      { name: 'Patagonia Red', hex: '#991b1b' },
      { name: 'Polar White', hex: '#f8fafc' },
      { name: 'Cosmos Black', hex: '#18181b' },
      { name: 'Mountain Grey', hex: '#52525b' }
    ],
    audioFreq: { base: 64, rev: 285, filter: 1950 }
  }
];

const CATEGORY_TABS = [
  { id: 'all', label: 'All 16' },
  { id: 'suv', label: 'SUV & 4x4' },
  { id: 'sedan', label: 'Sedan' },
  { id: 'electric', label: 'Electric EV' },
  { id: 'luxury', label: 'Luxury' },
  { id: 'compact', label: 'Hatchback' }
];

const CAMERA_PRESETS = [
  { id: 'hero', label: '3/4 Hero', pos: [4.65, 2.05, 4.85], target: [0, 0.72, 0] },
  { id: 'front', label: 'Front', pos: [5.5, 1.25, 0.01], target: [0, 0.68, 0] },
  { id: 'side', label: 'Profile', pos: [0.01, 1.30, 5.8], target: [0, 0.70, 0] },
  { id: 'rear', label: 'Rear', pos: [-5.5, 1.35, 0.01], target: [0, 0.70, 0] },
  { id: 'top', label: 'Skyroof', pos: [0.5, 5.6, 1.6], target: [0, 0.70, 0] }
];

function disposeObject3D(obj) {
  if (!obj) return;
  obj.traverse((child) => {
    if (child.geometry) child.geometry.dispose();
    if (child.material) {
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      mats.forEach((m) => {
        if (m.map) m.map.dispose();
        m.dispose();
      });
    }
  });
}

export default function Hero3DCanvas({ onExplore, onSelectCar }) {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const controlsRef = useRef(null);
  const cameraRef = useRef(null);
  const carInstanceRef = useRef(null);
  const revStateRef = useRef(false);
  const tabsScrollRef = useRef(null);

  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selectedCarId, setSelectedCarId] = useState(1);

  const visibleCars = useMemo(() => {
    if (categoryFilter === 'all') return HERO_INDIAN_MODELS;
    return HERO_INDIAN_MODELS.filter((c) => c.category === categoryFilter);
  }, [categoryFilter]);

  const activeCar = useMemo(() => {
    return visibleCars.find((c) => c.id === selectedCarId) || visibleCars[0] || HERO_INDIAN_MODELS[0];
  }, [visibleCars, selectedCarId]);

  const activeIndexInList = Math.max(0, visibleCars.findIndex((c) => c.id === activeCar.id));

  const [activeColor, setActiveColor] = useState(activeCar.colors[0]);
  const [autoRotate, setAutoRotate] = useState(true);
  const [lightsOn, setLightsOn] = useState(true);
  const [isRevving, setIsRevving] = useState(false);

  // Sync default color whenever model switches
  useEffect(() => {
    setActiveColor(activeCar.colors[0]);
  }, [activeCar.id]);

  // Select first car of category if current car is filtered out
  useEffect(() => {
    if (!visibleCars.some((c) => c.id === selectedCarId) && visibleCars.length > 0) {
      setSelectedCarId(visibleCars[0].id);
    }
  }, [categoryFilter, visibleCars, selectedCarId]);

  // Initialize Three.js Studio Scene, Lighting, Turntable & OrbitControls
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      38,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    camera.position.set(4.65, 2.05, 4.85);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);

    // Studio Environment Reflections for Realistic Clearcoat Paint & Glass
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();

    // Multi-point Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xfffcf7, 0xd6d3d1, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 2.1);
    keyLight.position.set(6, 9, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 25;
    keyLight.shadow.camera.left = -4.5;
    keyLight.shadow.camera.right = 4.5;
    keyLight.shadow.camera.top = 4.5;
    keyLight.shadow.camera.bottom = -4.5;
    keyLight.shadow.bias = -0.0004;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xf5f5f4, 0.85);
    fillLight.position.set(-5, 5, 4);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xe7e5e4, 1.05);
    rimLight.position.set(-6, 4, -5);
    scene.add(rimLight);

    // Shadow-Receiving Floor Plane
    const shadowPlaneGeo = new THREE.PlaneGeometry(18, 18);
    const shadowPlaneMat = new THREE.ShadowMaterial({ opacity: 0.25 });
    const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.001;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    // Studio Turntable Platform & Warm Stone Grid
    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    const gridHelper = new THREE.GridHelper(18, 36, 0xd6d3d1, 0xe7e5e4);
    gridHelper.position.y = -0.002;
    stageGroup.add(gridHelper);

    const discGeo = new THREE.CylinderGeometry(3.15, 3.22, 0.03, 72);
    const discMat = new THREE.MeshStandardMaterial({
      color: 0xf4f1ea,
      metalness: 0.08,
      roughness: 0.68
    });
    const disc = new THREE.Mesh(discGeo, discMat);
    disc.position.y = -0.016;
    disc.receiveShadow = true;
    stageGroup.add(disc);

    const ringGeo = new THREE.RingGeometry(3.15, 3.23, 72);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xa8a29e,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.45
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.y = 0.002;
    stageGroup.add(ringMesh);

    // True 360° OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.72, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 3.6;
    controls.maxDistance = 9.5;
    controls.minPolarAngle = 0.14;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.9;
    controls.update();
    controlsRef.current = controls;

    // Animation Loop
    let animationId;
    const clock = new THREE.Clock();

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (carInstanceRef.current) {
        const carGroup = carInstanceRef.current.group;
        if (revStateRef.current) {
          carGroup.position.y = Math.sin(t * 48) * 0.006;
          carGroup.rotation.x = Math.sin(t * 42) * 0.008;
        } else {
          carGroup.position.y = 0;
          carGroup.rotation.x = 0;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationId);
      controls.dispose();

      if (carInstanceRef.current) {
        disposeObject3D(carInstanceRef.current.group);
        carInstanceRef.current = null;
      }

      envRT.dispose();
      pmremGenerator.dispose();
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  // Swap 3D Vehicle Model when activeCar changes
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    if (carInstanceRef.current) {
      scene.remove(carInstanceRef.current.group);
      disposeObject3D(carInstanceRef.current.group);
      carInstanceRef.current = null;
    }

    const carObj = createIndianCar3D(activeCar.modelKey, activeCar.colors[0].hex);
    carObj.setLightsEnabled(lightsOn);
    scene.add(carObj.group);
    carInstanceRef.current = carObj;
  }, [activeCar.id]);

  // Live Factory Paint Recolor on existing 3D model
  useEffect(() => {
    if (carInstanceRef.current) {
      carInstanceRef.current.setPaintColor(activeColor.hex);
    }
  }, [activeColor]);

  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  useEffect(() => {
    if (carInstanceRef.current) {
      carInstanceRef.current.setLightsEnabled(lightsOn);
    }
  }, [lightsOn]);

  const setCameraPreset = (preset) => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(...preset.pos);
      controlsRef.current.target.set(...preset.target);
      controlsRef.current.update();
    }
  };

  const handlePrevModel = () => {
    const prevIdx = (activeIndexInList - 1 + visibleCars.length) % visibleCars.length;
    setSelectedCarId(visibleCars[prevIdx].id);
  };

  const handleNextModel = () => {
    const nextIdx = (activeIndexInList + 1) % visibleCars.length;
    setSelectedCarId(visibleCars[nextIdx].id);
  };

  const handleEngineRev = () => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        const ctx = new AudioContext();
        const conf = activeCar.audioFreq;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();

        if (conf.isEV) {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(conf.base, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(conf.rev, ctx.currentTime + 0.5);
          osc.frequency.exponentialRampToValueAtTime(conf.base, ctx.currentTime + 1.2);

          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(800, ctx.currentTime);
          filter.frequency.exponentialRampToValueAtTime(3200, ctx.currentTime + 0.5);
        } else {
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(conf.base, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(conf.rev, ctx.currentTime + 0.4);
          osc.frequency.exponentialRampToValueAtTime(conf.base + 10, ctx.currentTime + 1.3);

          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(300, ctx.currentTime);
          filter.frequency.exponentialRampToValueAtTime(conf.filter, ctx.currentTime + 0.4);
          filter.frequency.exponentialRampToValueAtTime(350, ctx.currentTime + 1.3);
        }

        gain.gain.setValueAtTime(0.01, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.28, ctx.currentTime + 0.25);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.35);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc.start();
        osc.stop(ctx.currentTime + 1.35);
      }
    } catch {}

    revStateRef.current = true;
    setIsRevving(true);
    setTimeout(() => {
      revStateRef.current = false;
      setIsRevving(false);
    }, 1350);
  };

  return (
    <div className="relative w-full rounded-3xl bg-white border border-stone-200 shadow-sm overflow-hidden">
      
      {/* 1. Top Control Strip: Category Filters + All 16 Car Selector */}
      <div className="relative z-20 px-4 sm:px-6 pt-4 pb-3 border-b border-stone-200 space-y-3 bg-[#faf8f5]">
        
        {/* Row A: Category Filter Tabs + Camera Hint */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            {CATEGORY_TABS.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setCategoryFilter(cat.id)}
                className={`px-3 py-1 rounded-full text-[11px] font-mono font-bold transition-all whitespace-nowrap ${
                  categoryFilter === cat.id
                    ? 'bg-stone-900 text-stone-50'
                    : 'bg-white text-stone-600 hover:bg-stone-100 border border-stone-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="hidden lg:flex items-center gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-mono text-stone-600 bg-white px-3 py-1 rounded-lg border border-stone-200 shadow-sm">
              <Move3d className="w-3.5 h-3.5 text-stone-600" />
              <span>Drag to Orbit 360° • Scroll to Zoom</span>
            </div>
            <button
              onClick={() => setCameraPreset(CAMERA_PRESETS[0])}
              className="p-1.5 rounded-lg bg-white hover:bg-stone-100 border border-stone-200 text-stone-600 shadow-sm transition-colors"
              title="Reset 3D Camera Angle"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Row B: Scrollable Vehicle Model Pills with Prev/Next */}
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrevModel}
            className="p-2 rounded-xl bg-white hover:bg-stone-100 border border-stone-200 text-stone-700 shrink-0 shadow-sm"
            title="Previous 3D Model"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div
            ref={tabsScrollRef}
            className="flex-1 flex items-center gap-2 overflow-x-auto scrollbar-none py-0.5"
          >
            {visibleCars.map((car) => (
              <button
                key={car.id}
                onClick={() => setSelectedCarId(car.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 shrink-0 ${
                  activeCar.id === car.id
                    ? 'bg-stone-900 text-stone-50 shadow-sm'
                    : 'bg-white text-stone-700 hover:bg-stone-100 border border-stone-200'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${activeCar.id === car.id ? 'bg-amber-400' : 'bg-stone-400'}`} />
                <span>{car.name}</span>
              </button>
            ))}
          </div>

          <button
            onClick={handleNextModel}
            className="p-2 rounded-xl bg-white hover:bg-stone-100 border border-stone-200 text-stone-700 shrink-0 shadow-sm"
            title="Next 3D Model"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

      </div>

      {/* 2. Interactive Three.js 3D Showroom Viewport */}
      <div className="relative h-[430px] sm:h-[530px] w-full select-none bg-[#f7f4ee]">
        
        {/* Real Interactive WebGL 3D Canvas */}
        <div
          ref={mountRef}
          className="absolute inset-0 cursor-grab active:cursor-grabbing"
          aria-label={`Interactive 3D model of ${activeCar.name}`}
        />

        {/* Left Floating Specs HUD */}
        <div className="absolute left-4 sm:left-6 top-5 sm:top-6 z-20 space-y-2 pointer-events-none">
          <div className="bg-white/95 backdrop-blur-sm p-4 rounded-2xl border border-stone-200 shadow-sm max-w-[205px] sm:max-w-[240px] pointer-events-auto">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-mono font-bold uppercase text-stone-500 tracking-wider truncate">
                {activeCar.tagline}
              </span>
              <span className="text-[10px] font-mono font-bold text-stone-400 shrink-0">
                {activeIndexInList + 1}/{visibleCars.length}
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-stone-900 leading-tight mt-0.5">
              {activeCar.name}
            </h2>
            <p className="text-[11px] text-stone-600 mt-1 line-clamp-2 leading-relaxed">
              {activeCar.subtitle}
            </p>

            <div className="grid grid-cols-2 gap-2 mt-3 pt-2.5 border-t border-stone-100 text-[10px] font-mono">
              <div>
                <span className="text-stone-400 block">POWER</span>
                <span className="text-stone-800 font-bold">{activeCar.hp}</span>
              </div>
              <div>
                <span className="text-stone-400 block">TORQUE</span>
                <span className="text-stone-800 font-bold">{activeCar.torque}</span>
              </div>
              <div>
                <span className="text-stone-400 block">0-100 KM/H</span>
                <span className="text-stone-900 font-bold">{activeCar.zeroToHundred}</span>
              </div>
              <div>
                <span className="text-stone-400 block">DRIVETRAIN</span>
                <span className="text-emerald-700 font-bold truncate block">{activeCar.driveMode}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Floating Controls & Live Paint Customizer */}
        <div className="absolute right-4 sm:right-6 top-5 sm:top-6 z-20 space-y-2.5 pointer-events-none flex flex-col items-end">
          
          {/* Audio Rev + 3D Suspension Shake */}
          <button
            onClick={handleEngineRev}
            disabled={isRevving}
            className={`pointer-events-auto flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all shadow-sm ${
              isRevving
                ? 'bg-amber-100 text-amber-900 border-amber-300'
                : 'bg-white/95 hover:bg-stone-50 text-stone-800 border-stone-300'
            }`}
            title="Play authentic vehicle sound"
          >
            {isRevving ? (
              <>
                <Flame className="w-4 h-4 text-amber-700 animate-bounce" />
                <span>Revving Throttle...</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-stone-700" />
                <span>Listen to {activeCar.audioFreq.isEV ? 'EV Motor' : 'Engine'}</span>
              </>
            )}
          </button>

          {/* 3D Studio Controls Row (Headlights + Auto-Rotate) */}
          <div className="pointer-events-auto flex items-center gap-2">
            <button
              onClick={() => setLightsOn((v) => !v)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-colors shadow-sm ${
                lightsOn
                  ? 'bg-stone-900 text-stone-50 border-stone-900'
                  : 'bg-white/95 text-stone-700 border-stone-300 hover:bg-stone-50'
              }`}
              title="Toggle 3D LED Headlights & Tail Lamps"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>LEDs {lightsOn ? 'ON' : 'OFF'}</span>
            </button>

            <button
              onClick={() => setAutoRotate((v) => !v)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-colors shadow-sm ${
                autoRotate
                  ? 'bg-white/95 text-stone-900 border-stone-300 hover:bg-stone-50'
                  : 'bg-stone-200 text-stone-700 border-stone-300'
              }`}
              title="Toggle 360° Turntable Rotation"
            >
              {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{autoRotate ? 'Spinning' : 'Paused'}</span>
            </button>
          </div>

          {/* Live Factory Paint Color Palette Swatches */}
          <div className="pointer-events-auto bg-white/95 backdrop-blur-sm p-3 rounded-2xl border border-stone-200 shadow-sm space-y-1.5 text-right">
            <span className="text-[10px] font-mono text-stone-500 block pr-1">FACTORY COLOUR</span>
            <div className="flex items-center gap-1.5 justify-end">
              {activeCar.colors.map((c) => (
                <button
                  key={c.name}
                  onClick={() => setActiveColor(c)}
                  className={`w-6 h-6 rounded-full border-2 transition-transform ${
                    activeColor.name === c.name
                      ? 'scale-125 border-stone-900 shadow-sm'
                      : 'border-stone-300 hover:scale-110'
                  }`}
                  style={{ backgroundColor: c.hex }}
                  title={c.name}
                />
              ))}
            </div>
            <span className="text-[10px] font-mono text-stone-700 font-medium block pr-1 truncate max-w-[140px]">
              {activeColor.name}
            </span>
          </div>

        </div>

        {/* Bottom Camera Angle Presets Bar */}
        <div className="absolute bottom-4 left-4 right-4 z-20 flex items-center justify-between pointer-events-none">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-sm border border-stone-200 text-[10px] font-mono text-stone-600">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
            <span>3D STUDIO • {activeCar.name.toUpperCase()}</span>
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5 bg-white/90 backdrop-blur-sm p-1 rounded-xl border border-stone-200 shadow-sm mx-auto sm:mx-0">
            {CAMERA_PRESETS.map((preset) => (
              <button
                key={preset.id}
                onClick={() => setCameraPreset(preset)}
                className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold text-stone-700 hover:bg-stone-900 hover:text-stone-50 transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* 3. Bottom Action Bar with Pricing */}
      <div className="relative z-20 px-5 sm:px-8 py-4 bg-[#f4f1ea] border-t border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-4">
        
        <div className="flex items-center gap-4 text-xs">
          <div>
            <span className="text-stone-500 text-[10px] font-mono block">ALL-INCLUSIVE DAILY RATE</span>
            <div className="flex items-baseline gap-1">
              <span className="text-xl sm:text-2xl font-black text-stone-900 font-mono">
                ₹{activeCar.daily_rate.toLocaleString('en-IN')}
              </span>
              <span className="text-stone-500 text-xs">/ day</span>
            </div>
          </div>

          <div className="h-8 w-px bg-stone-300 hidden sm:block" />

          <div className="hidden sm:block">
            <span className="text-stone-500 text-[10px] font-mono block">POWERTRAIN</span>
            <span className="text-stone-800 font-bold">{activeCar.fuel}</span>
          </div>

          <div className="h-8 w-px bg-stone-300 hidden md:block" />

          <div className="hidden md:block">
            <span className="text-stone-500 text-[10px] font-mono block">FASTAG TOLLS</span>
            <span className="text-emerald-700 font-bold">Pre-Activated</span>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={() => (onSelectCar ? onSelectCar(activeCar.id) : onExplore && onExplore())}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-6 py-3 text-xs sm:text-sm font-bold text-stone-50 bg-stone-900 hover:bg-stone-800 rounded-xl shadow-sm transition-all transform hover:scale-105 active:scale-95"
          >
            <span>Book {activeCar.name}</span>
            <ArrowRight className="w-4 h-4 text-stone-50" />
          </button>
        </div>

      </div>

    </div>
  );
}
