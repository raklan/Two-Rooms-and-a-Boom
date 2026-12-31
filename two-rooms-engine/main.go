package main

import (
	"fmt"
	"tworoomsengine/Models"

	"github.com/dop251/goja"
)

func main() {
	vm := goja.New()
	vm.SetFieldNameMapper(goja.TagFieldNameMapper("json", true))

	vm.RunString(`
		class TestClass{
			myFunction(gameState){
				gameState.currentRound++;
			}
		}
	`)

	constructor, _ := goja.AssertConstructor(vm.Get("TestClass"))

	instance, _ := constructor(nil)

	myFunc, _ := goja.AssertFunction(instance.Get("myFunction"))

	gameState := Models.GameState{
		CurrentRound: 1,
		Players: []Models.Player{
			{
				Name: "Ryan",
				Role: "President",
				Team: "Blue",
			},
		},
	}

	res, _ := myFunc(instance, vm.ToValue(&gameState))

	fmt.Println(res)
	fmt.Println(gameState)
	copy := gameState
	fmt.Println(copy)
}
