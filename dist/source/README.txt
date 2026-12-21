Pinewater Park 5.0 — December 20, 2026
Copyright (C) 2026 Pinewater Park contributors.
This original simulation and the new art are released under GNU GPL version 3.
No warranty. See LICENSE.txt. The game uses no OpenRCT2 engine code or RCT2 data.

The source package contains the editable C++ simulation in source/park.cpp,
browser JS and CSS, art routines, test, build scripts, media and notices.
From the unpacked directory with Zig 0.13.0 and Node.js 24 on PATH, run
  sh source/build.sh
  node source/test.mjs
  node source/test-placement.mjs
  node source/coaster-test.mjs
  node source/paving-test.mjs
  node source/strategy-test.mjs
  node source/grid-test.mjs
  node source/islands-test.mjs
  node source/maps-test.mjs
  node source/mission-playtest.mjs
  node source/late-playtest.mjs
  node source/sound-test.mjs
  node source/make-worker.mjs
  python3 -m http.server 8080
Open http://localhost:8080/ or serve the same files over HTTPS.
The cross-compiler is Zig's C++ frontend targeting wasm32-freestanding.
The precompiled park.wasm is included. No Emscripten runtime is needed.
To regenerate icons, install @napi-rs/canvas in a separate Node environment
and run the included source/render-icons.mjs from the project directory.
To regenerate the source ZIP after edits use
  zip -r source/pinewater.zip . -x 'source/pinewater.zip' 'node_modules/*'
The worker precaches the playable game files. The source archive is online only.


Music and effects retain their CC0 status. See audio/credits.txt.
The bundled Nunito Sans Latin variable font is from @fontsource-variable/nunito-sans 5.3.1
and retains its SIL Open Font License in source/nunito-OFL.txt.
Park saves are local to the browser. The importer accepts only Pinewater Park JSON.
All artwork, from interface glyphs to the animated scenery, is drawn for this game.

Version 5 uses the same save format. Saves from earlier versions use the
original Pinewater island and 32-tile row width. The optional map number
selects the terrain, grid width and park entrance. Park maps are defined in
islands.js. The free play layouts in layouts.js are copied into new games.
Changing a layout does not rebuild any park that was saved previously.
The tests in source cover the 13 maps and both free play starting choices.
The strategy test and two playtests simulate winning all 15 scenarios.
