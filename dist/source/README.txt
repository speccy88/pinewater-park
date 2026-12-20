Pinewater Park 1.0 — December 20, 2026
Copyright (C) 2026 Pinewater Park contributors.
This original simulation and the new art are released under GNU GPL version 3.
No warranty. See LICENSE.txt. The game uses no OpenRCT2 engine code or RCT2 data.

The source package contains the editable C++ simulation in source/park.cpp,
browser JS and CSS, art routines, test, build scripts, media and notices.
From the unpacked directory with Zig 0.13.0 and Node.js 24 on PATH, run
  sh source/build.sh
  node source/test.mjs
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

OpenGraphics, Copyright OpenGraphics contributors. Author details are recorded
in og/credits.txt and in the upstream object descriptions. GPL version 3.
Original, unmodified image sets are renamed by object id. New JS code
decodes them and applies a new palette at runtime. The corresponding
Blender files, textures, metadata and build tool are provided separately
by the project, at the exact revision used here. Download without charge
https://github.com/OpenRCT2/OpenGraphics/archive/930b0140685f85db92147af832080e8df12d8d4e.zip
Browse https://github.com/OpenRCT2/OpenGraphics/tree/930b0140685f85db92147af832080e8df12d8d4e/rct2/scenery
Each output/images.dat is identified by the sidecar object descriptor.

Music and effects retain their CC0 status. See audio/credits.txt.
The bundled Nunito Sans Latin variable font is from @fontsource-variable/nunito-sans 5.3.1
and retains its SIL Open Font License in source/nunito-OFL.txt.
Interface icon paths are from lucide-static 1.94.0, see source/lucide.txt.
For privacy all imported parks and custom images.dat files are browser-local.
