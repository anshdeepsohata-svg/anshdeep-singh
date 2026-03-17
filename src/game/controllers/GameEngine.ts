import * as THREE from 'three';
import { PlayerController } from './PlayerController';
import { TileManager } from './TileManager';
import { ObstacleSpawner } from './ObstacleSpawner';
import { GameState } from '../constants';
import { soundManager } from '../services/SoundManager';

export class GameEngine {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private player: PlayerController;
  private tileManager: TileManager;
  private obstacleSpawner: ObstacleSpawner;
  
  public state: GameState = GameState.START;
  private onGameOver: (score: number) => void;

  constructor(container: HTMLElement, onGameOver: (score: number) => void) {
    this.onGameOver = onGameOver;
    
    // Scene setup
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x87ceeb); // Sky blue
    this.scene.fog = new THREE.Fog(0x87ceeb, 20, 150);

    this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.camera.position.set(0, 5, 8);
    this.camera.lookAt(0, 0, -5);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    container.appendChild(this.renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5); // Slightly dimmer ambient for better contrast
    this.scene.add(ambientLight);

    // The Sun (Directional Light)
    const sunLight = new THREE.DirectionalLight(0xffffff, 1.5); // Brighter sun
    sunLight.position.set(30, 50, 20);
    sunLight.castShadow = true;
    
    // Optimize shadow map
    sunLight.shadow.camera.left = -40;
    sunLight.shadow.camera.right = 40;
    sunLight.shadow.camera.top = 40;
    sunLight.shadow.camera.bottom = -40;
    sunLight.shadow.camera.far = 200;
    sunLight.shadow.mapSize.width = 4096; // Higher res shadows
    sunLight.shadow.mapSize.height = 4096;
    
    this.scene.add(sunLight);

    // Hemispherical light for better sky/ground contrast
    const hemiLight = new THREE.HemisphereLight(0x87ceeb, 0x3d5a3d, 0.4);
    this.scene.add(hemiLight);

    // Visual Sun
    const sunGeometry = new THREE.SphereGeometry(8, 32, 32);
    const sunMaterial = new THREE.MeshBasicMaterial({ color: 0xffffcc });
    const sunMesh = new THREE.Mesh(sunGeometry, sunMaterial);
    sunMesh.position.set(60, 80, -150);
    this.scene.add(sunMesh);

    // Game objects
    this.player = new PlayerController();
    this.scene.add(this.player.mesh);

    this.tileManager = new TileManager(this.scene);
    this.obstacleSpawner = new ObstacleSpawner(this.scene);

    // Input
    window.addEventListener('keydown', this.handleInput.bind(this));
    window.addEventListener('resize', this.onWindowResize.bind(this));

    this.animate();
  }

  private handleInput(e: KeyboardEvent) {
    if (this.state !== GameState.PLAYING) return;

    switch (e.key) {
      case 'ArrowLeft':
      case 'a':
        this.player.moveLeft();
        break;
      case 'ArrowRight':
      case 'd':
        this.player.moveRight();
        break;
      case 'ArrowUp':
      case 'w':
      case ' ':
        this.player.jump();
        break;
      case 'ArrowDown':
      case 's':
        this.player.slide();
        break;
    }
  }

  private onWindowResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  public start() {
    this.state = GameState.PLAYING;
    this.player.reset();
    this.tileManager.reset();
    this.obstacleSpawner.reset();
  }

  private animate() {
    requestAnimationFrame(this.animate.bind(this));

    const deltaTime = 0.016; // Approx 60fps

    if (this.state === GameState.PLAYING) {
      this.player.update(deltaTime);
      this.tileManager.update(this.player.mesh.position.z);
      this.obstacleSpawner.update(this.player.mesh.position.z, this.player.speed);

      // Constant forward movement
      this.player.mesh.position.z -= this.player.speed * deltaTime;

      // Magnet Logic: Pull nearby coins
      if (this.player.magnetTimer > 0) {
        const magnetRadius = 15;
        const pullStrength = 30;
        const obstacles = this.obstacleSpawner.getObstacles();
        
        for (const obstacle of obstacles) {
          if (obstacle.userData.isCoin) {
            const dist = obstacle.position.distanceTo(this.player.mesh.position);
            if (dist < magnetRadius) {
              const dir = new THREE.Vector3().subVectors(this.player.mesh.position, obstacle.position).normalize();
              obstacle.position.add(dir.multiplyScalar(pullStrength * deltaTime));
            }
          }
        }
      }
      
      // Camera follow
      this.camera.position.z = this.player.mesh.position.z + 8;
      this.camera.position.x = this.player.mesh.position.x * 0.5;

      // Collision check
      if (this.obstacleSpawner.checkCollision(
        this.player.mesh, 
        this.player.isSliding, 
        () => {
          let coinValue = 100;
          if (this.player.multiplierTimer > 0) coinValue *= 2;
          this.player.score += coinValue;
          soundManager.playCoin();
        },
        () => {
          this.player.boostTimer = 3; // 3 seconds boost
          soundManager.playBoost();
        },
        () => {
          this.player.isShielded = true;
          this.player.shieldTimer = 10; // 10 seconds shield
          soundManager.playPowerUp();
        },
        () => {
          this.player.magnetTimer = 10; // 10 seconds magnet
          soundManager.playMagnet();
        },
        () => {
          this.player.multiplierTimer = 10; // 10 seconds multiplier
          soundManager.playMultiplier();
        }
      )) {
        if (this.player.isShielded) {
          // Invincible while shielded
        } else {
          this.state = GameState.GAME_OVER;
          soundManager.playCollision();
          this.onGameOver(Math.floor(this.player.distance + this.player.score));
        }
      }
    }

    this.renderer.render(this.scene, this.camera);
  }

  public getScore(): number {
    return Math.floor(this.player.distance + this.player.score);
  }

  public getPowerUps() {
    return {
      shield: this.player.shieldTimer,
      magnet: this.player.magnetTimer,
      multiplier: this.player.multiplierTimer,
      boost: this.player.boostTimer
    };
  }
}
