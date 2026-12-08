class PlayerListUpdateEvent extends CustomEvent{    
    static EVENT_NAME = 'playerListUpdated'
    constructor(newPlayerList){
        super(
            PlayerListUpdateEvent.EVENT_NAME,
            {
                detail: { newPlayerList },
                bubbles: true,
                composed: true
            }
        );        
    }

    get newPlayerList(){
        return this.detail.newPlayerList;
    }
}

class PlayerSelectedEvent extends CustomEvent{
    static EVENT_NAME = 'playerSelected'
    constructor(selectedPlayer){
        super(
            PlayerSelectedEvent.EVENT_NAME,
            {
                detail: { selectedPlayer },
                bubbles: true,
                composed: true
            }
        )
    }

    get selectedPlayer(){
        return this.detail.selectedPlayer;
    }
}

class PlayerListSelectedEvent extends CustomEvent{
    static EVENT_NAME = 'playerListSelected'
    constructor(selectedPlayers){
        super(
            PlayerListSelectedEvent.EVENT_NAME,
            {
                detail: { selectedPlayers },
                bubbles: true,
                composed: true
            }
        )
    }

    get selectedPlayers(){
        return this.detail.selectedPlayers;
    }
}

class VoteSubmittedEvent extends CustomEvent{
    static EVENT_NAME = 'voteSubmitted'
    constructor(vote){
        super(
            VoteSubmittedEvent.EVENT_NAME,
            {
                detail: { vote },
                bubbles: true,
                composed: true
            }
        )
    }

    get vote(){
        return this.detail.vote;
    }
}

export { 
    PlayerListUpdateEvent, 
    PlayerSelectedEvent, 
    PlayerListSelectedEvent, 
    VoteSubmittedEvent
}