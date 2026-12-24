# Herkomst van Chatterbox

Alles draait in de browser; er gaat geen tekst naar een server.

- `pim.onnx`, `ronnie.onnx`, `nathalie.onnx`: Piper-stemmen nl_NL-pim-medium, nl_NL-ronnie-medium en nl_BE-nathalie-medium, datasets CC0. Int8-versies van k2-fsa/sherpa-onnx.
- `rdh.onnx`: Piper-stem nl_BE-rdh-medium, dataset CC0 1.0 (https://github.com/r-dh/dutch-vl-tts). Hier omgezet naar int8.
- `ort.js`, `ort-wasm-simd-threaded.*`: onnxruntime-web 1.22, Copyright (c) Microsoft Corporation, MIT-licentie.
- `uitspraak.*`: piper-phonemize (rhasspy/piper, MIT) met espeak-ng (GPL-3.0-or-later, https://github.com/espeak-ng/espeak-ng), via @diffusionstudio/piper-wasm (MIT). Het databestand is ingekort tot Nederlands en Engels.
- `lees.js`: gemaakt voor Jasper.tv.
