const html = /*html*/`
<div id="card-backdrop">
    <div id="card-container" class="panel frame">
        <button id="close" class="button">&#x2715;</button>
        <h3 id="card-header">Your Role</h3>
        <p id="role-text"></p>
        <div>
            <img id="role-card" src=""/>
        </div>
    </div>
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
    width: 100%;
    height: 100%;
}

@media(max-width: 1000px){
    #card-container{
        max-width: 85%;
        font-size: 48px;
    }

    #close{
        font-size: 72px;
        top: 40px;
        right: 40px;
        padding: 0.9rem 1.8rem;
    }
}
`

import { ComponentBase } from "./component-base.js";
import { borderCSS, buttonCSS } from "./css-snippets.js";
export class CardView extends ComponentBase{
    static observedAttributes = ['team', 'role', 'show', 'header']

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
        this.show = this.getAttribute("show") === true.toString();
        this.header = this.getAttribute('header');

        this.shadowRoot.getElementById("close").addEventListener("click", this.close)
        this.shadowRoot.getElementById("card-backdrop").addEventListener("click", this.close)
    }

    diconnectedCallback(){

    }

    attributeChangedCallback(name, oldVal, newVal){
        this.team = this.getAttribute("team");
        this.role = this.getAttribute("role");
        this.show = this.getAttribute("show") === true.toString();
        this.header = this.getAttribute('header');

        if(this.show){
            let newSrc = `/assets/images/cards/${this.team}/${this.role}.PNG`
            this.shadowRoot.getElementById("role-card").setAttribute("src", newSrc);
            this.shadowRoot.getElementById("card-backdrop").style.visibility = '';
        }else{
            this.shadowRoot.getElementById("card-backdrop").style.visibility = 'hidden';
        }

        if(this.team?.length > 0 && this.role?.length > 0){
            this.shadowRoot.getElementById('role-card').style.display = ''
        }else{
            this.shadowRoot.getElementById('role-card').style.display = 'none'
        }

        this.shadowRoot.getElementById('card-header').innerText = this.header;
        this.shadowRoot.getElementById('role-text').innerHTML = `<b>Team</b>: <em>${this.team || 'Unknown'}</em> | <b>Role</b>: <em>${this.role || 'Unknown'}</em>`
    }

    close = (event) =>{
        if(['close', 'card-backdrop'].includes(event.target.id)){
            this.setAttribute("show", false);
        }
    }
}

customElements.define('card-view', CardView)