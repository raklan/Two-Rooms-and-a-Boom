class Gambler{
    #endGameChoices = Object.freeze({
        RED_TEAM: 'Red Team',
        BLUE_TEAM: 'Blue Team',
        NEITHER: 'Neither'
    })

    hasWon(player, gameState){
        return GameResult.PENDING;
    }

    getEndGameChoices(player, gameState){
        return {
            message: 'Select which team you think won:',
            choices: [
                'Red Team',
                'Blue Team',
                'Neither'
            ]
        }
    }

    submitEndGameChoice(player, gameState, choice){
        switch(choice){
            case this.#endGameChoices.RED_TEAM:
                return redTeamWins(gameState);
            case this.#endGameChoices.BLUE_TEAM:
                return blueTeamWins(gameState);
            case this.#endGameChoices.NEITHER:
                return !(redTeamWins(gameState) || blueTeamWins(gameState))
            default:
                return GameResult.LOSE;
        }
    }
}