package Engine

import (
	"fmt"
	"log"
	"os"
	"tworoomsengine/Models"

	"github.com/dop251/goja"
)

type UserDefinedRole struct {
	Team                            string `json:"team"`
	Name                            string `json:"name"`
	HasWonFunctionText              string `json:"hasWonFunctionText"`
	GetEndGameChoicesFunctionText   string `json:"getEndGameChoicesFunctionText"`
	SubmitEndGameChoiceFunctionText string `json:"submitEndGameChoiceFunctionText"`
}

type UserDefinedRoleTestResults struct {
	WinsWhenBlueTeamWins bool     `json:"winsWhenBlueTeamWins"`
	WinsWhenRedTeamWins  bool     `json:"winsWhenRedTeamWins"`
	ErrorMessages        []string `json:"errorMessages"`
}

func TestRole(userDefinedRole UserDefinedRole) (UserDefinedRoleTestResults, error) {
	funcLogPrefix := "==TestRole=="
	log.Printf("%s testing user-defined role", funcLogPrefix)

	results := UserDefinedRoleTestResults{}
	vm := goja.New()
	vm.SetFieldNameMapper(goja.TagFieldNameMapper("json", true))

	utilsFile, err := os.ReadFile("./roles/utils.js")
	vm.RunString(string(utilsFile))

	vm.RunString(string(constructJavascript(userDefinedRole)))

	constructor, ok := goja.AssertConstructor(vm.Get(userDefinedRole.Name))
	if !ok {
		results.ErrorMessages = append(results.ErrorMessages, "Couldn't find a constructor. Have you given the Role a name?")
		return results, nil
	}

	roleInstance, err := constructor(nil)
	if err != nil {
		results.ErrorMessages = append(results.ErrorMessages, "Something went wrong trying to initialize your class. Make sure you don't have any typos")
		return results, nil
	}

	hasWonFunction, ok := goja.AssertFunction(roleInstance.Get("hasWon"))
	if !ok {
		results.ErrorMessages = append(results.ErrorMessages, "Couldn't find a hasWon() function. Your role MUST have a hasWon() function")
		return results, nil
	}

	//General structure is okay, commence with tests
	thisPlayer := Models.Player{
		Id:           "TestPlayer1",
		Name:         "Test Player",
		Team:         userDefinedRole.Team,
		Role:         userDefinedRole.Name,
		Room:         1,
		IsRoomLeader: false,
	}

	presidentPlayer := Models.Player{
		Id:           "PresidentPlayer",
		Name:         "President Player",
		Team:         Models.PlayerTeam_Blue,
		Role:         "President",
		Room:         1,
		IsRoomLeader: false,
	}

	bomberPlayer := Models.Player{
		Id:           "BomberPlayer",
		Name:         "Bomber Player",
		Team:         Models.PlayerTeam_Red,
		Role:         "Bomber",
		Room:         1,
		IsRoomLeader: false,
	}

	//Blue Team Wins test
	room2Bomber := bomberPlayer
	room2Bomber.Room = 2
	blueTeamWinsGameState := Models.GameState{
		Id:           "BlueTeamWinsGamestate",
		CurrentRound: 99,
		Players: []Models.Player{
			thisPlayer,
			presidentPlayer,
			room2Bomber,
		},
	}
	thisPlayerCopy := thisPlayer

	blueWinGameResult, err := hasWonFunction(roleInstance, vm.ToValue(thisPlayerCopy), vm.ToValue(blueTeamWinsGameState))
	pendingWhenBlueTeamWins := false
	if err != nil {
		results.ErrorMessages = append(results.ErrorMessages, fmt.Sprintf("An error occured while running hasWon() in a scenario where the Blue Team wins. Error: %s", err))
	} else {
		blueResultInt := int(blueWinGameResult.ToInteger())
		results.WinsWhenBlueTeamWins = blueResultInt == GameResult_Win
		pendingWhenBlueTeamWins = blueResultInt == GameResult_Pending
	}

	//Red Team Wins test
	redTeamWinsGameState := Models.GameState{
		Id:           "RedTeamWinsGameState",
		CurrentRound: 99,
		Players: []Models.Player{
			thisPlayer,
			presidentPlayer,
			bomberPlayer,
		},
	}
	thisPlayerCopy = thisPlayer

	redWinGameResult, err := hasWonFunction(roleInstance, vm.ToValue(thisPlayerCopy), vm.ToValue(redTeamWinsGameState))
	pendingWhenRedTeamWins := false
	if err != nil {
		results.ErrorMessages = append(results.ErrorMessages, fmt.Sprintf("An error occured while running hasWon() in a scenario where the Red Team wins. Error: %s", err))
	} else {
		redResultInt := int(redWinGameResult.ToInteger())
		results.WinsWhenRedTeamWins = redResultInt == GameResult_Win
		pendingWhenRedTeamWins = redResultInt == GameResult_Pending
	}

	if pendingWhenBlueTeamWins || pendingWhenRedTeamWins {
		_, ok = goja.AssertFunction(roleInstance.Get("getEndGameChoices"))
		if !ok {
			results.ErrorMessages = append(results.ErrorMessages, "There is at least one scenario in which this Role has a \"Pending\" result, but no getEndGameChoices() function was found")
		}

		_, ok = goja.AssertFunction(roleInstance.Get("submitEndGameChoice"))
		if !ok {
			results.ErrorMessages = append(results.ErrorMessages, "There is at least one scenario in which this Role has a \"Pending\" result, but no submitEndGameChoice() function was found")
		}
	}

	return results, err
}

func SaveRole(userDefinedRole UserDefinedRole) error {
	funcLogPrefix := "==SaveRole=="
	log.Printf("%s Saving user-defined role", funcLogPrefix)

	roleFolder := "./roles/Common"
	switch userDefinedRole.Team {
	case Models.PlayerTeam_Blue:
		roleFolder = "./roles/Blue"
	case Models.PlayerTeam_Red:
		roleFolder = "./roles/Red"
	case Models.PlayerTeam_Grey:
		roleFolder = "./roles/Grey"
	}

	fileName := fmt.Sprintf("%s/%s.js", roleFolder, userDefinedRole.Name)
	log.Printf("%s role will be saved at: %s", funcLogPrefix, fileName)
	f, err := os.Create(fileName)
	if err != nil {
		LogError(funcLogPrefix, err)
		return err
	}
	defer f.Close()

	_, err = f.Write(constructJavascript(userDefinedRole))
	if err != nil {
		LogError(funcLogPrefix, err)
		return err
	}

	return nil
}

func constructJavascript(userDefinedRole UserDefinedRole) []byte {
	classText := []byte{}

	classText = fmt.Appendf(classText, "class %s {\n", userDefinedRole.Name)

	classText = fmt.Appendf(classText, "\thasWon(player, gameState) {\n\t\t%s\n\t}", userDefinedRole.HasWonFunctionText)

	if len(userDefinedRole.GetEndGameChoicesFunctionText) > 0 {
		classText = fmt.Appendf(classText, "\tgetEndGameChoices(player, gameState) {\n\t\t%s\n\t}", userDefinedRole.GetEndGameChoicesFunctionText)
	}
	if len(userDefinedRole.SubmitEndGameChoiceFunctionText) > 0 {
		classText = fmt.Appendf(classText, "\tsubmitEndGameChoice(player, gameState, choice) {\n\t\t%s\n\t}", userDefinedRole.SubmitEndGameChoiceFunctionText)
	}

	classText = fmt.Appendf(classText, "\n}")

	return classText
}
