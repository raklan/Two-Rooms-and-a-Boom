const html = /*html*/`
<div id="popup-backdrop">
    <div id="popup-container" class="panel frame">
        <h3 id="popup-title"></h3>
        <button id="popup-close" class="button">&#x2715;</button>
        <slot name="popup-content"></slot>
    </div>
</div>
`


const css = /*css*/`
#popup-backdrop{
    position: fixed;
    inset: 0;
    display: grid;
    place-items: center;
    z-index: 1000;
    background: rgba(0, 0, 0, 0.75);
}

#popup-close{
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

#popup-title{
    text-align: center;
}

#popup-container {
    box-sizing: border-box;
    max-height: 90vh;
}

@media(max-width: 1000px){
    #popup-container {
        box-sizing: border-box;
        width: 90vw;
        max-height: 90vh;
    }

    #popup-close{
        padding: 0.5rem 1.1rem;
    }
}
`

import { ComponentBase } from "./component-base.js";
import { borderCSS, buttonCSS } from "./css-snippets.js";
export class Popup extends ComponentBase {
    static observedAttributes = ['header', 'show', 'allow-close'];
    allowClosing = true;

    constructor(){
        super(html, css);

        this.shadowRoot.adoptedStyleSheets.push(borderCSS(), buttonCSS());
    }

    connectedCallback(){
        this.shadowRoot.getElementById('popup-backdrop').addEventListener('click', this.handleCloseClicked);
    }

    disconnectedCallback(){
        this.shadowRoot.getElementById('popup-backdrop').removeEventListener('click', this.handleCloseClicked);
    }

    attributeChangedCallback(name, oldVal, newVal){
        switch(name){
            case 'header':
                this.shadowRoot.getElementById('popup-title').innerText = newVal;
                break;
            case 'show':
                this.shadowRoot.getElementById('popup-backdrop').style.visibility = newVal == true.toString() ? 'visible' : 'hidden'
                break;
            case 'allow-close':
                this.shadowRoot.getElementById('popup-close').style.visibility = newVal == true.toString() ? 'inherit' : 'hidden'
                this.allowClosing = newVal == true.toString();
                break;
        }
    }

    handleCloseClicked = (event) => {
        if(this.allowClosing && ['popup-close', 'popup-backdrop'].includes(event.target.id)){
            this.setAttribute('show', false);
        }
    }
}

customElements.define('pop-up', Popup)