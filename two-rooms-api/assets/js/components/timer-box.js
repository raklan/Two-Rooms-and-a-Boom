const html = /*html*/`
<div class="timer-container">
  <svg class="timer-svg" viewBox="0 0 100 100">
    <!-- Background circle -->
    <circle class="timer-path-elapsed" cx="50" cy="50" r="45"></circle>
    <!-- Animated countdown path -->
    <circle id="timer-path-alert" class="timer-path-alert" cx="50" cy="50" r="45"></circle>
  </svg>
  <span id="timer-label" class="timer-label">
    <span id="round">Round 1</span>
    <br/>
    <span id="time-left">0:00</span>
  </span>
</div>
`

const css = /*css*/`
.timer-container {
  position: relative;
  width: 400px;
  height: 400px;
}

.timer-svg {
  transform: rotate(90deg) scaleX(-1); /* Flips SVG to count clockwise */
}

.timer-path-elapsed {
  stroke-width: 7px;
  stroke: #e6e6e6;
  fill: none;
}

.timer-path-alert {
  stroke-width: 7px;
  stroke-linecap: butt;
  fill: none;
  transition: stroke var(--transition-speed) cubic-bezier(0.83, 0.08, 1, 1);
}

.timer-label #round{
  font-size: 3rem;
  text-decoration: underline;
}

.timer-label {
  position: absolute;
  top: 45%;
  left: 50%;
  text-align: center;
  transform: translate(-50%, -50%);
  font-size: 6rem;
  font-family: sans-serif;
  color: var(--color-gold);
}
`

import { ComponentBase } from "./component-base.js";

export class TimerBox extends ComponentBase {
  static observedAttributes = ['round', 'round-length'];

  constructor() {
    super(html, css);

    this.round = 0;
    this.roundLength = 0;
    this.requestedFrame = null;
  }

  connectedCallback() {

  }

  disconnectedCallback() {

  }

  attributeChangedCallback(name, oldVal, newVal) {
    let newRound = this.getAttribute('round');
    this.roundLength = this.getAttribute('round-length');

    this.shadowRoot.getElementById("round").innerText = `Round ${newRound}`

    if (this.round !== newRound) {
      this.round = newRound;
    }
  }

  formatTime(time) {
    if(time <= 0){
      return "0:00"
    }

    const minutes = Math.floor(time / 60);
    let seconds = time % 60;
    if (seconds < 10) {
      seconds = `0${seconds}`
    };
    return `${minutes}:${seconds}`;
  }

  resetTimer = () => {
    this.stopTimer();
    const path = this.shadowRoot.getElementById("timer-path-alert");

    path.style.setProperty("--transition-speed", `0s`)
    path.setAttribute("stroke", "var(--color-gold)")
    path.setAttribute("stroke-dasharray", "283")    
  }

  startTimer = () => {
    const label = this.shadowRoot.getElementById("time-left");
    const path = this.shadowRoot.getElementById("timer-path-alert");
    const roundLengthMs = this.roundLength * 1000;

    path.style.setProperty("--transition-speed", `${Math.max(this.roundLength - 10, 10)}s`);
    path.setAttribute('stroke', 'red');

    const startTime = performance.now();

    const timerFrame = (now) => {
      const elapsed = Math.min(now - startTime, roundLengthMs);

      const fraction = 1 - elapsed / roundLengthMs;
      const circumference = 2 * Math.PI * 45;
      path.setAttribute('stroke-dasharray', `${(fraction * circumference).toFixed(2)} ${circumference}`);

      const timeLeft = Math.ceil((roundLengthMs - elapsed) / 1000);
      label.innerText = this.formatTime(timeLeft)
      
      if(elapsed < roundLengthMs){
        this.requestedFrame = requestAnimationFrame(timerFrame);
      }else{
        this.requestedFrame = null;
      }
    };

    this.requestedFrame = requestAnimationFrame(timerFrame);
  }

  stopTimer(){
    if(this.requestedFrame !== null){
      cancelAnimationFrame(this.requestedFrame);
      this.requestedFrame = null;
    }
  }
}

customElements.define('timer-box', TimerBox)