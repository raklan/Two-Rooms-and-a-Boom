class Player{
    hasWon(player, gameState){
        return player.team === Teams.BLUE ? blueTeamWins(gameState) : redTeamWins(gameState)
    }
}