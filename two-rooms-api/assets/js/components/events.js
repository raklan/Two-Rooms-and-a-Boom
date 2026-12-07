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

export { PlayerListUpdateEvent, PlayerSelectedEvent, PlayerListSelectedEvent }