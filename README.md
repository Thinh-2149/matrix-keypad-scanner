# Matrix Keypad Scanner

Scan one keypad row per clock. Two consecutive identical full frames confirm a change. A confirmed key press emits its row-major index once. Use one key at a time with stable, synchronous column inputs.

[Interactive demo](https://thinh-2149.github.io/matrix-keypad-scanner/) · [GitHub Actions](https://github.com/Thinh-2149/matrix-keypad-scanner/actions/workflows/verify.yml)

## Block diagram

```mermaid
flowchart LR
    n0["Row sequencer"]
    n1["Column encoder"]
    n2["Frame debounce"]
    n3["Key event"]
    n0 --> n1 --> n2 --> n3
```

## Signal interface

| Signal | Direction | Width | Meaning |
| --- | --- | ---: | --- |
| `clk` | Input | 1 | Rising-edge clock. |
| `rst` | Input | 1 | Synchronous active-high reset. |
| `columns` | Input | 4 | Active-high column sense for the current row. |
| `rows` | Output | 4 | One-hot row strobe, bit 0 first. |
| `key_valid` | Output | 1 | One-cycle confirmed press. |
| `key_code` | Output | 4 | Row-major key position, retained between events. |

All sequential state changes on the rising edge of `clk`. Assert `rst` high across a rising edge to reset the controller. Inputs are assumed synchronous in this educational design.

## Try the lab

- **All sixteen keys.** One event per key.
- **Hold for six scans.** One event for a held 5.
- **Release and press.** Two events for key 5.

The live controls use an independent JavaScript model. Open **Recorded RTL samples** for post-edge values written by the SystemVerilog testbench. Hardware ports are hexadecimal, and the cycle counter is decimal. The sample viewer lets you choose any contiguous window from the run.

## Reproduce

On Ubuntu, install Icarus Verilog, Yosys, Node.js and Bash. From the repository root run:

```sh
bash verify.sh
python3 -m http.server 8000 --directory dist
```

Open `http://localhost:8000`. The self-checking testbench stops on the first mismatch. The script also synthesizes the design and checks the netlist with Yosys. The **rtl-verification** Actions artifact includes `trace.vcd`, CSV and JSON samples, simulation and synthesis logs, and the synthesized JSON netlist. After deployment, a browser check opens the public page at 390 px, runs the three scenarios, checks the source link and opens the recorded samples.
