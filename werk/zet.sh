#!/bin/bash
# Zet hetzelfde versienummer in alle pagina's. Draai dit vlak voor elke commit die live gaat.
cd "$(dirname "$0")/.." || exit 1; V=$(date +%Y%m%d%H%M%S)
sed -i "s/const VERSIE=\"[^\"]*\"/const VERSIE=\"$V\"/; s/\.js?v=[0-9]*/.js?v=$V/g" index.html telefoon.html kijk.html speel.html feedback.html party.html; echo "{\"versie\":\"$V\"}" > versie.json; echo $V
