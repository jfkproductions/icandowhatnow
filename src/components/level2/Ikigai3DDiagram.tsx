import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as THREE from 'three';
import { UserGameState, IkigaiPillar } from '../../types';
import { soundEngine } from '../../services/audio';
import {
  RotateCcw,
  Maximize2,
  Minimize2,
  Sparkles,
  Info,
  Heart,
  Award,
  DollarSign,
  Globe,
  Ban,
  Layers,
  Eye,
  CheckCircle2,
  AlertTriangle,
  Compass
} from 'lucide-react';

interface Ikigai3DDiagramProps {
  state: UserGameState;
  activePillar: IkigaiPillar;
  onSelectPillar: (pillar: IkigaiPillar) => void;
  onToggleTag?: (tagLabel: string, pillar: IkigaiPillar) => void;
}

interface RegionDetail {
  id: string;
  name: string;
  subtitle: string;
  formula: string;
  description: string;
  tensionState?: string;
  color: string;
  hexColor: number;
  textColor: string;
  badgeBg: string;
  icon: any;
  pillarKey?: IkigaiPillar;
  type: 'pillar' | 'intersection' | 'core' | 'anti_ikigai' | 'tension';
  tags: string[];
}

export const Ikigai3DDiagram: React.FC<Ikigai3DDiagramProps> = ({
  state,
  activePillar,
  onSelectPillar
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [viewMode, setViewMode] = useState<'3D' | '2D'>('3D');
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [selectedRegion, setSelectedRegion] = useState<RegionDetail | null>(null);
  const [hoveredRegion, setHoveredRegion] = useState<RegionDetail | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [glowEffect, setGlowEffect] = useState(true);

  const loveTags = state.ikigai.loveTags || [];
  const goodAtTags = state.ikigai.goodAtTags || [];
  const paysTags = state.ikigai.paysTags || [];
  const worldNeedsTags = state.ikigai.worldNeedsTags || [];
  const hateAvoidTags = state.ikigai.hateAvoidTags || [];

  // Regions Definition
  const REGIONS_MAP: Record<string, RegionDetail> = useMemo(() => ({
    LOVE: {
      id: 'LOVE',
      name: 'What You LOVE',
      subtitle: 'Passions, Flow States & Joy',
      formula: 'Core Pillar 01',
      description: 'Activities, creative pursuits, and topics that ignite genuine excitement, deep intrinsic motivation, and effortless flow.',
      color: 'text-amber-400',
      hexColor: 0xf59e0b,
      textColor: '#f59e0b',
      badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
      icon: Heart,
      pillarKey: 'LOVE',
      type: 'pillar',
      tags: loveTags
    },
    GOOD_AT: {
      id: 'GOOD_AT',
      name: 'What You Are GOOD AT',
      subtitle: 'Natural Talents & Hard Skills',
      formula: 'Core Pillar 02',
      description: 'Strengths, technical craft, emotional intelligence, and cognitive capabilities that you execute with high precision.',
      color: 'text-emerald-400',
      hexColor: 0x10b981,
      textColor: '#10b981',
      badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      icon: Award,
      pillarKey: 'GOOD_AT',
      type: 'pillar',
      tags: goodAtTags
    },
    PAID_FOR: {
      id: 'PAID_FOR',
      name: 'What Can Be PAID FOR',
      subtitle: 'Market Demand & Monetization',
      formula: 'Core Pillar 03',
      description: 'Economic value, commercial consulting, high-demand career vectors, and services that organizations actively fund.',
      color: 'text-cyan-400',
      hexColor: 0x06b6d4,
      textColor: '#06b6d4',
      badgeBg: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
      icon: DollarSign,
      pillarKey: 'PAID_FOR',
      type: 'pillar',
      tags: paysTags
    },
    WORLD_NEEDS: {
      id: 'WORLD_NEEDS',
      name: 'What The World NEEDS',
      subtitle: 'Societal Impact & Purpose',
      formula: 'Core Pillar 04',
      description: 'Humanitarian causes, environmental regeneration, systemic community challenges, and planetary needs you care to solve.',
      color: 'text-rose-400',
      hexColor: 0xf43f5e,
      textColor: '#f43f5e',
      badgeBg: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
      icon: Globe,
      pillarKey: 'WORLD_NEEDS',
      type: 'pillar',
      tags: worldNeedsTags
    },
    HATE_AVOID: {
      id: 'HATE_AVOID',
      name: 'What I HATE & AVOID',
      subtitle: 'Anti-Ikigai & Dealbreaker Shield',
      formula: 'Repulsion Perimeter Ring',
      description: 'Energy vampires, toxic workplace patterns, soul-draining routines, and micromanagement you refuse to tolerate in your next career vector.',
      color: 'text-red-400',
      hexColor: 0xef4444,
      textColor: '#ef4444',
      badgeBg: 'bg-red-500/20 text-red-300 border-red-500/40',
      icon: Ban,
      pillarKey: 'HATE_AVOID',
      type: 'anti_ikigai',
      tags: hateAvoidTags
    },
    PASSION: {
      id: 'PASSION',
      name: 'PASSION',
      subtitle: 'Love + Good At',
      formula: 'Love ∩ Good At',
      description: 'The sweet spot where your craft meets intrinsic excitement. High engagement and fulfillment.',
      tensionState: 'Satisfaction and delight, but risks lacking market income if not anchored to commercial need.',
      color: 'text-lime-400',
      hexColor: 0x84cc16,
      textColor: '#84cc16',
      badgeBg: 'bg-lime-500/20 text-lime-300 border-lime-500/30',
      icon: Sparkles,
      type: 'intersection',
      tags: [...loveTags.filter((t) => goodAtTags.includes(t)), ...loveTags.slice(0, 2)]
    },
    MISSION: {
      id: 'MISSION',
      name: 'MISSION',
      subtitle: 'Love + World Needs',
      formula: 'Love ∩ World Needs',
      description: 'Your heart’s devotion to global change. Inspiring purpose and drive.',
      tensionState: 'Deep fulfillment and enthusiasm, but can lead to burnout if underfunded.',
      color: 'text-orange-400',
      hexColor: 0xf97316,
      textColor: '#f97316',
      badgeBg: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
      icon: Globe,
      type: 'intersection',
      tags: [...loveTags.filter((t) => worldNeedsTags.includes(t)), ...worldNeedsTags.slice(0, 2)]
    },
    PROFESSION: {
      id: 'PROFESSION',
      name: 'PROFESSION',
      subtitle: 'Good At + Paid For',
      formula: 'Good At ∩ Paid For',
      description: 'Your verified market competence. High compensation, respected status, and execution efficiency.',
      tensionState: 'Comfortable and secure, but risks a feeling of emptiness if disconnected from personal love.',
      color: 'text-teal-400',
      hexColor: 0x14b8a6,
      textColor: '#14b8a6',
      badgeBg: 'bg-teal-500/20 text-teal-300 border-teal-500/30',
      icon: Award,
      type: 'intersection',
      tags: [...goodAtTags.filter((t) => paysTags.includes(t)), ...paysTags.slice(0, 2)]
    },
    VOCATION: {
      id: 'VOCATION',
      name: 'VOCATION',
      subtitle: 'World Needs + Paid For',
      formula: 'World Needs ∩ Paid For',
      description: 'Market-backed solutions to real-world problems. High societal utility and paid sustainability.',
      tensionState: 'Excitement and impact, but may create self-doubt if not fully aligned with your natural strengths.',
      color: 'text-purple-400',
      hexColor: 0xa855f7,
      textColor: '#a855f7',
      badgeBg: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
      icon: Compass,
      type: 'intersection',
      tags: [...worldNeedsTags.filter((t) => paysTags.includes(t)), ...worldNeedsTags.slice(0, 2)]
    },
    IKIGAI: {
      id: 'IKIGAI',
      name: 'IKIGAI (A Reason of Being)',
      subtitle: 'The Quad-Union Nexus Core',
      formula: 'Love ∩ Good At ∩ Paid For ∩ World Needs',
      description: 'The golden intersection of all 4 dimensions. Where joy, mastery, financial abundance, and global impact unite into a singular life direction.',
      tensionState: 'Complete harmony and effortless flow. Protected by your Anti-Ikigai dealbreaker guardrails.',
      color: 'text-amber-300',
      hexColor: 0xfef08a,
      textColor: '#fef08a',
      badgeBg: 'bg-amber-400/25 text-amber-200 border-amber-400/50 shadow-amber-400/20',
      icon: Sparkles,
      type: 'core',
      tags: [...loveTags.slice(0, 2), ...goodAtTags.slice(0, 2), ...paysTags.slice(0, 2), ...worldNeedsTags.slice(0, 2)]
    }
  }), [loveTags, goodAtTags, paysTags, worldNeedsTags, hateAvoidTags]);

  // Three.js Scene Setup & Raycasting
  useEffect(() => {
    if (viewMode !== '3D' || !mountRef.current) return;

    const container = mountRef.current;
    const width = container.clientWidth || 600;
    const height = container.clientHeight || 450;

    // Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090d16);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 11);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.replaceChildren(renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight1.position.set(5, 10, 7);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x6366f1, 0.8);
    dirLight2.position.set(-5, -5, -5);
    scene.add(dirLight2);

    // Group for all interactive diagram geometry
    const diagramGroup = new THREE.Group();
    scene.add(diagramGroup);

    // Interactive clickable meshes registry for Raycasting
    const interactiveObjects: THREE.Object3D[] = [];

    // Helper: create ring with glowing transparent disk
    const createPillarCircle = (
      regionId: string,
      x: number,
      y: number,
      hexColor: number,
      radius: number = 2.0
    ) => {
      const circleGroup = new THREE.Group();
      circleGroup.position.set(x, y, 0);

      // Torus Ring
      const ringGeo = new THREE.TorusGeometry(radius, 0.045, 16, 100);
      const ringMat = new THREE.MeshStandardMaterial({
        color: hexColor,
        emissive: hexColor,
        emissiveIntensity: 0.6,
        roughness: 0.2,
        metalness: 0.8
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.userData = { regionId };
      circleGroup.add(ringMesh);
      interactiveObjects.push(ringMesh);

      // Transparent Filled Disc
      const diskGeo = new THREE.CircleGeometry(radius - 0.02, 64);
      const diskMat = new THREE.MeshBasicMaterial({
        color: hexColor,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      const diskMesh = new THREE.Mesh(diskGeo, diskMat);
      diskMesh.userData = { regionId };
      circleGroup.add(diskMesh);
      interactiveObjects.push(diskMesh);

      // Outer accent dots around ring
      const dotCount = 8;
      for (let i = 0; i < dotCount; i++) {
        const angle = (i / dotCount) * Math.PI * 2;
        const dotGeo = new THREE.SphereGeometry(0.06, 12, 12);
        const dotMat = new THREE.MeshBasicMaterial({ color: hexColor });
        const dotMesh = new THREE.Mesh(dotGeo, dotMat);
        dotMesh.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0.02);
        circleGroup.add(dotMesh);
      }

      diagramGroup.add(circleGroup);
      return circleGroup;
    };

    // 4 Main Pillar Circles (matching standard Ikigai 4-quadrant Venn)
    const OFFSET = 1.35;
    createPillarCircle('LOVE', 0, OFFSET, 0xf59e0b, 1.9);          // Top: Love (Gold/Yellow)
    createPillarCircle('GOOD_AT', -OFFSET, 0, 0x10b981, 1.9);      // Left: Good At (Emerald/Green)
    createPillarCircle('PAID_FOR', 0, -OFFSET, 0x06b6d4, 1.9);      // Bottom: Paid For (Cyan)
    createPillarCircle('WORLD_NEEDS', OFFSET, 0, 0xf43f5e, 1.9);    // Right: World Needs (Coral/Rose)

    // 4 Intersections Beacons
    const createIntersectionNode = (
      regionId: string,
      x: number,
      y: number,
      hexColor: number
    ) => {
      const nodeGroup = new THREE.Group();
      nodeGroup.position.set(x, y, 0.15);

      const sphereGeo = new THREE.SphereGeometry(0.24, 24, 24);
      const sphereMat = new THREE.MeshStandardMaterial({
        color: hexColor,
        emissive: hexColor,
        emissiveIntensity: 0.8,
        roughness: 0.1,
        metalness: 0.9
      });
      const sphereMesh = new THREE.Mesh(sphereGeo, sphereMat);
      sphereMesh.userData = { regionId };
      nodeGroup.add(sphereMesh);
      interactiveObjects.push(sphereMesh);

      // Pulsing halo ring
      const haloGeo = new THREE.RingGeometry(0.28, 0.35, 32);
      const haloMat = new THREE.MeshBasicMaterial({
        color: hexColor,
        transparent: true,
        opacity: 0.5,
        side: THREE.DoubleSide
      });
      const haloMesh = new THREE.Mesh(haloGeo, haloMat);
      nodeGroup.add(haloMesh);

      diagramGroup.add(nodeGroup);
      return nodeGroup;
    };

    const INTERSECT_POS = 1.05;
    createIntersectionNode('PASSION', -INTERSECT_POS * 0.72, INTERSECT_POS * 0.72, 0x84cc16); // Top-Left
    createIntersectionNode('MISSION', INTERSECT_POS * 0.72, INTERSECT_POS * 0.72, 0xf97316);  // Top-Right
    createIntersectionNode('PROFESSION', -INTERSECT_POS * 0.72, -INTERSECT_POS * 0.72, 0x14b8a6); // Bottom-Left
    createIntersectionNode('VOCATION', INTERSECT_POS * 0.72, -INTERSECT_POS * 0.72, 0xa855f7);   // Bottom-Right

    // Central Nexus Core: IKIGAI
    const coreGroup = new THREE.Group();
    coreGroup.position.set(0, 0, 0.3);

    // Glowing Icosahedron
    const coreGeo = new THREE.IcosahedronGeometry(0.42, 1);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.1,
      roughness: 0.1,
      metalness: 0.95,
      wireframe: false
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreMesh.userData = { regionId: 'IKIGAI' };
    coreGroup.add(coreMesh);
    interactiveObjects.push(coreMesh);

    // Core Outer Wireframe Halo
    const wireCoreGeo = new THREE.IcosahedronGeometry(0.55, 1);
    const wireCoreMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      wireframe: true,
      transparent: true,
      opacity: 0.6
    });
    const wireCoreMesh = new THREE.Mesh(wireCoreGeo, wireCoreMat);
    coreGroup.add(wireCoreMesh);

    diagramGroup.add(coreGroup);

    // The 5th Dimension: Anti-Ikigai Repulsion Shield (Outer Ring)
    const shieldGroup = new THREE.Group();
    const shieldRadius = 3.65;
    const shieldRingGeo = new THREE.TorusGeometry(shieldRadius, 0.05, 16, 120);
    const shieldRingMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xd97706,
      emissiveIntensity: 0.5,
      roughness: 0.3,
      metalness: 0.8
    });
    const shieldMesh = new THREE.Mesh(shieldRingGeo, shieldRingMat);
    shieldMesh.userData = { regionId: 'HATE_AVOID' };
    shieldGroup.add(shieldMesh);
    interactiveObjects.push(shieldMesh);

    // Repulsion Spikes / Orbs along shield
    const spikeCount = 12;
    for (let i = 0; i < spikeCount; i++) {
      const angle = (i / spikeCount) * Math.PI * 2;
      const spikeGeo = new THREE.ConeGeometry(0.08, 0.28, 8);
      const spikeMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b });
      const spikeMesh = new THREE.Mesh(spikeGeo, spikeMat);
      spikeMesh.position.set(Math.cos(angle) * shieldRadius, Math.sin(angle) * shieldRadius, 0);
      spikeMesh.rotation.z = angle - Math.PI / 2;
      shieldGroup.add(spikeMesh);
    }
    diagramGroup.add(shieldGroup);

    // Ambient Particle Field in Background
    const particleCount = 200;
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      particlePositions[i] = (Math.random() - 0.5) * 20;
      particlePositions[i + 1] = (Math.random() - 0.5) * 20;
      particlePositions[i + 2] = (Math.random() - 0.5) * 12 - 2;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0x6366f1,
      size: 0.08,
      transparent: true,
      opacity: 0.5
    });
    const particleSystem = new THREE.Points(particleGeo, particleMat);
    scene.add(particleSystem);

    // Mouse Interaction, Raycasting & Drag Orbit Controls
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2(-999, -999);
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };
    let targetRotationX = 0;
    let targetRotationY = 0;

    const handlePointerDown = (e: PointerEvent) => {
      isDragging = true;
      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (isDragging) {
        const deltaX = e.clientX - previousMousePosition.x;
        const deltaY = e.clientY - previousMousePosition.y;
        targetRotationY += deltaX * 0.008;
        targetRotationX += deltaY * 0.008;
        targetRotationX = Math.max(-0.8, Math.min(0.8, targetRotationX));
        previousMousePosition = { x: e.clientX, y: e.clientY };
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;

      // Click detection
      const rect = container.getBoundingClientRect();
      const clickMouse = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(clickMouse, camera);
      const intersects = raycaster.intersectObjects(interactiveObjects, true);

      if (intersects.length > 0) {
        const targetObj = intersects[0].object;
        const regionId = targetObj.userData?.regionId;
        if (regionId && REGIONS_MAP[regionId]) {
          soundEngine.playPop();
          setSelectedRegion(REGIONS_MAP[regionId]);
          if (REGIONS_MAP[regionId].pillarKey) {
            onSelectPillar(REGIONS_MAP[regionId].pillarKey!);
          }
        }
      }
    };

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      camera.position.z += e.deltaY * 0.005;
      camera.position.z = Math.max(6, Math.min(16, camera.position.z));
    };

    container.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    container.addEventListener('wheel', handleWheel, { passive: false });

    // Animation Loop
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Smooth rotation interpolation
      diagramGroup.rotation.y += (targetRotationY - diagramGroup.rotation.y) * 0.1;
      diagramGroup.rotation.x += (targetRotationX - diagramGroup.rotation.x) * 0.1;

      // Idle auto-rotation
      if (autoRotate && !isDragging) {
        targetRotationY += 0.003;
        diagramGroup.rotation.z = Math.sin(elapsedTime * 0.5) * 0.04;
      }

      // Pulse Central IKIGAI Core
      coreMesh.rotation.y = elapsedTime * 0.8;
      coreMesh.rotation.x = elapsedTime * 0.5;
      wireCoreMesh.rotation.y = -elapsedTime * 0.4;
      const coreScale = 1 + Math.sin(elapsedTime * 3) * 0.06;
      coreMesh.scale.set(coreScale, coreScale, coreScale);

      // Pulse Repulsion Shield
      shieldGroup.rotation.z = -elapsedTime * 0.15;

      // Raycast Hover check
      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(interactiveObjects, true);

      if (intersects.length > 0) {
        container.style.cursor = 'pointer';
        const hoveredObj = intersects[0].object;
        const regionId = hoveredObj.userData?.regionId;
        if (regionId && REGIONS_MAP[regionId]) {
          setHoveredRegion(REGIONS_MAP[regionId]);
        }
      } else {
        container.style.cursor = isDragging ? 'grabbing' : 'grab';
        setHoveredRegion(null);
      }

      renderer.render(scene, camera);
    };

    animate();

    // Resize Observer
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: newWidth, height: newHeight } = entry.contentRect;
        if (newWidth > 0 && newHeight > 0) {
          camera.aspect = newWidth / newHeight;
          camera.updateProjectionMatrix();
          renderer.setSize(newWidth, newHeight);
        }
      }
    });
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      container.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      container.removeEventListener('wheel', handleWheel);
      renderer.dispose();
    };
  }, [viewMode, autoRotate, REGIONS_MAP, onSelectPillar]);

  return (
    <div
      className={`relative w-full rounded-2xl bg-[#090D16] border border-slate-800 overflow-hidden shadow-2xl transition-all duration-300 ${
        isFullscreen ? 'fixed inset-4 z-50 max-w-none h-[calc(100vh-2rem)]' : 'h-[540px]'
      }`}
    >
      {/* Top Diagram Controls HUD */}
      <div className="absolute top-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="flex items-center gap-2 pointer-events-auto">
          {/* View Mode Toggle: 3D Three.js vs 2D Classical Venn */}
          <div className="bg-[#111827]/90 backdrop-blur-md border border-slate-700/80 rounded-xl p-1 flex items-center shadow-lg">
            <button
              onClick={() => {
                soundEngine.playPop();
                setViewMode('3D');
              }}
              className={`px-3 py-1 rounded-lg text-xs font-mono font-bold uppercase transition-all flex items-center gap-1.5 ${
                viewMode === '3D'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>3D Spatial View</span>
            </button>
            <button
              onClick={() => {
                soundEngine.playPop();
                setViewMode('2D');
              }}
              className={`px-3 py-1 rounded-lg text-xs font-mono font-bold uppercase transition-all flex items-center gap-1.5 ${
                viewMode === '2D'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>2D Classical Venn</span>
            </button>
          </div>

          {/* Quick Active Pillar Badge */}
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#111827]/80 backdrop-blur-md border border-slate-800 text-xs font-mono">
            <span className="text-slate-400 uppercase">Focus:</span>
            <span className={`font-bold ${REGIONS_MAP[activePillar]?.color || 'text-indigo-400'}`}>
              {REGIONS_MAP[activePillar]?.name}
            </span>
          </div>
        </div>

        {/* Right Action Icons */}
        <div className="flex items-center gap-1.5 pointer-events-auto">
          {viewMode === '3D' && (
            <button
              onClick={() => setAutoRotate(!autoRotate)}
              title={autoRotate ? 'Pause Rotation' : 'Auto Rotate'}
              className={`p-2 rounded-xl border backdrop-blur-md transition-all ${
                autoRotate
                  ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                  : 'bg-[#111827]/80 border-slate-700 text-slate-400 hover:text-white'
              }`}
            >
              <RotateCcw className={`w-3.5 h-3.5 ${autoRotate ? 'animate-spin-slow' : ''}`} />
            </button>
          )}

          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            className="p-2 rounded-xl bg-[#111827]/80 border border-slate-700 text-slate-300 hover:text-white backdrop-blur-md transition-all"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* 3D Three.js Canvas Container */}
      {viewMode === '3D' && (
        <div
          ref={mountRef}
          className="w-full h-full cursor-grab active:cursor-grabbing select-none"
        />
      )}

      {/* 2D Classical Venn View (Authentic 4-Circle Venn with Intersections) */}
      {viewMode === '2D' && (
        <div className="w-full h-full flex items-center justify-center p-4 overflow-auto">
          <div className="relative w-full max-w-[500px] aspect-square flex items-center justify-center select-none animate-fadeIn">
            {/* Outer Anti-Ikigai Repulsion Ring */}
            <button
              onClick={() => {
                soundEngine.playPop();
                setSelectedRegion(REGIONS_MAP.HATE_AVOID);
                onSelectPillar('HATE_AVOID');
              }}
              className="absolute inset-0 rounded-full border-2 border-dashed border-red-500/40 hover:border-red-400 hover:bg-red-500/5 transition-all flex items-start justify-center pt-2 group cursor-pointer"
            >
              <span className="px-2.5 py-0.5 rounded-full bg-[#111827] border border-red-500/40 text-[10px] font-mono font-bold text-red-400 group-hover:scale-105 transition-transform flex items-center gap-1">
                <Ban className="w-3 h-3" />
                <span>Anti-Ikigai Repulsion Shield ({hateAvoidTags.length} Dealbreakers)</span>
              </span>
            </button>

            {/* SVG Venn Circles */}
            <svg viewBox="0 0 400 400" className="w-full h-full filter drop-shadow-xl">
              <defs>
                <radialGradient id="grad-love" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.15" />
                </radialGradient>
                <radialGradient id="grad-good" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.15" />
                </radialGradient>
                <radialGradient id="grad-paid" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.15" />
                </radialGradient>
                <radialGradient id="grad-world" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.15" />
                </radialGradient>
              </defs>

              {/* 1. LOVE (Top) */}
              <circle
                cx="200"
                cy="140"
                r="100"
                fill="url(#grad-love)"
                stroke="#f59e0b"
                strokeWidth="2.5"
                className="cursor-pointer hover:stroke-white transition-all"
                onClick={() => {
                  soundEngine.playPop();
                  setSelectedRegion(REGIONS_MAP.LOVE);
                  onSelectPillar('LOVE');
                }}
              />

              {/* 2. GOOD AT (Left) */}
              <circle
                cx="140"
                cy="200"
                r="100"
                fill="url(#grad-good)"
                stroke="#10b981"
                strokeWidth="2.5"
                className="cursor-pointer hover:stroke-white transition-all"
                onClick={() => {
                  soundEngine.playPop();
                  setSelectedRegion(REGIONS_MAP.GOOD_AT);
                  onSelectPillar('GOOD_AT');
                }}
              />

              {/* 3. PAID FOR (Bottom) */}
              <circle
                cx="200"
                cy="260"
                r="100"
                fill="url(#grad-paid)"
                stroke="#06b6d4"
                strokeWidth="2.5"
                className="cursor-pointer hover:stroke-white transition-all"
                onClick={() => {
                  soundEngine.playPop();
                  setSelectedRegion(REGIONS_MAP.PAID_FOR);
                  onSelectPillar('PAID_FOR');
                }}
              />

              {/* 4. WORLD NEEDS (Right) */}
              <circle
                cx="260"
                cy="200"
                r="100"
                fill="url(#grad-world)"
                stroke="#f43f5e"
                strokeWidth="2.5"
                className="cursor-pointer hover:stroke-white transition-all"
                onClick={() => {
                  soundEngine.playPop();
                  setSelectedRegion(REGIONS_MAP.WORLD_NEEDS);
                  onSelectPillar('WORLD_NEEDS');
                }}
              />

              {/* Pillar Labels */}
              <text x="200" y="80" textAnchor="middle" fill="#fef08a" fontSize="11" fontWeight="bold" fontFamily="monospace">WHAT YOU LOVE</text>
              <text x="75" y="205" textAnchor="middle" fill="#6ee7b7" fontSize="11" fontWeight="bold" fontFamily="monospace">GOOD AT</text>
              <text x="325" y="205" textAnchor="middle" fill="#fda4af" fontSize="11" fontWeight="bold" fontFamily="monospace">WORLD NEEDS</text>
              <text x="200" y="335" textAnchor="middle" fill="#67e8f9" fontSize="11" fontWeight="bold" fontFamily="monospace">PAID FOR</text>

              {/* Intersections Markers */}
              {/* PASSION (Top-Left) */}
              <circle
                cx="145"
                cy="145"
                r="14"
                fill="#84cc16"
                className="cursor-pointer hover:scale-125 transition-transform"
                onClick={() => {
                  soundEngine.playPop();
                  setSelectedRegion(REGIONS_MAP.PASSION);
                }}
              />
              <text x="145" y="148" textAnchor="middle" fill="#000" fontSize="7.5" fontWeight="bold">PASSION</text>

              {/* MISSION (Top-Right) */}
              <circle
                cx="255"
                cy="145"
                r="14"
                fill="#f97316"
                className="cursor-pointer hover:scale-125 transition-transform"
                onClick={() => {
                  soundEngine.playPop();
                  setSelectedRegion(REGIONS_MAP.MISSION);
                }}
              />
              <text x="255" y="148" textAnchor="middle" fill="#000" fontSize="7.5" fontWeight="bold">MISSION</text>

              {/* PROFESSION (Bottom-Left) */}
              <circle
                cx="145"
                cy="255"
                r="14"
                fill="#14b8a6"
                className="cursor-pointer hover:scale-125 transition-transform"
                onClick={() => {
                  soundEngine.playPop();
                  setSelectedRegion(REGIONS_MAP.PROFESSION);
                }}
              />
              <text x="145" y="258" textAnchor="middle" fill="#000" fontSize="7.5" fontWeight="bold">PROFESSION</text>

              {/* VOCATION (Bottom-Right) */}
              <circle
                cx="255"
                cy="255"
                r="14"
                fill="#a855f7"
                className="cursor-pointer hover:scale-125 transition-transform"
                onClick={() => {
                  soundEngine.playPop();
                  setSelectedRegion(REGIONS_MAP.VOCATION);
                }}
              />
              <text x="255" y="258" textAnchor="middle" fill="#000" fontSize="7.5" fontWeight="bold">VOCATION</text>

              {/* Central IKIGAI Core Button */}
              <circle
                cx="200"
                cy="200"
                r="22"
                fill="#fef08a"
                stroke="#f59e0b"
                strokeWidth="2"
                className="cursor-pointer hover:scale-110 transition-transform filter drop-shadow-md"
                onClick={() => {
                  soundEngine.playVictory();
                  setSelectedRegion(REGIONS_MAP.IKIGAI);
                }}
              />
              <text x="200" y="203" textAnchor="middle" fill="#78350f" fontSize="9" fontWeight="900" fontFamily="sans-serif">IKIGAI</text>
            </svg>
          </div>
        </div>
      )}

      {/* Floating Hover Indicator HUD (Bottom-Left) */}
      {(hoveredRegion || selectedRegion) && (
        <div className="absolute bottom-4 left-4 z-20 max-w-xs bg-[#111827]/95 border border-slate-700/90 rounded-xl p-3.5 backdrop-blur-md shadow-2xl pointer-events-auto animate-fadeIn">
          {(() => {
            const displayItem = selectedRegion || hoveredRegion!;
            const Icon = displayItem.icon;
            return (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Icon className={`w-4 h-4 ${displayItem.color}`} />
                    <span className="text-xs font-mono font-bold text-white uppercase tracking-tight">
                      {displayItem.name}
                    </span>
                  </div>
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${displayItem.badgeBg}`}>
                    {displayItem.tags?.length || 0} Tags
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  {displayItem.subtitle}
                </p>
                <div className="text-[10px] font-mono text-slate-400 flex items-center justify-between pt-1 border-t border-slate-800">
                  <span>{displayItem.formula}</span>
                  {displayItem.pillarKey && (
                    <button
                      onClick={() => {
                        soundEngine.playPop();
                        onSelectPillar(displayItem.pillarKey!);
                      }}
                      className="text-indigo-400 hover:text-indigo-300 font-bold underline"
                    >
                      Filter Pillar →
                    </button>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* Interactive 3D Detailed Inspector Modal / Panel */}
      {selectedRegion && (
        <div className="absolute inset-0 z-40 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
          <div className="relative w-full max-w-lg bg-[#1E293B] border border-slate-700 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl bg-slate-900 border border-slate-800 ${selectedRegion.color}`}>
                  <selectedRegion.icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-widest text-slate-400">
                    {selectedRegion.formula}
                  </div>
                  <h3 className="text-base font-bold text-white uppercase tracking-tight font-sans">
                    {selectedRegion.name}
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setSelectedRegion(null)}
                className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {selectedRegion.description}
            </p>

            {/* Tension State Note (From user's uploaded Ikigai reference diagram!) */}
            {selectedRegion.tensionState && (
              <div className="p-3 rounded-xl bg-[#111827] border border-amber-500/30 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div className="text-xs font-mono text-slate-300">
                  <strong className="text-amber-400 block mb-0.5">Quadrant Balance & Tension:</strong>
                  {selectedRegion.tensionState}
                </div>
              </div>
            )}

            {/* Selected Tags Showcase */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                <span>Active Profile Resonance:</span>
                <span className="font-bold text-white">{selectedRegion.tags.length} Identified</span>
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-1 bg-[#111827] border border-slate-800 rounded-xl">
                {selectedRegion.tags.length > 0 ? (
                  selectedRegion.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className={`text-[11px] font-mono px-2.5 py-1 rounded-lg border flex items-center gap-1 ${selectedRegion.badgeBg}`}
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      <span>{tag}</span>
                    </span>
                  ))
                ) : (
                  <div className="p-3 text-center w-full text-slate-500 text-xs font-mono">
                    No items selected yet. Tap & select tags in this pillar below.
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
              {selectedRegion.pillarKey && (
                <button
                  onClick={() => {
                    soundEngine.playPop();
                    onSelectPillar(selectedRegion.pillarKey!);
                    setSelectedRegion(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold uppercase transition-all"
                >
                  Manage {selectedRegion.name} Tags
                </button>
              )}
              <button
                onClick={() => setSelectedRegion(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono uppercase"
              >
                Close View
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Hint Banner */}
      <div className="absolute bottom-3 right-3 z-10 pointer-events-none hidden md:block text-[10px] font-mono text-slate-500 bg-slate-900/60 px-2 py-1 rounded backdrop-blur-sm">
        💡 Drag to rotate in 3D • Scroll to zoom • Click any sphere/quadrant to inspect
      </div>
    </div>
  );
};
