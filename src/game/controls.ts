export interface MovementInput {
  x: number;
  z: number;
}

export class Controls {
  private keys = new Set<string>();
  private pointerId: number | null = null;
  private joystickOrigin = { x: 0, y: 0 };
  private joystickVector = { x: 0, y: 0 };
  private readonly maxRadius = 42;

  constructor(private joystick: HTMLElement, private stick: HTMLElement) {
    window.addEventListener('keydown', (event) => this.keys.add(event.key.toLowerCase()));
    window.addEventListener('keyup', (event) => this.keys.delete(event.key.toLowerCase()));
    window.addEventListener('blur', () => this.keys.clear());

    joystick.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);
  }

  getMovement(): MovementInput {
    const keyboardX = (this.keys.has('d') || this.keys.has('arrowright') ? 1 : 0)
      - (this.keys.has('a') || this.keys.has('arrowleft') ? 1 : 0);
    const keyboardZ = (this.keys.has('w') || this.keys.has('arrowup') ? 1 : 0)
      - (this.keys.has('s') || this.keys.has('arrowdown') ? 1 : 0);

    const x = keyboardX || this.joystickVector.x;
    const z = keyboardZ || this.joystickVector.y;
    const length = Math.hypot(x, z);
    return length > 1 ? { x: x / length, z: z / length } : { x, z };
  }

  private onPointerDown = (event: PointerEvent): void => {
    this.pointerId = event.pointerId;
    const rect = this.joystick.getBoundingClientRect();
    this.joystickOrigin = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    this.joystick.setPointerCapture?.(event.pointerId);
    this.updateStick(event.clientX, event.clientY);
  };

  private onPointerMove = (event: PointerEvent): void => {
    if (event.pointerId === this.pointerId) this.updateStick(event.clientX, event.clientY);
  };

  private onPointerUp = (event: PointerEvent): void => {
    if (event.pointerId !== this.pointerId) return;
    this.pointerId = null;
    this.joystickVector = { x: 0, y: 0 };
    this.stick.style.transform = 'translate(-50%, -50%)';
  };

  private updateStick(clientX: number, clientY: number): void {
    const dx = clientX - this.joystickOrigin.x;
    const dy = clientY - this.joystickOrigin.y;
    const distance = Math.hypot(dx, dy);
    const scale = distance > this.maxRadius ? this.maxRadius / distance : 1;
    const x = dx * scale;
    const y = dy * scale;
    this.joystickVector = { x: x / this.maxRadius, y: -y / this.maxRadius };
    this.stick.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`;
  }
}
