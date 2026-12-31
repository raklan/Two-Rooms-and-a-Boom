package Engine

import (
	"fmt"
	"os"
	"tworoomsengine/Models"

	"github.com/dop251/goja"
)

const (
	GameResult_Win     = 1
	GameResult_Lose    = -1
	GameResult_Pending = 0
)

type PendingVictoryChoice struct {
	Message string   `json:"message"`
	Choices []string `json:"choices"`
}

func HasWon(player Models.Player, gameState Models.GameState) (int, error) {
	vm, roleInstance, hasWonJavascript, err := getFunction(player, "hasWon")
	if err != nil {
		return 0, err
	}

	result, err := hasWonJavascript(roleInstance, vm.ToValue(player), vm.ToValue(gameState))
	if err != nil {
		return 0, fmt.Errorf("An error occured while running 'hasWon()' for Player '%s'", player.Name)
	}

	return int(result.ToInteger()), nil
}

func OnCardShare(player Models.Player, sharedWith Models.Player, gameStatePointer *Models.GameState) error {
	vm, roleInstance, onCardShareJavascript, err := getFunction(player, "onCardShare")
	if err != nil {
		return err
	}

	_, err = onCardShareJavascript(roleInstance, vm.ToValue(player), vm.ToValue(sharedWith), vm.ToValue(gameStatePointer))
	if err != nil {
		return err
	}

	return nil
}

func OnColorShare(player Models.Player, sharedWith Models.Player, gameStatePointer *Models.GameState) error {
	vm, roleInstance, onCardShareJavascript, err := getFunction(player, "onColorShare")
	if err != nil {
		return err
	}

	_, err = onCardShareJavascript(roleInstance, vm.ToValue(player), vm.ToValue(sharedWith), vm.ToValue(gameStatePointer))
	if err != nil {
		return err
	}

	return nil
}

func GetPendingChoices(player Models.Player, gameState Models.GameState) (string, []string, error) {
	vm, roleInstance, pendingChoiceFunc, err := getFunction(player, "getEndGameChoices")
	if err != nil {
		return "", []string{}, err
	}

	result, err := pendingChoiceFunc(roleInstance, vm.ToValue(player), vm.ToValue(gameState))

	goResult := PendingVictoryChoice{}
	vm.ExportTo(result, &goResult)
	return goResult.Message, goResult.Choices, nil
}

func SubmitPlayerEndGameChoice(player Models.Player, gameState Models.GameState, choice string) (int, error) {
	vm, roleInstance, submitChoiceFunc, err := getFunction(player, "submitEndGameChoice")
	if err != nil {
		return 0, err
	}

	result, err := submitChoiceFunc(roleInstance, vm.ToValue(player), vm.ToValue(gameState), vm.ToValue(choice))
	if err != nil {
		return 0, fmt.Errorf("An error occurred while running submitEndGameChoice() for Player '%s'", player.Name)
	}

	return int(result.ToInteger()), nil
}

func getFunction(player Models.Player, functionName string) (*goja.Runtime, *goja.Object, goja.Callable, error) {
	var errorFunc = func(this goja.Value, args ...goja.Value) (goja.Value, error) { return goja.Undefined(), nil }

	vm := goja.New()
	vm.SetFieldNameMapper(goja.TagFieldNameMapper("json", true))

	filePath := fmt.Sprintf("./roles/%s/%s.js", player.Team, player.Role)
	file, err := os.ReadFile(filePath)
	if err != nil {
		fallbackFilePath := fmt.Sprintf("./roles/Common/%s.js", player.Role)
		file, err = os.ReadFile(fallbackFilePath)

		if err != nil {
			return nil, nil, errorFunc, fmt.Errorf("Could not find script file for role of Player '%s'", player.Name)
		}
	}

	utilsFile, err := os.ReadFile("./roles/utils.js")
	vm.RunString(string(utilsFile))

	vm.RunString(string(file))

	constructor, ok := goja.AssertConstructor(vm.Get(player.Role))
	if !ok {
		return nil, nil, errorFunc, fmt.Errorf("Could not find constructor for role of Player '%s'", player.Name)
	}

	roleInstance, err := constructor(nil)
	if err != nil {
		return nil, nil, errorFunc, fmt.Errorf("Something went wrong trying to initialize role for Player '%s'", player.Name)
	}

	function, ok := goja.AssertFunction(roleInstance.Get(functionName))
	if !ok {
		return nil, nil, errorFunc, fmt.Errorf("Could not find function '%s' needed for Player '%s'", functionName, player.Name)
	}

	return vm, roleInstance, function, nil
}
