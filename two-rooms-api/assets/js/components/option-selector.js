const html = /*html*/`
<div id="select-backdrop">
    <div id="select-container" class="panel frame">
      <h3 id="select-title"></h3>
      <button id="close-icon" class="button">&#x2715;</button>
      <form id="option-select-form">
          <fieldset id="option-select-container" class="radio-group"></fieldset>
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
import { ChoiceSelectedEvent, ChoiceListSelectedEvent } from "./events.js";
import { buttonCSS, borderCSS } from "./css-snippets.js";
export class OptionSelector extends ComponentBase{
    static observedAttributes = ['header', 'show', 'mode'];
    show = false;
    mode = 'single';

    #form = null;
    #options = [];

    MODES = {
      SINGLE: 'single',
      MULTI: 'multi'
    }

    constructor(){
        super(html, css);

        this.shadowRoot.adoptedStyleSheets.push(buttonCSS(), borderCSS())
    }

    connectedCallback(){
        this.shadowRoot.getElementById('option-select-form').addEventListener('submit', this.handleOptionSelectFormSubmit);
        this.shadowRoot.getElementById('close-icon').addEventListener('click', this.handleCloseClicked);

        this.#form = this.shadowRoot.getElementById('option-select-form');
    }

    disconnectedCallback(){
    }

    get optionsList(){
      return this.#options;
    }

    set optionsList(list) {
      this.#options = list;

      this.handleOptionsListUpdate();
    }

    attributeChangedCallback(name, oldVal, newVal){        
        let title = this.getAttribute('header');
        this.show = this.getAttribute('show') === true.toString();
        let mode = this.getAttribute('mode');

        this.shadowRoot.getElementById('select-title').innerText = title;

        if(this.show){
            this.shadowRoot.getElementById("select-backdrop").style.visibility = 'visible';
        }else{
            this.shadowRoot.getElementById("select-backdrop").style.visibility = 'hidden';
        }

        if(mode === this.MODES.MULTI){
          this.mode = this.MODES.MULTI;                            
        }else{
          this.mode = this.MODES.SINGLE;          
        }
        this.handleOptionsListUpdate();
    }

    handleOptionsListUpdate(){
        let container = this.shadowRoot.getElementById("option-select-container");
        container.replaceChildren();
        for(let choice of this.#options){
            let input = document.createElement('input');
            if(this.mode === this.MODES.MULTI){
              input.type = 'checkbox';
            }else{
              input.type = 'radio';
            }
            input.id = `choice-${choice.id}`;
            input.name = 'choice';
            input.value = choice.id;
            input.classList.add('radio-input');
            
            let label = document.createElement('label');
            label.setAttribute('for', input.id);
            label.classList.add('radio-label');

            let innerCircle = document.createElement('span');
            innerCircle.classList.add('radio-inner-circle');
            label.appendChild(innerCircle);
            
            let text = document.createElement('span');
            text.innerText = choice.name;
            label.appendChild(text);
            
            container.appendChild(input);
            container.appendChild(label);
        }
        let button = document.createElement('button');
        button.innerText = 'Submit';
        button.classList.add('button');    
        container.appendChild(button);
    }

    handleOptionSelectFormSubmit = (event) => {
        event.preventDefault();

        if(this.mode === this.MODES.MULTI){
          let selectedChoices = [];
          for(const el of this.#form.choice.values()){
            if(el.checked){
              selectedChoices.push(this.#options.find(p => p.id == el.value))
            }
          }
          this.dispatchEvent(new ChoiceListSelectedEvent(selectedChoices));
        }else{
          let selectedId = this.#form['choice'].value;        
          let selected = this.#options.find(p => p.id == selectedId);
          this.dispatchEvent(new ChoiceSelectedEvent(selected));
        }

        this.setAttribute('show', false);        
    }

    handleCloseClicked = (event) => {
      event.preventDefault();

      this.setAttribute('show', false);
    }
}

customElements.define('option-selector', OptionSelector)