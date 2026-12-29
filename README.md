# 6510 assembly and C64 demoscene reference

My notes on Commodore 64 assembly, written up as a searchable one-page site. The 6510 is the C64's processor, and I am learning to program it with demo effects in mind.

**[Open the reference](https://rickbr0wn.github.io/c64-reference/)**

It grows as I learn, so it only covers what I have used so far. For the complete instruction set, use a full 6502 manual.

## What's covered

- **Processor:** registers, the zero flag, addressing modes, and instructions for loading, storing, counting, comparing and branching.
- **Graphics:** the border and background colour addresses, and the 16-colour palette.
- **Timing:** clock cycles, raster lines and frames on a PAL C64.
- **Examples:** short routines with the cycle count beside each line.

You can search everything, copy any code sample, and click a palette colour to get the code that sets it. Code samples use [Kick Assembler](https://theweb.dk/KickAssembler/) style.

## Running it locally

Download or clone the repository and open `index.html` in a browser. It is plain HTML, CSS and JavaScript, with nothing to install or build.

To run the checks, you need [Node.js](https://nodejs.org/):

```sh
node tests/check.mjs
```

They validate the content and run the code samples in a tiny 6510 simulator.

## How it's organised

| Path | Purpose |
| --- | --- |
| `data/` | All the content, one file per topic |
| `js/` | Displays the content, search and palette |
| `css/` | Styling |
| `tests/` | Content checks and the simulator |
| `tools/` | Turns a pasted entry into a pull request |

[CLAUDE.md](CLAUDE.md) has the full guide to adding content. New entries can also be written by ChatGPT, using [docs/chatgpt.md](docs/chatgpt.md), and pasted into an issue form that opens a pull request.
