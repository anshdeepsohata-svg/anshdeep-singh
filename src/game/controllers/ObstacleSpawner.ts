import * as THREE from 'three';
import { LANES, TILE_LENGTH, LANE_WIDTH } from '../constants';

export class ObstacleSpawner {
  private scene: THREE.Scene;
  private obstacles: THREE.Object3D[] = [];
  private lastSpawnZ: number = -20;
  private spawnInterval: number = 10; // More frequent spawns

  constructor(scene: THREE.Scene) {
    this.scene = scene;
  }

  update(playerZ: number, speed: number) {
    const deltaTime = 0.016;

    // Spawn new obstacles
    if (playerZ < this.lastSpawnZ + this.spawnInterval) {
      this.spawnObstacle(playerZ);
      this.lastSpawnZ -= this.spawnInterval + Math.random() * 10;
    }

    // Update moving obstacles and remove old ones
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obstacle = this.obstacles[i];
      
      // Handle moving obstacles
      if (obstacle.userData.isMoving) {
        obstacle.position.x += obstacle.userData.moveDir * obstacle.userData.moveSpeed * deltaTime;
        if (Math.abs(obstacle.position.x) > LANES[2]) {
          obstacle.userData.moveDir *= -1;
          obstacle.position.x = Math.sign(obstacle.position.x) * LANES[2];
        }
      }

      if (obstacle.position.z > playerZ + 10) {
        this.scene.remove(obstacle);
        this.obstacles.splice(i, 1);
      }
    }
  }

  private spawnObstacle(playerZ: number) {
    const type = Math.random();
    const lane = Math.floor(Math.random() * 3);
    
    const obstacle = new THREE.Group();
    let yPos = 0;
    let isCoin = false;

    if (type < 0.15) {
      // Police Car (Fast moving)
      const bodyGeo = new THREE.BoxGeometry(2, 0.8, 3);
      const bodyMat = new THREE.MeshStandardMaterial({ color: 0x111111 }); // Black
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      body.position.y = 0.4;
      obstacle.add(body);

      const topGeo = new THREE.BoxGeometry(1.8, 0.6, 1.5);
      const topMat = new THREE.MeshStandardMaterial({ color: 0xffffff }); // White
      const top = new THREE.Mesh(topGeo, topMat);
      top.position.y = 1.1;
      obstacle.add(top);

      // Windows
      const winGeo = new THREE.BoxGeometry(1.82, 0.4, 1.2);
      const winMat = new THREE.MeshStandardMaterial({ color: 0x33ccff, transparent: true, opacity: 0.6 });
      const win = new THREE.Mesh(winGeo, winMat);
      win.position.y = 1.1;
      obstacle.add(win);

      // Wheels
      const wheelGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.2, 16);
      const wheelMat = new THREE.MeshStandardMaterial({ color: 0x222222 });
      const wheelPos = [[-0.9, 0.3, 1], [0.9, 0.3, 1], [-0.9, 0.3, -1], [0.9, 0.3, -1]];
      wheelPos.forEach(pos => {
        const wheel = new THREE.Mesh(wheelGeo, wheelMat);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(pos[0], pos[1], pos[2]);
        obstacle.add(wheel);
      });

      // Sirens
      const sirenGeo = new THREE.BoxGeometry(0.4, 0.2, 0.4);
      const redSiren = new THREE.Mesh(sirenGeo, new THREE.MeshBasicMaterial({ color: 0xff0000 }));
      redSiren.position.set(-0.3, 1.5, 0);
      obstacle.add(redSiren);

      const blueSiren = new THREE.Mesh(sirenGeo, new THREE.MeshBasicMaterial({ color: 0x0000ff }));
      blueSiren.position.set(0.3, 1.5, 0);
      obstacle.add(blueSiren);

      obstacle.userData.isMoving = true;
      obstacle.userData.moveDir = 1;
      obstacle.userData.moveSpeed = 8; // Faster than drone
    } else if (type < 0.3) {
      // Car
      const bodyGeo = new THREE.BoxGeometry(2, 0.8, 3);
      const bodyMat = new THREE.MeshStandardMaterial({ color: 0xff4444 });
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      body.position.y = 0.4;
      obstacle.add(body);

      const topGeo = new THREE.BoxGeometry(1.8, 0.6, 1.5);
      const top = new THREE.Mesh(topGeo, bodyMat);
      top.position.y = 1.1;
      obstacle.add(top);

      // Windows
      const winGeo = new THREE.BoxGeometry(1.82, 0.4, 1.2);
      const winMat = new THREE.MeshStandardMaterial({ color: 0x33ccff, transparent: true, opacity: 0.6 });
      const win = new THREE.Mesh(winGeo, winMat);
      win.position.y = 1.1;
      obstacle.add(win);

      // Wheels
      const wheelGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.2, 16);
      const wheelMat = new THREE.MeshStandardMaterial({ color: 0x222222 });
      const wheelPos = [[-0.9, 0.3, 1], [0.9, 0.3, 1], [-0.9, 0.3, -1], [0.9, 0.3, -1]];
      wheelPos.forEach(pos => {
        const wheel = new THREE.Mesh(wheelGeo, wheelMat);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(pos[0], pos[1], pos[2]);
        obstacle.add(wheel);
      });
    } else if (type < 0.4) {
      // Bus
      const bodyGeo = new THREE.BoxGeometry(2.2, 2.5, 7);
      const bodyMat = new THREE.MeshStandardMaterial({ color: 0x4444ff });
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      body.position.y = 1.25;
      obstacle.add(body);

      // Windows
      const winGeo = new THREE.BoxGeometry(2.22, 0.8, 6);
      const winMat = new THREE.MeshStandardMaterial({ color: 0x33ccff, transparent: true, opacity: 0.6 });
      const win = new THREE.Mesh(winGeo, winMat);
      win.position.set(0, 1.8, 0);
      obstacle.add(win);

      // Wheels
      const wheelGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.3, 16);
      const wheelMat = new THREE.MeshStandardMaterial({ color: 0x222222 });
      const wheelPos = [[-1, 0.4, 2], [1, 0.4, 2], [-1, 0.4, -2], [1, 0.4, -2]];
      wheelPos.forEach(pos => {
        const wheel = new THREE.Mesh(wheelGeo, wheelMat);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(pos[0], pos[1], pos[2]);
        obstacle.add(wheel);
      });
    } else if (type < 0.5) {
      // Truck
      const cabGeo = new THREE.BoxGeometry(2.2, 1.5, 2);
      const cabMat = new THREE.MeshStandardMaterial({ color: 0x44ff44 });
      const cab = new THREE.Mesh(cabGeo, cabMat);
      cab.position.set(0, 0.75, 2.5);
      obstacle.add(cab);

      const trailerGeo = new THREE.BoxGeometry(2.2, 2.5, 5);
      const trailerMat = new THREE.MeshStandardMaterial({ color: 0xcccccc });
      const trailer = new THREE.Mesh(trailerGeo, trailerMat);
      trailer.position.set(0, 1.25, -1);
      obstacle.add(trailer);

      // Wheels
      const wheelGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.3, 16);
      const wheelMat = new THREE.MeshStandardMaterial({ color: 0x222222 });
      const wheelPos = [[-1, 0.4, 2.5], [1, 0.4, 2.5], [-1, 0.4, 0], [1, 0.4, 0], [-1, 0.4, -2.5], [1, 0.4, -2.5]];
      wheelPos.forEach(pos => {
        const wheel = new THREE.Mesh(wheelGeo, wheelMat);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(pos[0], pos[1], pos[2]);
        obstacle.add(wheel);
      });
    } else if (type < 0.55) {
      // Ramp / Wedge (Jump over)
      const rampGeo = new THREE.BoxGeometry(2.5, 1, 2);
      const rampMat = new THREE.MeshStandardMaterial({ color: 0xff8800 });
      const ramp = new THREE.Mesh(rampGeo, rampMat);
      ramp.rotation.x = -Math.PI / 6;
      ramp.position.y = 0.2;
      obstacle.add(ramp);
    } else if (type < 0.75) {
      // Barricade (Slide under)
      const postGeo = new THREE.BoxGeometry(0.2, 3, 0.2);
      const postMat = new THREE.MeshStandardMaterial({ color: 0x333333 });
      
      const leftPost = new THREE.Mesh(postGeo, postMat);
      leftPost.position.set(-1.2, 1.5, 0);
      obstacle.add(leftPost);

      const rightPost = new THREE.Mesh(postGeo, postMat);
      rightPost.position.set(1.2, 1.5, 0);
      obstacle.add(rightPost);

      const barGeo = new THREE.BoxGeometry(2.6, 0.4, 0.4);
      const barMat = new THREE.MeshStandardMaterial({ color: 0xffff00 });
      const bar = new THREE.Mesh(barGeo, barMat);
      bar.position.y = 1.8; // High enough to slide under
      obstacle.add(bar);

      // Warning lights on barricade
      const lightGeo = new THREE.SphereGeometry(0.1, 8, 8);
      const lightMat = new THREE.MeshBasicMaterial({ color: 0xff8800 });
      const lightL = new THREE.Mesh(lightGeo, lightMat);
      lightL.position.set(-1, 2.1, 0);
      obstacle.add(lightL);
      const lightR = new THREE.Mesh(lightGeo, lightMat);
      lightR.position.set(1, 2.1, 0);
      obstacle.add(lightR);
    } else if (type < 0.8) {
      // Drone (Moving obstacle)
      const droneGeo = new THREE.SphereGeometry(0.6, 16, 16);
      const droneMat = new THREE.MeshStandardMaterial({ color: 0xff00ff, emissive: 0xff00ff, emissiveIntensity: 0.5 });
      const drone = new THREE.Mesh(droneGeo, droneMat);
      drone.position.y = 1.2;
      obstacle.add(drone);
      
      // Propellers
      const propGeo = new THREE.BoxGeometry(1.2, 0.05, 0.1);
      const propMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
      const prop = new THREE.Mesh(propGeo, propMat);
      prop.position.y = 0.4;
      drone.add(prop);

      obstacle.userData.isMoving = true;
      obstacle.userData.moveDir = 1;
      obstacle.userData.moveSpeed = 5;
    } else if (type < 0.85) {
      // Narrow Gap (Two buses side-by-side with a gap)
      const busGeo = new THREE.BoxGeometry(2.2, 2.5, 7);
      const busMat = new THREE.MeshStandardMaterial({ color: 0x4444ff });
      
      const leftBus = new THREE.Mesh(busGeo, busMat);
      leftBus.position.set(-LANE_WIDTH * 0.8, 1.25, 0);
      obstacle.add(leftBus);

      const rightBus = new THREE.Mesh(busGeo, busMat);
      rightBus.position.set(LANE_WIDTH * 0.8, 1.25, 0);
      obstacle.add(rightBus);

      // Add details to gap buses
      [leftBus, rightBus].forEach(bus => {
        const winGeo = new THREE.BoxGeometry(2.22, 0.8, 6);
        const winMat = new THREE.MeshStandardMaterial({ color: 0x33ccff, transparent: true, opacity: 0.6 });
        const win = new THREE.Mesh(winGeo, winMat);
        win.position.set(0, 0.55, 0);
        bus.add(win);
      });
      
      obstacle.userData.isNarrowGap = true;
    } else if (type < 0.88) {
      // Speed Boost (Green glowing arrow)
      const arrowGeo = new THREE.ConeGeometry(0.5, 1, 4);
      const arrowMat = new THREE.MeshStandardMaterial({ color: 0x00ff00, emissive: 0x00ff00, emissiveIntensity: 1 });
      const arrow = new THREE.Mesh(arrowGeo, arrowMat);
      arrow.rotation.x = -Math.PI / 2;
      arrow.position.y = 0.1;
      obstacle.add(arrow);
      obstacle.userData.isSpeedBoost = true;
      yPos = 0;
    } else if (type < 0.9) {
      // Shield Power-up (Blue glowing sphere)
      const shieldGeo = new THREE.SphereGeometry(0.5, 16, 16);
      const shieldMat = new THREE.MeshStandardMaterial({ color: 0x0088ff, emissive: 0x0088ff, emissiveIntensity: 1, transparent: true, opacity: 0.7 });
      const shield = new THREE.Mesh(shieldGeo, shieldMat);
      shield.position.y = 1.2;
      obstacle.add(shield);
      obstacle.userData.isShield = true;
      yPos = 1.2;
    } else if (type < 0.92) {
      // Magnet Power-up (Red/White horseshoe-like shape)
      const magnetGroup = new THREE.Group();
      const partGeo = new THREE.BoxGeometry(0.2, 0.6, 0.2);
      const redMat = new THREE.MeshStandardMaterial({ color: 0xff0000 });
      const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
      
      const left = new THREE.Mesh(partGeo, redMat);
      left.position.x = -0.2;
      magnetGroup.add(left);
      
      const right = new THREE.Mesh(partGeo, redMat);
      right.position.x = 0.2;
      magnetGroup.add(right);
      
      const bottom = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.2, 0.2), redMat);
      bottom.position.y = -0.3;
      magnetGroup.add(bottom);
      
      const tipL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), whiteMat);
      tipL.position.set(-0.2, 0.3, 0);
      magnetGroup.add(tipL);
      
      const tipR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), whiteMat);
      tipR.position.set(0.2, 0.3, 0);
      magnetGroup.add(tipR);
      
      magnetGroup.position.y = 1.2;
      obstacle.add(magnetGroup);
      obstacle.userData.isMagnet = true;
      yPos = 1.2;
    } else if (type < 0.94) {
      // Multiplier Power-up (Purple glowing star/octahedron)
      const starGeo = new THREE.OctahedronGeometry(0.5);
      const starMat = new THREE.MeshStandardMaterial({ color: 0xff00ff, emissive: 0xff00ff, emissiveIntensity: 1 });
      const star = new THREE.Mesh(starGeo, starMat);
      star.position.y = 1.2;
      obstacle.add(star);
      obstacle.userData.isMultiplier = true;
      yPos = 1.2;
    } else {
      // Coin Line (Much more common now)
      const coinCount = 3 + Math.floor(Math.random() * 3);
      for (let i = 0; i < coinCount; i++) {
        const geometry = new THREE.CylinderGeometry(0.4, 0.4, 0.1, 16);
        const material = new THREE.MeshStandardMaterial({ color: 0xffd700, emissive: 0xffd700, emissiveIntensity: 0.5 });
        const coin = new THREE.Mesh(geometry, material);
        coin.rotation.x = Math.PI / 2;
        coin.position.set(0, 1.2, -i * 2);
        coin.userData.isCoin = true;
        obstacle.add(coin);
      }
      yPos = 0;
      isCoin = true;
    }

    const xPos = obstacle.userData.isNarrowGap ? 0 : LANES[lane];
    obstacle.position.set(xPos, yPos, this.lastSpawnZ - 30);
    obstacle.traverse(child => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    
    this.obstacles.push(obstacle as any); // Cast for compatibility with existing array type
    this.scene.add(obstacle);
  }

  public getObstacles(): THREE.Object3D[] {
    return this.obstacles;
  }

  checkCollision(
    playerMesh: THREE.Group, 
    isSliding: boolean, 
    onCoinCollect: () => void,
    onSpeedBoost: () => void,
    onShieldCollect: () => void,
    onMagnetCollect: () => void,
    onMultiplierCollect: () => void
  ): boolean {
    const playerBox = new THREE.Box3().setFromObject(playerMesh);
    
    if (isSliding) {
        playerBox.max.y -= 0.5;
    }

    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obstacle = this.obstacles[i];
      const obstacleBox = new THREE.Box3().setFromObject(obstacle);
      
      if (playerBox.intersectsBox(obstacleBox)) {
        if (obstacle.userData.isCoin) {
          this.scene.remove(obstacle);
          this.obstacles.splice(i, 1);
          onCoinCollect();
          continue;
        }

        if (obstacle.userData.isSpeedBoost) {
          this.scene.remove(obstacle);
          this.obstacles.splice(i, 1);
          onSpeedBoost();
          continue;
        }

        if (obstacle.userData.isShield) {
          this.scene.remove(obstacle);
          this.obstacles.splice(i, 1);
          onShieldCollect();
          continue;
        }

        if (obstacle.userData.isMagnet) {
          this.scene.remove(obstacle);
          this.obstacles.splice(i, 1);
          onMagnetCollect();
          continue;
        }

        if (obstacle.userData.isMultiplier) {
          this.scene.remove(obstacle);
          this.obstacles.splice(i, 1);
          onMultiplierCollect();
          continue;
        }

        return true;
      }
    }
    return false;
  }

  reset() {
    this.obstacles.forEach(o => this.scene.remove(o));
    this.obstacles = [];
    this.lastSpawnZ = -20;
  }
}
