import * as THREE from 'three';
import { TILE_LENGTH, TILES_ON_SCREEN, LANE_WIDTH } from '../constants';

export class TileManager {
  private scene: THREE.Scene;
  private tiles: THREE.Group[] = [];
  private nextSpawnZ: number = 0;
  private roadTexture: THREE.CanvasTexture | null = null;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    for (let i = 0; i < TILES_ON_SCREEN; i++) {
      this.spawnTile();
    }
  }

  private spawnTile() {
    const tile = new THREE.Group();
    
    // Highway Road
    const roadGeometry = new THREE.PlaneGeometry(LANE_WIDTH * 4, TILE_LENGTH);
    const roadTex = this.getRoadTexture();
    const roadMaterial = new THREE.MeshStandardMaterial({ 
      map: roadTex,
      emissive: 0x00ffff,
      emissiveMap: roadTex,
      emissiveIntensity: 0.3,
      roughness: 0.7,
      metalness: 0.3
    });
    const road = new THREE.Mesh(roadGeometry, roadMaterial);
    road.rotation.x = -Math.PI / 2;
    road.receiveShadow = true;
    tile.add(road);

    // Lane Markings (Yellow lines)
    const lineGeo = new THREE.PlaneGeometry(0.2, TILE_LENGTH);
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xffcc00 });
    
    const leftLine = new THREE.Mesh(lineGeo, lineMat);
    leftLine.position.set(-LANE_WIDTH * 0.5, 0.01, 0);
    leftLine.rotation.x = -Math.PI / 2;
    tile.add(leftLine);

    const rightLine = new THREE.Mesh(lineGeo, lineMat);
    rightLine.position.set(LANE_WIDTH * 0.5, 0.01, 0);
    rightLine.rotation.x = -Math.PI / 2;
    tile.add(rightLine);

    // Highway Barriers
    const barrierGeo = new THREE.BoxGeometry(0.4, 0.8, TILE_LENGTH);
    const barrierMat = new THREE.MeshStandardMaterial({ color: 0x888888 });
    
    const leftBarrier = new THREE.Mesh(barrierGeo, barrierMat);
    leftBarrier.position.set(-LANE_WIDTH * 2.1, 0.4, 0);
    tile.add(leftBarrier);

    const rightBarrier = new THREE.Mesh(barrierGeo, barrierMat);
    rightBarrier.position.set(LANE_WIDTH * 2.1, 0.4, 0);
    tile.add(rightBarrier);

    // Sidewalk Curbs
    const curbGeo = new THREE.BoxGeometry(0.2, 0.2, TILE_LENGTH);
    const curbMat = new THREE.MeshStandardMaterial({ color: 0xaaaaaa });
    
    const leftCurb = new THREE.Mesh(curbGeo, curbMat);
    leftCurb.position.set(-LANE_WIDTH * 2.3, 0.1, 0);
    tile.add(leftCurb);

    const rightCurb = new THREE.Mesh(curbGeo, curbMat);
    rightCurb.position.set(LANE_WIDTH * 2.3, 0.1, 0);
    tile.add(rightCurb);

    // Grass/Shoulder
    const grassGeo = new THREE.PlaneGeometry(50, TILE_LENGTH);
    const grassMat = new THREE.MeshStandardMaterial({ color: 0x3d5a3d });
    
    const leftGrass = new THREE.Mesh(grassGeo, grassMat);
    leftGrass.position.set(-27, -0.05, 0);
    leftGrass.rotation.x = -Math.PI / 2;
    tile.add(leftGrass);

    const rightGrass = new THREE.Mesh(grassGeo, grassMat);
    rightGrass.position.set(27, -0.05, 0);
    rightGrass.rotation.x = -Math.PI / 2;
    tile.add(rightGrass);

    // Trees
    for (let i = 0; i < 4; i++) {
      this.addTree(tile, -10 - Math.random() * 20, (Math.random() - 0.5) * TILE_LENGTH);
      this.addTree(tile, 10 + Math.random() * 20, (Math.random() - 0.5) * TILE_LENGTH);
    }

    // Street Lamps
    this.addStreetLamp(tile, -LANE_WIDTH * 2.3, -TILE_LENGTH * 0.4);
    this.addStreetLamp(tile, LANE_WIDTH * 2.3, TILE_LENGTH * 0.4);

    // Traffic Signs
    if (Math.random() > 0.7) {
      this.addTrafficSign(tile, LANE_WIDTH * 2.5, (Math.random() - 0.5) * TILE_LENGTH);
    }

    // Distant Skyline (Daytime)
    this.addSkyline(tile);

    tile.position.z = this.nextSpawnZ;
    this.nextSpawnZ -= TILE_LENGTH;
    
    this.tiles.push(tile);
    this.scene.add(tile);
  }

  private getRoadTexture(): THREE.CanvasTexture {
    if (this.roadTexture) return this.roadTexture;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // Base Asphalt
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, 512, 512);

    // Noise/Grain for realism
    for (let i = 0; i < 15000; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const size = Math.random() * 1.5;
      const opacity = Math.random() * 0.15;
      ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
      ctx.fillRect(x, y, size, size);
    }

    // Subtle road variations / wear
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 25; i++) {
      ctx.beginPath();
      ctx.moveTo(Math.random() * 512, Math.random() * 512);
      ctx.lineTo(Math.random() * 512, Math.random() * 512);
      ctx.stroke();
    }

    // Oil spills / dark patches
    for (let i = 0; i < 5; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const radius = 10 + Math.random() * 30;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0.4)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Neon Emissive Edges
    ctx.strokeStyle = '#00ffff'; // Cyan neon
    ctx.lineWidth = 12;
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#00ffff';
    
    // Left neon strip
    ctx.beginPath();
    ctx.moveTo(15, 0);
    ctx.lineTo(15, 512);
    ctx.stroke();

    // Right neon strip
    ctx.beginPath();
    ctx.moveTo(497, 0);
    ctx.lineTo(497, 512);
    ctx.stroke();

    // Subtle center glow
    const gradient = ctx.createLinearGradient(0, 0, 512, 0);
    gradient.addColorStop(0, 'rgba(0, 255, 255, 0)');
    gradient.addColorStop(0.5, 'rgba(0, 255, 255, 0.05)');
    gradient.addColorStop(1, 'rgba(0, 255, 255, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 512, 512);

    this.roadTexture = new THREE.CanvasTexture(canvas);
    this.roadTexture.wrapS = THREE.RepeatWrapping;
    this.roadTexture.wrapT = THREE.RepeatWrapping;
    this.roadTexture.anisotropy = 16;
    return this.roadTexture;
  }

  private addTree(tile: THREE.Group, x: number, z: number) {
    const tree = new THREE.Group();
    
    // Trunk
    const trunkGeo = new THREE.CylinderGeometry(0.2, 0.3, 2, 8);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4d2902 });
    const trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.position.y = 1;
    trunk.castShadow = true;
    tree.add(trunk);

    // Foliage
    const foliageGeo = new THREE.ConeGeometry(1.2, 3, 8);
    const foliageMat = new THREE.MeshStandardMaterial({ color: 0x2d4c2d });
    const foliage = new THREE.Mesh(foliageGeo, foliageMat);
    foliage.position.y = 3;
    foliage.castShadow = true;
    tree.add(foliage);

    tree.position.set(x, 0, z);
    tile.add(tree);
  }

  private addStreetLamp(tile: THREE.Group, x: number, z: number) {
    const lamp = new THREE.Group();
    
    // Pole
    const poleGeo = new THREE.CylinderGeometry(0.1, 0.15, 6, 8);
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.8 });
    const pole = new THREE.Mesh(poleGeo, poleMat);
    pole.position.y = 3;
    lamp.add(pole);

    // Arm
    const armGeo = new THREE.BoxGeometry(1.5, 0.1, 0.1);
    const arm = new THREE.Mesh(armGeo, poleMat);
    arm.position.set(x > 0 ? -0.7 : 0.7, 6, 0);
    lamp.add(arm);

    // Light head
    const headGeo = new THREE.BoxGeometry(0.6, 0.2, 0.4);
    const head = new THREE.Mesh(headGeo, poleMat);
    head.position.set(x > 0 ? -1.4 : 1.4, 6, 0);
    lamp.add(head);

    // Light bulb (emissive)
    const bulbGeo = new THREE.PlaneGeometry(0.4, 0.3);
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffffaa });
    const bulb = new THREE.Mesh(bulbGeo, bulbMat);
    bulb.rotation.x = Math.PI / 2;
    bulb.position.set(x > 0 ? -1.4 : 1.4, 5.89, 0);
    lamp.add(bulb);

    lamp.position.set(x, 0, z);
    tile.add(lamp);
  }

  private addTrafficSign(tile: THREE.Group, x: number, z: number) {
    const sign = new THREE.Group();
    
    // Post
    const postGeo = new THREE.CylinderGeometry(0.05, 0.05, 4, 8);
    const postMat = new THREE.MeshStandardMaterial({ color: 0x555555 });
    const post = new THREE.Mesh(postGeo, postMat);
    post.position.y = 2;
    sign.add(post);

    // Sign board
    const boardGeo = new THREE.BoxGeometry(0.8, 0.8, 0.05);
    const boardMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
    const board = new THREE.Mesh(boardGeo, boardMat);
    board.position.y = 3.5;
    sign.add(board);

    // Sign symbol (simple circle)
    const symbolGeo = new THREE.CircleGeometry(0.3, 16);
    const symbolMat = new THREE.MeshBasicMaterial({ color: 0xff0000 });
    const symbol = new THREE.Mesh(symbolGeo, symbolMat);
    symbol.position.set(0, 3.5, 0.03);
    sign.add(symbol);

    sign.position.set(x, 0, z);
    tile.add(sign);
  }

  private addSkyline(tile: THREE.Group) {
    const distance = 200;
    const leftSkyline = new THREE.Group();
    leftSkyline.position.set(-distance, 0, 0);
    tile.add(leftSkyline);

    const rightSkyline = new THREE.Group();
    rightSkyline.position.set(distance, 0, 0);
    tile.add(rightSkyline);

    const buildingCount = 10;
    for (let i = 0; i < buildingCount; i++) {
      const h = 40 + Math.random() * 80;
      const w = 10 + Math.random() * 15;
      const d = 10 + Math.random() * 15;
      const z = (Math.random() - 0.5) * TILE_LENGTH;
      
      const geo = new THREE.BoxGeometry(w, h, d);
      const mat = new THREE.MeshStandardMaterial({ 
        color: new THREE.Color().setHSL(Math.random(), 0.2, 0.2),
        roughness: 0.5
      });
      
      const bLeft = new THREE.Mesh(geo, mat);
      bLeft.position.set(0, h/2, z);
      this.addWindows(bLeft, w, h, d);
      leftSkyline.add(bLeft);

      const bRight = new THREE.Mesh(geo, mat);
      bRight.position.set(0, h/2, z);
      this.addWindows(bRight, w, h, d);
      rightSkyline.add(bRight);
    }
  }

  private addWindows(building: THREE.Mesh, w: number, h: number, d: number) {
    const windowGeo = new THREE.PlaneGeometry(0.4, 0.4);
    const windowMat = new THREE.MeshBasicMaterial({ color: 0xffffaa });
    
    for (let y = 1; y < h - 1; y += 2) {
      for (let z = -d/2 + 1; z < d/2 - 1; z += 2) {
        if (Math.random() > 0.3) {
          const win = new THREE.Mesh(windowGeo, windowMat);
          const isLeft = building.position.x < 0;
          win.position.set(isLeft ? w/2 + 0.01 : -w/2 - 0.01, y - h/2, z);
          win.rotation.y = isLeft ? Math.PI / 2 : -Math.PI / 2;
          building.add(win);
        }
      }
    }
  }

  update(playerZ: number) {
    if (this.tiles[0].position.z > playerZ + TILE_LENGTH) {
      const oldTile = this.tiles.shift()!;
      this.scene.remove(oldTile);
      this.spawnTile();
    }
  }

  reset() {
    this.tiles.forEach(t => this.scene.remove(t));
    this.tiles = [];
    this.nextSpawnZ = 0;
    for (let i = 0; i < TILES_ON_SCREEN; i++) {
      this.spawnTile();
    }
  }
}
