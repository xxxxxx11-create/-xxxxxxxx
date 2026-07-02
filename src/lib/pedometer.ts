/* ============================================================
   Pedometer engine — implements the well-established dynamic-
   threshold step-detection algorithm (cf. Analog Devices
   AN-2554, "Full-Featured Pedometer Design"):
     1. Magnitude of 3-axis acceleration (orientation-independent)
     2. Low-pass smoothing to remove jitter
     3. Dynamic threshold = (max + min) / 2 over a rolling window
     4. A step = a downward crossing of the threshold
     5. Validate timing (250–2000ms between steps)
     6. Engage only after a few consecutive valid steps (anti-noise)
     7. Classify each step as walk or run by cadence; distance uses
        stride = fraction of body height (walk 0.42×h, run 0.65×h)
   ============================================================ */

export type ActivityKind = "idle" | "walk" | "run";

export type StepStats = {
  steps: number;
  walkSteps: number;
  runSteps: number;
  distance: number; // meters
  calories: number;
  cadence: number; // steps / min (rolling)
  pace: number; // min per km (0 if idle)
  activity: ActivityKind;
  durationMs: number;
};

const STEP_MIN_MS = 250; // fastest realistic cadence (~240 spm)
const STEP_MAX_MS = 2000; // slowest walking cadence (~30 spm)
const ENGAGE_STEPS = 3; // consecutive valid steps before counting engages
const CADENCE_WINDOW = 6; // seconds used to estimate cadence

export class Pedometer {
  private alpha = 0.2; // low-pass coefficient (smaller = smoother)
  private smoothed = 0;

  // rolling window for dynamic threshold
  private winSize: number;
  private winMax = -Infinity;
  private winMin = Infinity;
  private samples = 0;
  private threshold = 9.8; // ~1g

  // crossing state
  private above = true;

  // timing
  private lastStepTs = 0;
  private stepTimes: number[] = [];

  // counts
  private steps = 0;
  private walkSteps = 0;
  private runSteps = 0;
  private pending = 0;
  private engaged = false;

  private heightCm: number;
  private startTs = 0;
  private lastTs = 0;

  onChange?: (s: StepStats) => void;

  constructor(opts?: { heightCm?: number; window?: number }) {
    this.heightCm = opts?.heightCm ?? 170;
    this.winSize = opts?.window ?? 50;
  }

  reset() {
    this.smoothed = 0;
    this.winMax = -Infinity;
    this.winMin = Infinity;
    this.samples = 0;
    this.threshold = 9.8;
    this.above = true;
    this.lastStepTs = 0;
    this.stepTimes = [];
    this.steps = 0;
    this.walkSteps = 0;
    this.runSteps = 0;
    this.pending = 0;
    this.engaged = false;
    this.startTs = 0;
    this.lastTs = 0;
  }

  /** Feed one accelerometer sample. `ts` is epoch milliseconds. */
  feed(ax: number, ay: number, az: number, ts: number) {
    if (!this.startTs) this.startTs = ts;
    this.lastTs = ts;

    const mag = Math.sqrt(ax * ax + ay * ay + az * az);
    if (this.smoothed === 0) this.smoothed = mag;
    else this.smoothed = this.smoothed * (1 - this.alpha) + mag * this.alpha;

    // update rolling extrema
    if (this.smoothed > this.winMax) this.winMax = this.smoothed;
    if (this.smoothed < this.winMin) this.winMin = this.smoothed;
    this.samples++;

    if (this.samples >= this.winSize) {
      // refresh dynamic threshold; relax extrema toward current to avoid lock-in
      if (this.winMax > -Infinity && this.winMin < Infinity) {
        this.threshold = (this.winMax + this.winMin) / 2;
      }
      this.winMax = this.winMax * 0.4 + this.smoothed * 0.6;
      this.winMin = this.winMin * 0.4 + this.smoothed * 0.6;
      this.samples = 0;
    }

    // downward crossing = a step candidate
    const nowAbove = this.smoothed > this.threshold;
    if (this.above && !nowAbove) {
      const dt = ts - this.lastStepTs;
      if (dt >= STEP_MIN_MS && dt <= STEP_MAX_MS) {
        this.pending++;
        if (this.pending >= ENGAGE_STEPS) this.engaged = true;
        if (this.engaged) {
          this.recordStep(ts);
        }
      } else if (dt > STEP_MAX_MS) {
        this.pending = 0;
        this.engaged = false;
      }
    }
    this.above = nowAbove;

    this.onChange?.(this.stats(ts));
  }

  private recordStep(ts: number) {
    this.lastStepTs = ts;
    this.stepTimes.push(ts);
    // prune to the cadence window
    const cutoff = ts - CADENCE_WINDOW * 1000;
    while (this.stepTimes.length && this.stepTimes[0] < cutoff) this.stepTimes.shift();

    this.steps++;
    const cad = this.cadence(ts);
    if (cad >= 135) {
      this.runSteps++;
    } else {
      this.walkSteps++;
    }
  }

  private cadence(ts: number): number {
    if (this.stepTimes.length < 2) return 0;
    const span = (ts - this.stepTimes[0]) / 1000; // seconds
    if (span < 0.5) return 0;
    return Math.round(((this.stepTimes.length - 1) / span) * 60);
  }

  private stride(kind: ActivityKind): number {
    const h = this.heightCm / 100; // meters
    return kind === "run" ? h * 0.65 : h * 0.42;
  }

  private stats(ts: number): StepStats {
    const cad = this.cadence(ts);
    const activity: ActivityKind =
      this.lastStepTs && ts - this.lastStepTs > 3000
        ? "idle"
        : cad >= 135
        ? "run"
        : cad > 0
        ? "walk"
        : "idle";

    const distance = this.walkSteps * this.stride("walk") + this.runSteps * this.stride("run");
    // rough calorie estimates per step
    const calories = this.walkSteps * 0.04 + this.runSteps * 0.1;
    const durationMs = this.startTs ? ts - this.startTs : 0;
    const pace = distance > 30 ? (durationMs / 60000) / (distance / 1000) : 0;

    return {
      steps: this.steps,
      walkSteps: this.walkSteps,
      runSteps: this.runSteps,
      distance,
      calories,
      cadence: cad,
      pace,
      activity,
      durationMs,
    };
  }

  /** Snapshot for committing the session. */
  snapshot(): StepStats {
    return this.stats(this.lastTs || Date.now());
  }
}
