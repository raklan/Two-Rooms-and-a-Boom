class HotPotato{
    hasWon(player, gameState){
        return GameResult.LOSE;
    }

    onCardShare(player, sharedWith, gameState){
        var indexOfSelf = gameState.players.findIndex(p => p.id === player.id)
        var indexOfSharedWith = gameState.players.findIndex(p => p.id === sharedWith.id)

        var ownRole = player.role;
        var ownTeam = player.team;

        var otherRole = sharedWith.role;
        var otherTeam = sharedWith.team;

        gameState.players[indexOfSelf].role = otherRole;
        gameState.players[indexOfSelf].team = otherTeam;

        gameState.players[indexOfSharedWith].role = ownRole;
        gameState.players[indexOfSharedWith].team = ownTeam;
    }
}