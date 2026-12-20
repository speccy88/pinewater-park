#!/bin/sh
# In the game directory, use Zig 0.13.0 as a freestanding C++ cross-compiler.
set -eu
"${ZIG:-zig}" c++ -target wasm32-freestanding -std=c++17 -O3 -nostdlib -fno-exceptions -fno-rtti -fno-builtin -Wl,--no-entry -rdynamic source/park.cpp -o park.wasm
