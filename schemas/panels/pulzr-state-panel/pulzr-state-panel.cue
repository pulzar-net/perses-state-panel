package model

import (
	"strings"
)

// A theme color by name, or a hex color.
#color: "success" | "warning" | "error" | "info" | "primary" | "neutral" | =~"^#(?:[0-9a-fA-F]{3}){1,2}$"

#state: close({
	value:  number | bool
	label:  strings.MinRunes(1)
	color?: #color
})

#bit: close({
	bit:    int & >=0 & <=52
	label:  strings.MinRunes(1)
	color?: #color
})

kind: "PulzrStatePanel"
spec: close({
	display?: "lamps" | "timeline"
	states?: [...#state]
	bits?: [...#bit]
	staleAfter?: number & >0
	labels?: [string]: string
	seriesStates?: [string]: close({
		states?: [...#state]
		bits?: [...#bit]
	})
})
