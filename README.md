# Petal & Cloud

A first-person 3D barista game about running a small jasmine tea and whipped-cream shop. Brew the tea, pour to the line, shake in time, pipe the cream, place the pecans, and serve before patience runs out.

Built with [three.js](https://threejs.org). Every model, sound and song is generated in code, so there are no asset files.

## Play

Open `index.html` in a desktop browser. It needs an internet connection the first time, because three.js and the fonts load from jsDelivr.

| Control | Action |
| --- | --- |
| W A S D, Shift | Walk, hurry |
| Mouse | Look around |
| Click or E | Use a station, hold to pour |
| Q or wheel, 1 to 9 | Switch order |
| R | Recipe book |
| F | Dance |
| T | Take a photo for the scrapbook |
| Click while carrying | Throw the box or trash bag where you are looking |
| Right click or E | Step back from a close-up |
| Esc or P | Pause |

Touch and game controllers also work.

## Play together

Choose **Play together** in the menu, get a link and send it to up to three friends. The host's browser runs the shop and keeps the save, so that page needs to stay open. Everyone's browser connects directly to the host through [PeerJS](https://peerjs.com), whose free public server introduces them. Everyone needs the same version of the game.

If a connection fails, open `connection-test.html` on each side to see what the network allows.

| Key | Call out to your partner |
| --- | --- |
| Z X C V | On it, need a hand, nice one, brew more tea |

## What is in it

- A 12-day career with an award at the end, then endless days
- Rush hour, an endless high-score mode, and Free play with everything unlocked and no pressure
- A character creator: hair, faces, hats, outfits, glasses, wings and more, seen by your friends in co-op
- 16 drinks, six of them from packs in the store, plus a signature drink you design yourself
- Shop themes that repaint the whole room, including three pink and lilac ones
- Up to six brewers, and equipment or staff you can switch off again
- Register, kiosk and delivery orders, including orders for two
- Upgrades, decor, shop name, cup prints, regulars with gifts, stickers and drink photos
- Weekly seasons after day 12, each with its own street and drink
- Tea tins that run down, and a morning van: carry or throw the boxes, slice the tape, unpack
- Other jobs: stir pearls, grow jasmine, wash the window, throw the trash in the recycling
- A playable claw machine and 12 little tea pals to collect
- Daily twists that change what guests fancy
- A helper to hire for the register, and a small wish every day
- Hands-on drink making: heat the water, shake to a beat, pipe swirls, blossoms and hearts by hand
- Six regulars with five-chapter stories, choices and a lasting perk each
- Co-op for up to four: one player hosts, the others join with a link
- Surprise events: school rush, golden hour, power cut, health inspector, duck parade, visiting star, a raccoon after the tip jar
- Five perfect drinks in a row puts you in the flow, with bigger tips for a while

Progress is saved in the browser at the end of each day.

## Work on it

Edit the files in `src/`, then rebuild the single page:

```sh
python3 build.py
```

The scripts are joined in filename order and share one scope, so there are no imports between them. `index.html` is generated: change `src/`, not the output.

| File | Holds |
| --- | --- |
| `00-data.js` | Teas, recipes, prices, days, upgrades, themes, difficulty |
| `05-extra.js` | Signature drink, cup styles, friendships, seasons, hand styles |
| `10-gfx.js`, `20-audio.js` | Materials, mesh kit, particles, sound and music |
| `12-sculpt.js`, `14-parts.js` | Smooth sculpted shapes, the player's hand, machine parts, plants |
| `30-cup.js` | The drink model and how it is scored |
| `32-craft.js` | Water temperature, the shaking groove, cream piped by hand |
| `42-looks.js` | The character creator and its parts |
| `55-decor.js` | Theme repainting, extra decor, the bunny robot |
| `76-fun.js` | Flow, ducks, dancing, photos |
| `78-supply.js` | Tea stock, the van, boxes to carry, throw and open |
| `79-jobs.js` | Pearls, jasmine, window, raccoon, claw machine, tea pals, daily twists |
| `40-people.js`, `50-shop.js` | Guests' looks, the room, the street, lighting |
| `60-stations.js` | Everything behind the bar you can use |
| `72-story.js` | The regulars' stories and their usual orders |
| `70-guests.js`, `75-events.js` | Guest behaviour, tickets, cleaning, events |
| `77-helper.js` | Suki at the register, daily wishes |
| `80-player.js`, `85-pad.js` | Movement, input, hands, controller |
| `90-game.js` | Game state, day flow, close-up modes, saving |
| `92-coach.js`, `93-scrapbook.js`, `95-ui.js` | Tips, scrapbook, menus and HUD |
| `34-hands.js` | Hands-on stations: taps, bottles, pumps, scoops, the lid lever |
| `96-coop.js` | Co-op for up to four over direct browser connections |
| `99-main.js` | Renderer, main loop, start-up |

Most balance changes only touch `00-data.js`.

## Test

An automated barista plays through several days and fails on any error:

```sh
npm install
pip install playwright && playwright install chromium
npm test
```

## Note

The shop, brand and drinks are original, in the style of modern jasmine and whipped-cream tea shops.
