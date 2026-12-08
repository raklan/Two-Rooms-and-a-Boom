const html = /*html*/`
<div id="select-backdrop">
    <div id="select-container" class="panel frame">
      <h3 id="select-title"></h3>
      <button id="close-icon" class="button">&#x2715;</button>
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
    </div>
</div>
`

const css = /*css*/`
#select-backdrop{
    position: fixed;
    inset: 0;
    display: grid;
    place-items: center;
    z-index: 1000;
    background: rgba(0, 0, 0, 0.75);
}

#select-title {
  font-family: var(--font-body);
}

#close-icon{
  position: absolute;
  top: 5px; 
  right: 8px;
  font-size: 21px;
  cursor: pointer;

  width: unset;
  margin-top: unset;
  padding: 0.3rem 0.5rem;
  letter-spacing: unset;
}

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
import { buttonCSS, borderCSS } from "./css-snippets.js";
export class VotePicker extends ComponentBase{
    static observedAttributes = ['header', 'show'];
    show = false;

    form = null;

    constructor(){
        super(html, css);

        this.shadowRoot.adoptedStyleSheets.push(buttonCSS(), borderCSS())
    }

    connectedCallback(){
        this.shadowRoot.getElementById('vote-form').addEventListener('submit', this.handleVoteFormSubmit);
        this.shadowRoot.getElementById('close-icon').addEventListener('click', this.handleCloseClicked);

        this.form = this.shadowRoot.getElementById('vote-form');
    }

    disconnectedCallback(){
    }

    attributeChangedCallback(name, oldVal, newVal){        
        let title = this.getAttribute('header');
        this.show = this.getAttribute('show') === true.toString();

        this.shadowRoot.getElementById('select-title').innerText = title;

        if(this.show){
            this.shadowRoot.getElementById("select-backdrop").style.visibility = 'visible';
        }else{
            this.shadowRoot.getElementById("select-backdrop").style.visibility = 'hidden';
            if(this.form && this.form.vote.length > 0){
              for(const el of this.form.vote.values()){
                el.checked = false;
              }
            }
        }

    }

    handleVoteFormSubmit = (event) => {
        event.preventDefault();

        let votedYes = this.form['vote'].value == 1;

        this.parentElement.dispatchEvent(new VoteSubmittedEvent(votedYes));

        this.setAttribute('show', false);        
    }

    handleCloseClicked = (event) => {
      event.preventDefault();

      this.setAttribute('show', false);
    }
}

customElements.define('vote-picker', VotePicker)