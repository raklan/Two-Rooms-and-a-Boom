// #region Constants
const GameResult = Object.freeze({
    WIN: 1,
    LOSE: -1,
    PENDING: 0
})

const Roles = Object.freeze({
    PRESIDENT: 'President',
    BOMBER: 'Bomber'
})

const Teams = Object.freeze({
    BLUE: 'Blue',
    RED: 'Red',
    GREY: 'Grey'
})


// #region Functions
function blueTeamWins(gameState){
    let president = gameState.players.find(player => player.role === Roles.PRESIDENT)
    let bomber = gameState.players.find(player => player.role === Roles.BOMBER)
    
    return bomber.room !== president.room ? GameResult.WIN : GameResult.LOSE;
}

function redTeamWins(gameState){
    let president = gameState.players.find(player => player.role === Roles.PRESIDENT)
    let bomber = gameState.players.find(player => player.role === Roles.BOMBER)
    
    return bomber.room === president.room ? GameResult.WIN : GameResult.LOSE;
}