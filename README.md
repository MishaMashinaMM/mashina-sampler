# MASHINA DRUM SAMPLER v0.1 — FM1 hardware test

A live, sample-based drum instrument built from MASHINA SEQUENCER. No pattern, song or transport sequencer.

- 32 shared sample slots, 479 KiB PCM8 storage; 32 starter sounds at 11.025 kHz.
- Two groups of 16 pads, independent note mappings and MIDI receive channels; A/B sound layers per pad.
- Eight paired USER kits, 64 assignable CC macros, live mixer, tuning, humanization and FX.
- SEL switches group, LFO displays the 4×4 pad overview, SEQ browses samples and PLAY auditions, REC opens macro controls.
- USB/TRS MIDI and two Bluetooth MIDI controllers; USB FAT32 SMP4 bank loading.
- Adaptive 60-layer-voice ceiling with four independent fade slots. Native DSP tests are not a guarantee of physical real-time polyphony.
- Web Library manages kits, all 32 samples, current performance and complete backups.

**Destructive flashing only:** every installation replaces the sample bank and resets kits, current performance, macros and global settings. Save anything needed using the appropriate Web Library before installing. No migration or backward compatibility. A power-cycle, not a flash, tests normal persistence.

## Hardware-test installer

Select the latest successful [DRUM SAMPLER audit run](https://github.com/MishaMashinaMM/mashina-sequencer/actions/workflows/drum-sampler-audit.yml) on the `drum-sampler` branch. Download the isolated installer artifact, extract the whole archive, run `py -m http.server 8000` in the extracted folder and open http://localhost:8000 in Chrome or Edge. Use one connected FM1 and keep power/USB connected throughout. Firmware identity: FM-1_920. This build is experimental until physical tests pass.

[User manual](web/drum-sampler-manual.html) · [Web Library guide](web/drum-sampler-guide.html) · [Development and flash map](docs/DRUM-SAMPLER-DEVELOPMENT.md)

The original SEQUENCER main branch/site remain separate from this development branch.

## Credits

Based on [MASHINA DRUMS](https://github.com/MishaMashinaMM/mashina-drums-fw), [JIANT](https://github.com/juanjiant-bit/JIANT), and [Felucca](https://github.com/hugelton/Felucca). See repository licensing and original source notices.
