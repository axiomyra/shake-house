# Shake House

Same earthquake, two brick houses. Choose how one of them is built, shake both and see which is still standing. 3D in the browser, nothing to install.

**Try it:** https://axiomyra.github.io/shake-house/

## What it shows

The strongest shaking each house survives in this model, in g (1 g is the pull of gravity):

| House | Falls above |
|---|---|
| Plain brick | 0.25 g |
| + concrete band at the floor | 0.29 g |
| + concrete band under the roof | 0.36 g |
| + lighter roof | 0.37 g |
| + steel bars in the corners | 0.44 g |
| All four | 0.86 g |

## Use it in your code

```js
const { shake, limit } = require('./quake.js');

console.log(shake({}, 0.35).state); // 'fallen'
console.log(shake({ bars: true, band: true, light: true }, 0.35).state); // 'cracked'
console.log(limit({ bars: true })); // about 0.44
```

`house.js` draws the house with three.js.

## How it works

The roof is one weight on top of the walls. The walls push back like a spring until they crack. After that they get weaker, and if the roof slides too far, the house falls. Bars and bands make the walls stronger and let them bend further before they give way. A lighter roof pushes less. The program works this out 1,000 times a second.

## Test it

```
node test.js
```

## Limits

This is for learning, not for designing or judging a real house. The house, the strengths and the earthquake are made up and have not been compared with a real building or a real quake. It leaves out the ground, the foundation, twisting, and walls falling outwards. Movement is drawn 40 times larger, and the falling bricks are animation, not physics. For a real house, ask an engineer and follow your local building code.

## Credits

The idea comes from an animation of an earthquake-resistant house by a member of our team. The drawings and code here are new. three.js (MIT, text in `vendor/`). Font: Outfit (SIL Open Font License, text in `fonts/`).

## Licence

MIT. Made by [Axiomyra](https://www.axiomyra.workers.dev).
