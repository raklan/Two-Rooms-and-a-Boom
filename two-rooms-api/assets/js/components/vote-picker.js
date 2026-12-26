const html = /*html*/`
<form id="vote-form">
    <fieldset id="vote-container" class="radio-group">
      <input id="vote-yes" class="radio-input" type="radio" name="vote" value="1" />
      <label class="radio-label" for="vote-yes">
        <span class="radio-inner-circle"></span>
        <span>Yes</span>
      </label>
      <input id="vote-no" class="radio-input" type="radio" name="vote" value="0" />
      <label class="radio-label" for="vote-no">
        <span class="radio-inner-circle"></span>
        <span>No</span>
      </label>
      <button class="button">Submit</button>
    </fieldset>
</form>
`

const css = /*css*/`
fieldset{
  border: unset;
}

.radio-group {
  display: flex;
  flex-direction: column;
}

.radio-label {
  display: flex;
  align-items: center;
  padding: 0.5em;
  margin-bottom: 0.5em;
  border: 1px solid var(--color-cream);
  color: var(--color-gold-bright);
  border-radius: 4px;
  transition: background-color 0.2s, border-color 0.2s;
  cursor: pointer;
}

.radio-input {
  position: absolute;
  opacity: 0;
}

.radio-input:checked + .radio-label {
  border-color: var(--color-gold);
}

.radio-input:focus + .radio-label {
  outline: 2px solid var(--color-gold);
}

.radio-inner-circle {
  display: inline-block;
  width: 1em;
  height: 1em;
  border: 2px solid #888;
  border-radius: 50%;
  margin-right: 0.5em;
  transition: border-color 0.2s;
  position: relative;
}

.radio-label:hover .radio-inner-circle {
  border-color: #555;
}

.radio-input:checked + .radio-label .radio-inner-circle {
  border-color: var(--color-gold);
}

.radio-input:checked + .radio-label .radio-inner-circle::after {
  content: '';
  display: block;
  width: 0.5em;
  height: 0.5em;
  background-color: var(--color-gold);
  border-radius: 50%;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}
`


import { ComponentBase } from "./component-base.js";
import { VoteSubmittedEvent } from "./events.js";
import { buttonCSS } from "./css-snippets.js";
export class VotePicker extends ComponentBase{
    form = null;

    constructor(){
        super(html, css);    

        this.shadowRoot.adoptedStyleSheets.push(buttonCSS());
    }

    connectedCallback(){
        this.shadowRoot.getElementById('vote-form').addEventListener('submit', this.handleVoteFormSubmit);

        this.form = this.shadowRoot.getElementById('vote-form');
    }

    disconnectedCallback(){
        this.shadowRoot.getElementById('vote-form').removeEventListener('submit', this.handleVoteFormSubmit);
    }

    handleVoteFormSubmit = (event) => {
        event.preventDefault();

        let votedYes = this.form['vote'].value == 1;

        this.dispatchEvent(new VoteSubmittedEvent(votedYes));

        this.parentElement.setAttribute('show', false);        
    }
}

customElements.define('vote-picker', VotePicker)