class ChoiceSelectedEvent extends CustomEvent{
    static EVENT_NAME = 'choiceSelected'
    constructor(selectedChoice){
        super(
            ChoiceSelectedEvent.EVENT_NAME,
            {
                detail: { selectedChoice },
                bubbles: true,
                composed: true
            }
        )
    }

    get selectedChoice(){
        return this.detail.selectedChoice;
    }
}

class ChoiceListSelectedEvent extends CustomEvent{
    static EVENT_NAME = 'choiceListSelected'
    constructor(selectedChoices){
        super(
            ChoiceListSelectedEvent.EVENT_NAME,
            {
                detail: { selectedChoices },
                bubbles: true,
                composed: true
            }
        )
    }

    get selectedChoices(){
        return this.detail.selectedChoices;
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
    ChoiceSelectedEvent, 
    ChoiceListSelectedEvent, 
    VoteSubmittedEvent
}