# doodleduo site: design note

## Direction: the steamed bathroom mirror

Someone has just had a hot bath. The mirror is fogged over, and people do what
people always do with a fogged mirror: they draw on it with a finger. That is
doodleduo, an endless surface you doodle on together, so the whole site is a
small bathroom. Mabel and Otto are rubber ducks in a clawfoot tub, soap bubbles
are chat bubbles, the shelf of bottles is the toolbox and the theme switch is a
hot and cold tap.

- The hero is a mirror in a chrome frame. A fog layer covers the glass and the
  visitor wipes it clear with the pointer (finger, palm or sponge brush). The
  fog slowly returns, drips run down from where it is wettest, and the room
  behind the glass (tub, ducks, window with sun or moon) comes into view.
- The six words section is a small mirror with the words written in the steam:
  wipe to read them, or press the button for keyboard and screen reader users.
  The words are real text in the page the whole time.
- The same board section is three mirrors (Ana, Bia and a late Caio) on which
  the same doodle appears together, stroke by stroke.
- The tools are bath bottles on glass shelves. Privacy is the bathroom door with
  an occupied sign. The FAQ is a medicine cabinet. The footer is a bath mat on
  hexagonal floor tiles.
- Light is a bright morning bathroom with white subway tiles and a sunny window.
  Dark is the same bathroom at night: teal tiles, a warm night light, a moon in
  the window and a fog that glows a little.

## Type

- Display: Finger Paint, a rounded face that looks written with a finger in
  steam. Hero and section titles only. Hachi Maru Pop for Japanese titles.
- Text: Nunito Sans (variable), friendly and clear. M PLUS Rounded 1c for
  Japanese text.
- Labels and codes: Sono, a monospace with soft corners, for the six words, small
  caps labels and the app link.

## Palette

Light: tile white #f2f7f6, grout #c9dad9, towel navy ink #14303d, rubber duck
yellow #ffcb2b, bath water aqua #2fb4c8 (text version #0d6f82), soap pink #f08fb0,
chrome greys for frames.

Dark: teal tile #0b1a21, grout #061016, cream ink #e9f3f1, night light amber
#ffb45e, lit aqua #5fd3e6, duck #ffd23f, soap pink #ff9fc0.

## Layout

A tiled wall runs behind everything. Each section is a fixture fixed to the
wall (mirror, shelf, door, cabinet) rather than a card in a grid. Content is
left aligned in a 1120px column. Titles are large and short, text blocks stay
under 62 characters wide.

## Motion

Fog regrowth and drips, bubbles rising and wobbling, ducks bobbing, strokes
drawing on the three mirrors, the tap knob turning. Everything stops with
prefers-reduced-motion and the fog starts partly cleared so text is readable.

## Signature interactions

1. Wipe the hero mirror with a finger, a palm or a sponge, chosen with a custom
   segmented control.
2. Wipe the small mirror (or press the button) to read the six words.
3. Turn the tap knob to switch between the morning and the night bathroom.

## Rules kept

Monsoon, Voodoo.js and the project's own line icons (no native looking
controls), four languages, forced dark browsers keep the chosen theme, no
console errors, no overflow from 320 to 1920 pixels.
