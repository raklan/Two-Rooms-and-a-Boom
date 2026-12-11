const html = /*html*/`
<div id="view-container" style="width: 100%; height: 100%">
    <div id="gameplay">    
        <div id="screen-left">
            <div id="leader-controls">
                <button id="nominate-leader" class="button" style="display: none">Nominate a Room Leader</button>
                <button id="abdicate-leadership" class="button" style="display: none">Abdicate Leadership</button>
                <button id="usurp-leadership" class="button" style="display: none">Usurp Leader</button>
            </div>
        </div>
        <div id="screen-center">
            <div id="room-info" style="text-align: center">
                <h3 id="room-number"></h3>
                <h4 id="room-leader">No Room Leader</h4>
            </div>
            <div id="timer-container">
                <timer-box id="round-timer"></timer-box>
                <button id="start-round" class="button">Start Next Round</button>
            </div>
            <div id="my-info" style="align-self: flex-end">
                <button id="show-card" class="button">See my Card</button>
            </div>
        </div>
        <div id="screen-right">
            <div id="share-controls">
                <button id="card-share" class="button">Card Share</button>
                <button id="color-share" class="button">Color Share</button>
            </div>
        </div> 
    </div>       
    <div id="gameover-alert">
        <div style="border: 1px solid var(--color-gold); text-align: center; background-color: black; padding: 15px">
            <div id="victory">Your team won!</div>
            <a href="/" style="color: var(--color-gold)">Next</a>
        </div>
    </div>
    <card-view id="card-view" team="blue" role="player" show="false" header="Your Role"></card-view>
    <card-view id="shared-card" show="false"></card-view>
    <player-selector id="player-selector" show="false"></player-selector>
    <vote-picker id="vote-picker" show="false"></vote-picker>
</div>
`;

const css = /*css*/`
#gameover-alert{
    color: var(--color-gold);
    background-color: rgba(0,0,0,0.75);
    position: fixed;
    z-index: 1000;
    inset: 0;
    display: grid;
    place-items: center;
    visibility: hidden;
}

#timer-container{
    display: flex;
    flex-direction: column;
    align-items: center;
}

#gameplay{
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    height: 100%;
}

#screen-left{

}

#screen-right{

}

#screen-center{
    display: grid;
}
`;

import { ComponentBase } from "./component-base.js";
import { CardView } from "./card-view.js";
import { TimerBox } from "./timer-box.js";
import { PlayerSelector } from './player-selector.js';
import { VotePicker } from "./vote-picker.js";
import { PlayerListUpdateEvent, PlayerSelectedEvent, VoteSubmittedEvent } from "./events.js";
import { buttonCSS, borderCSS } from './css-snippets.js'
export class GameplayView extends ComponentBase{
    constructor(){
        super(html, css);

        this.shadowRoot.adoptedStyleSheets.push(buttonCSS(), borderCSS());

        this.playerId = null;
        this.isHost = false;
        this.player = null;
        this.roomPlayers = [];
        this.roomLeader = null;

        this.playerSelectorHandler = this.playerSelectorDefault;        
        this.votePickerHandler = this.votePickerDefault;
    }

    connectedCallback(){
        ws.addEventListener('message', this.handleWsMessage);
        ws.addEventListener('error', this.handleWsError);

        this.shadowRoot.getElementById("start-round").onclick = this.startNextRound;
        this.shadowRoot.getElementById("show-card").onclick = this.showCard;
        this.shadowRoot.getElementById('card-share').onclick = this.openCardShare;
        this.shadowRoot.getElementById('color-share').onclick = this.openColorShare;
        this.shadowRoot.getElementById('nominate-leader').onclick = this.openLeaderNomination;
        this.shadowRoot.getElementById('abdicate-leadership').onclick = this.openAbdication;
        this.shadowRoot.getElementById('usurp-leadership').onclick = this.openUsurption;

        this.addEventListener(PlayerSelectedEvent.EVENT_NAME, (event) => {this.playerSelectorHandler(event)});
        this.addEventListener(VoteSubmittedEvent.EVENT_NAME, (event) => {this.votePickerHandler(event)});

        this.childComponents = {
            timerBox: this.shadowRoot.getElementById('round-timer'),
            cardView: this.shadowRoot.getElementById('card-view'),
            sharedCard: this.shadowRoot.getElementById('shared-card'),
            playerSelector: this.shadowRoot.getElementById('player-selector'),
            votePicker: this.shadowRoot.getElementById('vote-picker')
        }
    }

    disconnectedCallback(){
        ws.removeEventListener('message', this.handleWsMessage);
        ws.removeEventListener('error', this.handleWsError);
    }

    handleWsMessage = (wsMsg) => {
        var message = JSON.parse(wsMsg.data);

        switch(message.type){
            case 'LobbyInfo':
                this.handleLobbyInfo(message.data);
                break;
            case 'GameInfo':
                this.handleGameInfo(message.data);
                break;
            case 'RoundStart':
                this.handleRoundStart(message.data);
                break;
            case 'NewLeader':
                this.handleNewLeader(message.data);
                break;
            case 'PendingAbdication':
                this.handlePendingAbdication(message.data);
                break;
            case 'AbdicationRejected':
                this.handleAbdicationRejected(message.data);
                break;
            case 'PendingUsurption':
                this.handlePendingUsurption(message.data);
                break;
            case 'UsurptionFailed':
                this.handleUsurptionFailed(message.data);
                break;
            case 'PendingCardShare':
                this.handlePendingCardShare(message.data);
                break;
            case 'SharedCard':
                this.handleCardShareAccepted(message.data);
                break;
            case 'CardShareRejected':
                this.handleCardShareRejected(message.data);
                break;
            case 'RoundEnd':
                this.handleRoundEnd(message.data);                
                break;
            case 'HostageExchangeComplete':
                this.handleHostageExchangeComplete(message.data);
                break;
            case 'GameOver':
                this.handleGameOver(message.data);
                break;
            default:
                console.error("Could not handle webSocket message of type", message.type)
                break;
        }
    }

    handleWsError = (wsMsg) => {
        console.error('An error occurred with the WebSocket', wsMsg)
        showNotification('Something went wrong trying to establish a connection to the Lobby. Ensure you have the right Room Code and the Name you chose isn\'t taken and try again. If the issue persists, feel free to reach out to me on the Github repository. Sorry about that!', 'Error')
    }

    // #region Message Handlers
    handleLobbyInfo(data){
        if(!(this.playerId?.length > 0)){
            this.playerId = data.playerId;
            this.isHost = data.playerId === data.lobbyInfo.host.id;
        }
    }

    handleGameInfo(gameInfo){
        this.player = gameInfo.player;

        this.roomPlayers = gameInfo.occupants.filter(el => el.id !== this.player.id);

        this.childComponents.cardView.setAttribute('team', this.player.team);
        this.childComponents.cardView.setAttribute('role', this.player.role);

        this.shadowRoot.getElementById('room-number').innerText = `Room ${this.player.room}`;

        if(this.isHost){
            this.shadowRoot.getElementById("start-round").style.visibility = '';
        }else{
            this.shadowRoot.getElementById("start-round").style.visibility = 'hidden';
        }
    }

    handleRoundStart(roundData){
        console.log('round starting', roundData);
        this.childComponents.timerBox.resetTimer();
        
        this.player.room = roundData.room;
        this.roomPlayers = roundData.roomOccupants.filter(el => el.id !== this.player.id);
        
        this.childComponents.timerBox.setAttribute("round-length", roundData.roundLength);
        this.childComponents.timerBox.setAttribute("round", roundData.roundNumber);
        
        this.shadowRoot.getElementById("start-round").style.visibility = 'hidden';
        this.shadowRoot.getElementById('room-number').innerText = `Room ${this.player.room}`;
        
        this.shadowRoot.getElementById("nominate-leader").style.display = '';
        this.shadowRoot.getElementById('abdicate-leadership').style.display = 'none';
        this.shadowRoot.getElementById('usurp-leadership').style.display = 'none';
        
        showNotification(`Round ${roundData.roundNumber} has started!`, 'Round Started')
        
        this.childComponents.timerBox.startTimer();
    }

    handleNewLeader(newLeader){
        this.roomLeader = newLeader.newLeaderName;
        this.shadowRoot.getElementById('room-leader').innerText = `Current Room Leader: ${this.roomLeader}`;
        showNotification(`Player '${this.roomLeader}' is now the Leader of your Room!`, "New Leader");

        this.shadowRoot.getElementById("nominate-leader").style.display = 'none';
        if(this.roomLeader === this.player.name){
            this.player.isRoomLeader = true;
            this.shadowRoot.getElementById('abdicate-leadership').style.display = '';
        }else{
            this.player.isRoomLeader = false;
            this.shadowRoot.getElementById('usurp-leadership').style.display = '';
        }
    }

    handlePendingAbdication(pendingAbdication){
        this.childComponents.votePicker.setAttribute('header', `Player '${pendingAbdication.from}' would like to abdicate Room Leadership to you. Accept?`);
        this.childComponents.votePicker.setAttribute('show', true);
        this.votePickerHandler = this.submitAbdicationResponse;
    }

    handleAbdicationRejected(messageData){
        showNotification('Your Abdication request was rejected', 'Abdication Rejected');
    }

    handlePendingUsurption(pendingUsurption){
        this.childComponents.votePicker.setAttribute('header', `Player '${pendingUsurption.usurperName}' is attempting to usurp the current Room Leader ('${this.roomLeader}') and suggests player '${pendingUsurption.newLeaderName}' instead. Vote Yes or No.`);
        this.childComponents.votePicker.setAttribute('show', true);
        this.votePickerHandler = this.submitUsurptionVote;
    }

    handleUsurptionFailed(messageData){
        showNotification('The Usurption attempt has failed!', 'Usurption Failed');
    }

    handlePendingCardShare(pendingShare){
        this.childComponents.votePicker.setAttribute('header', `Player '${pendingShare.fromName}' has requested to exchange ${pendingShare.fullShare ? 'full Card information (both Team and Role)' : 'team information'} with you. Accept?`);
        this.childComponents.votePicker.setAttribute('show', true);
        this.votePickerHandler = this.submitCardShareResponse;
    }

    handleCardShareAccepted(cardShareInfo){
        this.childComponents.sharedCard.setAttribute('team', cardShareInfo.team);
        this.childComponents.sharedCard.setAttribute('role', cardShareInfo.role);
        this.childComponents.sharedCard.setAttribute('header', `Showing Role of Player '${cardShareInfo.fromPlayer}'`);
        this.childComponents.sharedCard.setAttribute('show', true);
        showNotification(`Your Card Share request was accepted! Player '${cardShareInfo.fromPlayer}' is a ${cardShareInfo.team} ${cardShareInfo.role}.`, 'Card Share Accepted')
    }

    handleCardShareRejected(){
       showNotification('Your Card Share request was rejected!', 'Card Share Rejected') ;
    }

    handleRoundEnd(roundData){
        console.log('round ending', roundData);
        showNotification('Round has ended. Now waiting for Room Leaders to submit hostage exchange', 'Round Over');

        if(this.isHost){
            this.shadowRoot.getElementById("start-round").style.visibility = 'visible';
        }else{
            this.shadowRoot.getElementById("start-round").style.visibility = 'hidden';
        }

        if(this.player.isRoomLeader){
            this.openHostageExchange();
        }
    }
    
    handleHostageExchangeComplete(hostageData){
        console.log('Sending the following hostages into these rooms:', hostageData);

        if(hostageData.sentPlayers[1].includes(this.player.name)){
            this.player.room = 1;
        }else if(hostageData.sentPlayers[2].includes(this.player.name)){
            this.player.room = 2;
        }

        showNotification(`The following players have been sent to Room 1: ${hostageData.sentPlayers[1].join(', ')}. The following players have been sent to Room 2: ${hostageData.sentPlayers[2].join(', ')}`, 'Hostage Exchange');

        this.shadowRoot.getElementById('room-leader').innerText = 'No Room Leader';
        this.shadowRoot.getElementById('room-number').innerText = `Room ${this.player.room}`;
    }

    handleGameOver(gameOverData){
        let gameOverMessage = `Your team ${gameOverData.victory ? 'won' : 'lost'}!`

        this.shadowRoot.getElementById("victory").innerText = gameOverMessage;
        this.shadowRoot.getElementById('gameover-alert').style.visibility = 'visible';
    }

    // #region Event Listeners

    startNextRound(){
        sendWsMessage(ws, 'StartRound', {})
    }

    showCard = () => {
        this.childComponents.cardView.setAttribute("show", true);
    }
    
    openCardShare = () => {
        this.openPlayerSelector("Select player to share card with", this.submitCardShare);
    }

    openColorShare = () => {
        this.openPlayerSelector('Select player to share team information with', this.submitColorShare);
    }

    openLeaderNomination = () => {
        this.openPlayerSelector('Select player to nominate as the Leader of your Room', this.nominateLeader);        
    }

    openAbdication = () => {
        this.openPlayerSelector('Select player to abdicate leadership to', this.submitAbdication);
    }

    openUsurption = () => {
        this.openPlayerSelector('Select player to vote for as new Leader of your Room', this.submitUsurption);
    }

    openHostageExchange = () => {
        this.childComponents.playerSelector.setAttribute('header', "Select player to send to the other room");
        this.childComponents.playerSelector.setAttribute('show', true);
        this.childComponents.playerSelector.setAttribute('mode', 'single'); //TODO: set this based on number of players in lobby

        this.childComponents.playerSelector.dispatchEvent(new PlayerListUpdateEvent([...this.roomPlayers]));

        this.playerSelectorHandler = this.sendHostages;
    }

    //#region PlayerSelector handlers
    playerSelectorDefault = (event) => {
        console.warn('A PlayerSelectedEvent was fired, but no handler was set. Ignoring...', event);
    }    

    submitCardShare = (event) => {
        console.log('sharing card');
        sendWsMessage(ws, 'CardShare', {
            shareWith: event.selectedPlayer.id,
            shareFullCard: true
        });

        this.playerSelectorHandler = this.playerSelectorDefault;
    }

    submitColorShare = (event) => {
        console.log('sharing team info');
        sendWsMessage(ws, 'CardShare', {
            shareWith: event.selectedPlayer.id,
            shareFullCard: false
        });

        this.playerSelectorHandler = this.playerSelectorDefault;
    }

    nominateLeader = (event) => {
        console.log('nominating leader');
        sendWsMessage(ws, 'NominateLeader', {
            nominatedPlayerId: event.selectedPlayer.id
        });

        this.playerSelectorHandler = this.playerSelectorDefault;
    }

    submitAbdication = (event) => {
        console.log("abdicating leadership");
        sendWsMessage(ws, 'Abdicate', {
            nominatedPlayerId: event.selectedPlayer.id
        });

        this.playerSelectorHandler = this.playerSelectorDefault
    }

    submitUsurption = (event) => {
        console.log('submitting usurption');
        sendWsMessage(ws, 'Usurp', {
            nominatedPlayerId: event.selectedPlayer.id
        });

        this.playerSelectorHandler = this.playerSelectorDefault
    }

    sendHostages = (event) => {
        console.log('sending hostage');
        sendWsMessage(ws, 'HostageExchange', {
            players: [event.selectedPlayer.id]
        })

        this.playerSelectorHandler = this.playerSelectorDefault;
    }

    //#endregion
    //#region VotePicker Handlers
    votePickerDefault = (event) => {
        console.warn('A VoteSubbmited event was fired, but no handler was registered. Ignoring...', event)
    }

    submitCardShareResponse = (event) => {
        console.log('responding to card share request');
        sendWsMessage(ws, 'RespondCardShare', {
            accept: event.vote
        });

        this.votePickerHandler = this.votePickerDefault;
    }

    submitAbdicationResponse = (event) => {
        console.log('responding to abdication')
        sendWsMessage(ws, 'RespondAbdication', {
            accept: event.vote
        });

        this.votePickerHandler = this.votePickerDefault;
    }

    submitUsurptionVote = (event) => {
        console.log('submitting usurption vote')
        sendWsMessage(ws, 'UsurpVote', {
            vote: event.vote
        });

        this.votePickerHandler = this.votePickerDefault;
    }

    //#endregion
    //#region Helpers
    openPlayerSelector(message, callback, mode = 'single'){
        this.childComponents.playerSelector.setAttribute('header', message);
        this.childComponents.playerSelector.setAttribute('show', true);
        this.childComponents.playerSelector.setAttribute('mode', mode);
    
        this.childComponents.playerSelector.dispatchEvent(new PlayerListUpdateEvent([...this.roomPlayers]));

        this.playerSelectorHandler = callback;
    }
    //#endregion
}

customElements.define('gameplay-view', GameplayView);