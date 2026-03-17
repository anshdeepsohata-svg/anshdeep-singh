import * as THREE from 'three';
import { LANE_WIDTH, LANES, INITIAL_SPEED, SPEED_INCREMENT, MAX_SPEED, JUMP_FORCE, GRAVITY } from '../constants';
import { soundManager } from '../services/SoundManager';

export class PlayerController {
  public mesh: THREE.Group;
  public currentLane: number = 1; // 0: Left, 1: Center, 2: Right
  public targetX: number = 0;
  public speed: number = INITIAL_SPEED;
  public yVelocity: number = 0;
  public isJumping: boolean = false;
  public isSliding: boolean = false;
  public slideTimer: number = 0;
  public isShielded: boolean = false;
  public shieldTimer: number = 0;
  public magnetTimer: number = 0;
  public multiplierTimer: number = 0;
  public boostTimer: number = 0;
  public score: number = 0;
  public distance: number = 0;

  private torso: THREE.Mesh;
  private head: THREE.Mesh;
  private leftLeg: THREE.Mesh;
  private rightLeg: THREE.Mesh;
  private leftArm: THREE.Mesh;
  private rightArm: THREE.Mesh;
  private shieldMesh: THREE.Mesh;
  private magnetMesh: THREE.Mesh;
  private multiplierMesh: THREE.Mesh;
  private runTime: number = 0;

  constructor() {
    this.mesh = new THREE.Group();
    
    // Torso (Hoodie)
    const torsoGeometry = new THREE.BoxGeometry(0.6, 0.75, 0.35);
    const torsoMaterial = new THREE.MeshStandardMaterial({ color: 0xef4444 }); // Red hoodie
    this.torso = new THREE.Mesh(torsoGeometry, torsoMaterial);
    this.torso.position.y = 1.05;
    this.torso.castShadow = true;
    this.mesh.add(this.torso);

    // Hoodie Hood
    const hoodGeo = new THREE.BoxGeometry(0.5, 0.4, 0.4);
    const hood = new THREE.Mesh(hoodGeo, torsoMaterial);
    hood.position.y = 0.4;
    this.torso.add(hood);

    // Head
    const headGeometry = new THREE.BoxGeometry(0.4, 0.4, 0.4);
    const headMaterial = new THREE.MeshStandardMaterial({ color: 0xffdbac }); // Skin tone
    this.head = new THREE.Mesh(headGeometry, headMaterial);
    this.head.position.y = 1.6;
    this.head.castShadow = true;
    this.mesh.add(this.head);

    // Eyes
    const eyeGeo = new THREE.BoxGeometry(0.08, 0.08, 0.05);
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x000000 });
    
    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.1, 0.05, 0.2);
    this.head.add(leftEye);

    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.position.set(0.1, 0.05, 0.2);
    this.head.add(rightEye);

    // Mask/Mouth area
    const maskGeo = new THREE.BoxGeometry(0.3, 0.15, 0.1);
    const maskMat = new THREE.MeshStandardMaterial({ color: 0x333333 });
    const mask = new THREE.Mesh(maskGeo, maskMat);
    mask.position.set(0, -0.1, 0.18);
    this.head.add(mask);

    // Cap
    const capGeo = new THREE.BoxGeometry(0.42, 0.1, 0.42);
    const capMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
    const cap = new THREE.Mesh(capGeo, capMat);
    cap.position.y = 0.22;
    this.head.add(cap);

    const brimGeo = new THREE.BoxGeometry(0.42, 0.02, 0.3);
    const brim = new THREE.Mesh(brimGeo, capMat);
    brim.position.set(0, 0.18, 0.2);
    this.head.add(brim);

    // Legs (Jeans)
    const legGeometry = new THREE.BoxGeometry(0.25, 0.7, 0.25);
    const legMaterial = new THREE.MeshStandardMaterial({ color: 0x1e3a8a }); // Blue jeans
    
    this.leftLeg = new THREE.Mesh(legGeometry, legMaterial);
    this.leftLeg.position.set(-0.15, 0.35, 0);
    this.leftLeg.castShadow = true;
    this.mesh.add(this.leftLeg);

    this.rightLeg = new THREE.Mesh(legGeometry, legMaterial);
    this.rightLeg.position.set(0.15, 0.35, 0);
    this.rightLeg.castShadow = true;
    this.mesh.add(this.rightLeg);

    // Shoes
    const shoeGeo = new THREE.BoxGeometry(0.28, 0.15, 0.4);
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
    
    const leftShoe = new THREE.Mesh(shoeGeo, shoeMat);
    leftShoe.position.set(0, -0.3, 0.05);
    this.leftLeg.add(leftShoe);

    const rightShoe = new THREE.Mesh(shoeGeo, shoeMat);
    rightShoe.position.set(0, -0.3, 0.05);
    this.rightLeg.add(rightShoe);

    // Arms
    const armGeometry = new THREE.BoxGeometry(0.15, 0.6, 0.15);
    const armMaterial = new THREE.MeshStandardMaterial({ color: 0xffdbac });
    
    this.leftArm = new THREE.Mesh(armGeometry, armMaterial);
    this.leftArm.position.set(-0.4, 1.1, 0);
    this.leftArm.castShadow = true;
    this.mesh.add(this.leftArm);

    this.rightArm = new THREE.Mesh(armGeometry, armMaterial);
    this.rightArm.position.set(0.4, 1.1, 0);
    this.rightArm.castShadow = true;
    this.mesh.add(this.rightArm);

    // Shield Visual
    const shieldGeo = new THREE.SphereGeometry(1.2, 32, 32);
    const shieldMat = new THREE.MeshStandardMaterial({ 
      color: 0x0088ff, 
      transparent: true, 
      opacity: 0.3, 
      emissive: 0x0088ff, 
      emissiveIntensity: 0.5 
    });
    this.shieldMesh = new THREE.Mesh(shieldGeo, shieldMat);
    this.shieldMesh.position.y = 1;
    this.shieldMesh.visible = false;
    this.mesh.add(this.shieldMesh);

    // Magnet Visual
    const magnetGeo = new THREE.TorusGeometry(0.8, 0.05, 16, 32);
    const magnetMat = new THREE.MeshStandardMaterial({ color: 0xff0000, emissive: 0xff0000, emissiveIntensity: 0.5 });
    this.magnetMesh = new THREE.Mesh(magnetGeo, magnetMat);
    this.magnetMesh.rotation.x = Math.PI / 2;
    this.magnetMesh.position.y = 0.1;
    this.magnetMesh.visible = false;
    this.mesh.add(this.magnetMesh);

    // Multiplier Visual
    const multGeo = new THREE.SphereGeometry(1.1, 32, 32);
    const multMat = new THREE.MeshStandardMaterial({ color: 0xff00ff, transparent: true, opacity: 0.2, emissive: 0xff00ff, emissiveIntensity: 0.3 });
    this.multiplierMesh = new THREE.Mesh(multGeo, multMat);
    this.multiplierMesh.position.y = 1;
    this.multiplierMesh.visible = false;
    this.mesh.add(this.multiplierMesh);
  }

  update(deltaTime: number) {
    // Forward movement
    let currentSpeed = this.speed;
    if (this.boostTimer > 0) {
      currentSpeed *= 1.5;
      this.boostTimer -= deltaTime;
    }
    this.distance += currentSpeed * deltaTime;
    this.speed = Math.min(MAX_SPEED, this.speed + SPEED_INCREMENT * deltaTime);

    // Shield logic
    if (this.shieldTimer > 0) {
      this.shieldTimer -= deltaTime;
      this.shieldMesh.visible = true;
      this.shieldMesh.rotation.y += deltaTime * 5;
      if (this.shieldTimer <= 0) {
        this.isShielded = false;
        this.shieldMesh.visible = false;
      }
    }

    // Magnet logic
    if (this.magnetTimer > 0) {
      this.magnetTimer -= deltaTime;
      this.magnetMesh.visible = true;
      this.magnetMesh.rotation.z += deltaTime * 10;
      if (this.magnetTimer <= 0) {
        this.magnetMesh.visible = false;
      }
    }

    // Multiplier logic
    if (this.multiplierTimer > 0) {
      this.multiplierTimer -= deltaTime;
      this.multiplierMesh.visible = true;
      this.multiplierMesh.rotation.y -= deltaTime * 3;
      if (this.multiplierTimer <= 0) {
        this.multiplierMesh.visible = false;
      }
    }

    // Smooth lane transition
    this.targetX = LANES[this.currentLane];
    this.mesh.position.x += (this.targetX - this.mesh.position.x) * 15 * deltaTime;

    // Jump logic
    if (this.isJumping) {
      this.yVelocity -= GRAVITY * deltaTime;
      this.mesh.position.y += this.yVelocity * deltaTime;

      if (this.mesh.position.y <= 0) {
        this.mesh.position.y = 0;
        this.isJumping = false;
        this.yVelocity = 0;
      }
    }

    // Slide logic
    if (this.isSliding) {
      this.slideTimer -= deltaTime;
      if (this.slideTimer <= 0) {
        this.isSliding = false;
        this.mesh.scale.y = 1;
        this.mesh.position.y = 0;
      }
    }

    this.animate(deltaTime);
  }

  private animate(deltaTime: number) {
    this.runTime += deltaTime * this.speed * 0.8;

    if (this.isJumping) {
      // Jump animation: legs tucked, arms out
      this.leftLeg.rotation.x = -Math.PI / 4;
      this.rightLeg.rotation.x = -Math.PI / 4;
      this.leftArm.rotation.x = Math.PI / 4;
      this.rightArm.rotation.x = Math.PI / 4;
      this.torso.rotation.x = -Math.PI / 8;
      this.head.rotation.x = Math.PI / 8;
    } else if (this.isSliding) {
      // Slide animation: legs forward, leaning back
      this.leftLeg.rotation.x = -Math.PI / 2;
      this.rightLeg.rotation.x = -Math.PI / 2;
      this.leftArm.rotation.x = -Math.PI / 4;
      this.rightArm.rotation.x = -Math.PI / 4;
      this.torso.rotation.x = Math.PI / 4;
      this.head.rotation.x = -Math.PI / 8;
    } else {
      // Run animation: swinging legs and arms
      const swing = Math.sin(this.runTime) * 0.8;
      this.leftLeg.rotation.x = swing;
      this.rightLeg.rotation.x = -swing;
      this.leftArm.rotation.x = -swing;
      this.rightArm.rotation.x = swing;
      
      // Slight torso bob and tilt
      this.torso.position.y = 1.05 + Math.abs(Math.cos(this.runTime)) * 0.05;
      this.torso.rotation.x = Math.sin(this.runTime * 2) * 0.05;
      this.head.position.y = 1.6 + Math.abs(Math.cos(this.runTime)) * 0.07;
      
      // Reset rotations that might have been changed by jump/slide
      this.leftLeg.rotation.z = 0;
      this.rightLeg.rotation.z = 0;
    }
  }

  moveLeft() {
    if (this.currentLane > 0) this.currentLane--;
  }

  moveRight() {
    if (this.currentLane < 2) this.currentLane++;
  }

  jump() {
    if (!this.isJumping && !this.isSliding) {
      this.isJumping = true;
      this.yVelocity = JUMP_FORCE;
      soundManager.playJump();
    }
  }

  slide() {
    if (!this.isJumping && !this.isSliding) {
      this.isSliding = true;
      this.slideTimer = 0.8;
      this.mesh.scale.y = 0.5;
      this.mesh.position.y = -0.375; // Adjust for scale
      soundManager.playSlide();
    }
  }

  reset() {
    this.currentLane = 1;
    this.mesh.position.set(0, 0, 0);
    this.speed = INITIAL_SPEED;
    this.distance = 0;
    this.score = 0;
    this.isJumping = false;
    this.isSliding = false;
    this.isShielded = false;
    this.shieldTimer = 0;
    this.magnetTimer = 0;
    this.multiplierTimer = 0;
    this.boostTimer = 0;
    this.shieldMesh.visible = false;
    this.magnetMesh.visible = false;
    this.multiplierMesh.visible = false;
    this.mesh.scale.y = 1;
  }
}
