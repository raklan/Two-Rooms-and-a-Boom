const html = /*html*/`
<div>
    <p id="role-text"></p>
    <img id="role-card" src=""/>
</div>
`

const css = /*css*/`
#card-backdrop {
    position: fixed;
    inset: 0;
    display: grid;
    place-items: center;
    z-index: 1000;
    background: rgba(0, 0, 0, 0.75);
}

#card-header, #role-text{
    text-align: center;
}

#close{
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

#role-card{
    display: block;
    max-width: 100%;
    max-height: 50vh;
    width: auto;
    height: auto;
    margin: 0 auto;
}

@media (max-width: 1000px) {
    #role-card {
        width: 100%;
        height: auto;
        max-height: 70vh;
        object-fit: contain;   /* no stretching if the height cap kicks in */
    }
}
`

import { ComponentBase } from "./component-base.js";
import { borderCSS, buttonCSS } from "./css-snippets.js";
export class CardView extends ComponentBase{
    static observedAttributes = ['team', 'role']

    team = '';
    role = '';
    show = false;
    header = '';

    constructor(){
        super(html, css);

        this.shadowRoot.adoptedStyleSheets.push(borderCSS(), buttonCSS())
    }

    connectedCallback(){
        this.team = this.getAttribute("team");
        this.role = this.getAttribute("role");
    }

    diconnectedCallback(){

    }

    attributeChangedCallback(name, oldVal, newVal){
        this.team = this.getAttribute("team");
        this.role = this.getAttribute("role");
        
        let newSrc = `/assets/images/cards/${this.team}/${this.role}.PNG`
        this.shadowRoot.getElementById("role-card").setAttribute("src", newSrc);

        if(this.team?.length > 0 && this.role?.length > 0){
            this.shadowRoot.getElementById('role-card').style.display = ''
        }else{
            this.shadowRoot.getElementById('role-card').style.display = 'none'
        }

        this.shadowRoot.getElementById('role-text').innerHTML = `<b>Team</b>: <em>${this.team || 'Unknown'}</em> | <b>Role</b>: <em>${this.role || 'Unknown'}</em>`
    }
}

customElements.define('card-view', CardView)