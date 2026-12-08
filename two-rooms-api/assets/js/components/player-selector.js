const html = /*html*/`
<div id="select-backdrop">
    <div id="select-container" class="panel frame">
      <h3 id="select-title"></h3>
      <button id="close-icon" class="button">&#x2715;</button>
      <form id="player-select-form">
          <fieldset id="player-select-container" class="radio-group"></fieldset>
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
import { PlayerListUpdateEvent, PlayerSelectedEvent, PlayerListSelectedEvent } from "./events.js";
import { buttonCSS, borderCSS } from "./css-snippets.js";
export class PlayerSelector extends ComponentBase{
    static observedAttributes = ['header', 'show', 'mode'];
    playerList = [];
    show = false;
    mode = 'single';

    form = null;

    MODES = {
      SINGLE: 'single',
      MULTI: 'multi'
    }

    constructor(){
        super(html, css);

        this.shadowRoot.adoptedStyleSheets.push(buttonCSS(), borderCSS())
    }

    connectedCallback(){
        this.shadowRoot.getElementById('player-select-form').addEventListener('submit', this.handlePlayerSelectFormSubmit);
        this.shadowRoot.getElementById('close-icon').addEventListener('click', this.handleCloseClicked);

        this.form = this.shadowRoot.getElementById('player-select-form');

        this.addEventListener(PlayerListUpdateEvent.EVENT_NAME, this.handlePlayerListUpdate);        

        this.dispatchEvent(new PlayerListUpdateEvent([{name: 'ryan', id: 1}, {name: 'ryan2', id: 2}, {name: 'ryan3', id: 3}]))

    }

    disconnectedCallback(){
        this.removeEventListener(PlayerListUpdateEvent.EVENT_NAME, this.handlePlayerListUpdate);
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
            if(this.form && this.form.player.length > 0){
              for(const el of this.form.player.values()){
                el.checked = false;
              }
            }
        }

        if(mode === this.MODES.MULTI){
          this.mode = this.MODES.MULTI;                            
        }else{
          this.mode = this.MODES.SINGLE;          
        }
        this.dispatchEvent(new PlayerListUpdateEvent(this.playerList))
    }

    handlePlayerListUpdate = (event) => {
        this.playerList = event.newPlayerList;

        let container = this.shadowRoot.getElementById("player-select-container");
        container.replaceChildren();
        for(let player of this.playerList){
            let input = document.createElement('input');
            if(this.mode === this.MODES.MULTI){
              input.type = 'checkbox';
            }else{
              input.type = 'radio';
            }
            input.id = `player-${player.id}`;
            input.name = 'player';
            input.value = player.id;
            input.classList.add('radio-input');
            
            let label = document.createElement('label');
            label.setAttribute('for', input.id);
            label.classList.add('radio-label');

            let innerCircle = document.createElement('span');
            innerCircle.classList.add('radio-inner-circle');
            label.appendChild(innerCircle);
            
            let text = document.createElement('span');
            text.innerText = player.name;
            label.appendChild(text);
            
            container.appendChild(input);
            container.appendChild(label);
        }
        let button = document.createElement('button');
        button.innerText = 'Submit';
        button.classList.add('button');    
        container.appendChild(button);
    }

    handlePlayerSelectFormSubmit = (event) => {
        event.preventDefault();

        if(this.mode === this.MODES.MULTI){
          let selectedPlayers = [];
          for(const el of this.form.player.values()){
            if(el.checked){
              selectedPlayers.push(this.playerList.find(p => p.id == el.value))
            }
          }
          this.parentElement.dispatchEvent(new PlayerListSelectedEvent(selectedPlayers));
        }else{
          let selectedId = this.form['player'].value;        
          let player = this.playerList.find(p => p.id == selectedId);
          this.parentElement.dispatchEvent(new PlayerSelectedEvent(player));
        }

        this.setAttribute('show', false);        
    }

    handleCloseClicked = (event) => {
      event.preventDefault();

      this.setAttribute('show', false);
    }
}

customElements.define('player-selector', PlayerSelector)