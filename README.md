# Galleon Interferometer – The Sunken Quest

A complete, single-screen 2D underwater stealth-puzzle adventure game built with **HTML5 Canvas**, **CSS3**, and **Vanilla JavaScript** (`1280×720` responsive scaling). All five chambers are designed for **Easy** accessibility.

## Five Playable Chambers (All Easy)
1. **Level 1 – The Forgotten Deck**: Learn movement, dragging/shifting a wave-splitter, rotating a 45° mirror, and cancelling a destructive ripple.
2. **Level 2 – The Split Current**: Balance two glowing wave channels with two splitters and 45° mirror switches.
3. **Level 3 – The Cannon Corridor**: Navigate past a slow, predictable Cannon Ballast using marked **Safe Zones** and amber warnings.
4. **Level 4 – The Broken Rigging**: Repair two connected wave channels in a brass gear chamber with helpful hints.
5. **Level 5 – The Abyssal Interferometer**: Synchronize all three wave channels in the treasure chamber to restore the galleon.

## Controls
- **WASD / Arrow Keys**: Move the underwater explorer
- **E**: Interact with nearby machinery & exit hatch
- **Space**: Interact with nearby switches (rotates connected mirror `+45°`)
- **Mouse Click**: Select & toggle switches
- **Mouse Drag**: Drag wave-splitters along rigging tracks
- **R**: Restart current level immediately
- **Esc**: Pause / Resume

## Running Locally & Testing
```bash
python -m http.server 8765 --bind 127.0.0.1
node tests/run_tests.js
```
