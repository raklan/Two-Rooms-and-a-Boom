package Models

import "fmt"

const (
	PlayerTeam_Blue = "Blue"
	PlayerTeam_Red  = "Red"
	PlayerTeam_Grey = "Grey"
)

type Player struct {
	Id           string   `json:"id"`
	Name         string   `json:"name"`
	Team         string   `json:"team"`
	Role         string   `json:"role"`
	Room         int      `json:"room"`
	Conditions   []string `json:"conditions"`
	IsRoomLeader bool     `json:"isRoomLeader"`
}

// Version of the Player struct without Team/Role info. Safe to send to any client
type PlayerObscured struct {
	Id           string `json:"id"`
	Name         string `json:"name"`
	Room         int    `json:"room"`
	IsRoomLeader bool   `json:"isRoomLeader"`
}

func (p Player) GetOtherRoom() int {
	switch p.Room {
	case 1:
		return 2
	case 2:
		return 1
	default:
		panic(fmt.Sprintf("Somehow, this Player '%s' has Room set to %d", p.Name, p.Room))
	}
}
