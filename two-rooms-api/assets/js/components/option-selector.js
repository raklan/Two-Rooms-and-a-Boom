const html = /*html*/`
<form id="option-select-form">
    <fieldset id="option-select-container" class="radio-group"></fieldset>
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
import { ChoiceSelectedEvent, ChoiceListSelectedEvent } from "./events.js";
import { buttonCSS } from "./css-snippets.js";
export class OptionSelector extends ComponentBase{
    static observedAttributes = ['mode'];
    mode = 'single';

    #form = null;
    #options = [];

    MODES = {
      SINGLE: 'single',
      MULTI: 'multi'
    }

    constructor(){
        super(html, css);

        this.shadowRoot.adoptedStyleSheets.push(buttonCSS());
    }

    connectedCallback(){
        this.shadowRoot.getElementById('option-select-form').addEventListener('submit', this.handleOptionSelectFormSubmit);

        this.#form = this.shadowRoot.getElementById('option-select-form');
    }

    disconnectedCallback(){
        this.shadowRoot.getElementById('option-select-form').removeEventListener('submit', this.handleOptionSelectFormSubmit);
    }

    get optionsList(){
      return this.#options;
    }

    set optionsList(list) {
      this.#options = list;

      this.handleOptionsListUpdate();
    }

    attributeChangedCallback(name, oldVal, newVal){        
        let mode = this.getAttribute('mode');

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

        this.parentElement.setAttribute('show', false);        
    }
}

customElements.define('option-selector', OptionSelector)