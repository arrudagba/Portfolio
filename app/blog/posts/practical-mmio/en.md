---
title: "MMIO in Practice: Hacking a Firmware Without Touching the Code"
date: "08-03-2026"
slug: "practical-mmio"
tag: ["mmio", "embedded", "hardware-hacking", "stm32"]
time: "12 min"
description: "This post builds, from scratch and with no HAL, a bare-metal firmware for the STM32F103 that drives an LED through memory mapped registers (MMIO). It then demonstrates in practice how an attacker with debug access changes the behavior of the hardware without recompiling anything, from toggling a GPIO to bypassing an authentication in software."
---
<p align="center">
  <img src="/blog/practical-mmio/00.png" width="1000" alt="Thumb">
</p>

<h2 align="center">Introduction</h2>
<h3>Purpose</h3>
In this post, I will explore and explain <i>Memory Mapped I/O</i> (MMIO) in practice. A tiny firmware was built for an STM32F103 board ("Blue Pill") that lights an LED when a button is pressed, except by writing straight into the hardware registers, with no HAL library at all. It will also be proven how anyone with access to the debug interface can change the behavior of the hardware without recompiling the firmware, without knowing the password, and without the running program noticing. In the end, we enable the defense that exists precisely to block this and we explain why it is also just one more bit in memory. The post does not cover very complex concepts, quite the opposite, it is an entry level post and a basic explanation of how the memory system of a microcontroller works and how to intercept and change register calls in a firmware whose source code we already have access to.

<div class="note">
    <strong>Note:</strong> If you already know what MMIO is and are familiar with the memory model of Cortex-M microcontrollers, skip straight to the section <a href="#o-exploit">The Exploit</a>.
</div>

<h3>What is Memory Mapped I/O?</h3>
<p>
    MMIO is the fundamental mechanism that lets software control physical hardware through the memory system. In Armv7-M based microcontrollers, such as the Cortex-M3 of our Blue Pill, the peripheral registers GPIO, UART, timers are mapped into the <strong>same address space</strong> as RAM and Flash. This means the processor uses the same read and write instructions, <code>LDR</code> and <code>STR</code>, to manipulate both data in memory and hardware functions <a href="#ref3">[3]</a>. There is no special "I/O" instruction, there is only memory, and it happens that some of those "memory locations" are physically wired to pins that leave the chip.
</p>
<p>
    Under the hood, a few components make this possible:
</p>
<ul>
    <li><strong>Address space partitioning</strong>: the total space of 4 GB (on 32 bit systems) is divided into regions. On STM32, the peripheral region starts at <code>0x40000000</code> <a href="#ref1">[1]</a>.</li>
    <li><strong>Address decoder</strong>: a hardware block that works like a large chain of "if-then". When the CPU puts an address on the bus, the decoder identifies the range and asserts the select signal of the corresponding peripheral, instead of driving the RAM.</li>
    <li><strong>Peripheral buses (APB)</strong>: slower peripherals are connected through the <i>Advanced Peripheral Bus</i>, which uses signals such as <code>PENABLE</code> and <code>PWRITE</code> to translate CPU commands into actions on the hardware.</li>
    <li><strong>The <code>volatile</code> qualifier</strong>: at the C code level, it is mandatory to mark hardware addresses as <code>volatile</code>. This tells the compiler that the value may change due to external causes (the hardware), preventing it from optimizing away or removing reads and writes that "would look" redundant.</li>
</ul>

<h2 align="center" id="o-exploit">The Exploit</h2>
<p>
    The main thesis we are going to explore is very simple:
</p>
<ul>
    <li>
     Any security policy implemented in software ends in a memory write. Whoever controls that write does not need to convince the software of anything.
    </li>
</ul>
<p>
    The plan of the experiment is to climb in steps, each one more advanced than the previous, but without getting more expensive:
</p>
<ul>
    <li><strong>First</strong>, we write an honest firmware: the LED (on pin PB0) lights up when the button (on pin PA0) is pressed. Everything through registers, to make it explicit that "lighting the LED" is literally writing <code>1</code> into an address.</li>
    <li><strong>Then</strong>, we connect a debugger (through SWD) and write directly into the GPIO register, with the firmware frozen. The LED obeys our write, not the program.</li>
    <li><strong>Next</strong>, we turn the LED into an "electronic lock" protected by an authentication variable, <code>access_granted</code>, and we show two ways to defeat the authentication without ever getting the password right.</li>
    <li><strong>Finally</strong>, we enable the <i>Readout Protection</i> (RDP), the defense that blocks exactly this debug access and we explain why it is only a logical barrier.</li>
</ul>
<p>
    Debug access (SWD/JTAG) is the key piece. It exposes a debug bus that sees the same memory map as the CPU, including the peripheral region. With it, it is possible to read and write MMIO registers directly through the <i>Debug Access Port</i>, without executing a single instruction on the target. In other words: <strong>remote MMIO</strong>.
</p>

<h2 align="center">Project Structure</h2>
<p>
    The hardware is deliberately cheap and simple: a Blue Pill (STM32F103C8T6), an ST-Link V2 clone to flash and debug, an LED with a 220&nbsp;Ω resistor, a button with a 10&nbsp;kΩ <i>pull-down</i> resistor, and a breadboard. Figure&nbsp;1 shows the circuit assembled at rest, the LED off. Figure&nbsp;2 shows the same circuit with the button pressed, lighting the LED the "legitimate" way.
</p>
<p align="center">
  <img src="/blog/practical-mmio/01.png" height="400" width="400" alt="Assembled circuit with the LED off">
</p>
<p align="center">
  <img src="/blog/practical-mmio/02.png" height="400" width="400" alt="Circuit with the button pressed and the LED on">
</p>
<p>
    The complete schematic explains the connections. PB0 drives the LED in series with the 220&nbsp;Ω resistor down to GND; the button connects 3V3 to PA0, which is held low by the 10&nbsp;kΩ <i>pull-down</i>; and the SWD connector (SWDIO/SWCLK, plus 3V3 and GND) is our entry door for the attack.
</p>
<p align="center">
  <img src="/blog/practical-mmio/trava-mmio.svg" height="600" width="700" alt="Schematic of the project in KiCad">
</p>
<p>
   Every line is a 32 bit write into a physical address. The addresses come straight from the STM32F103 <i>Reference Manual</i> <a href="#ref1">[1]</a>: <code>RCC_APB2ENR</code> at <code>0x40021018</code> (turns on the GPIO clock), <code>GPIOB</code> at <code>0x40010C00</code> and <code>GPIOA</code> at <code>0x40010800</code>.
</p>

```c
#include <stdint.h>

/* 'volatile' is MANDATORY: it stops the compiler from optimizing/removing
 * reads and writes on hardware addresses. */
#define RCC_APB2ENR (*(volatile uint32_t *)0x40021018)
#define GPIOA_CRL   (*(volatile uint32_t *)0x40010800)
#define GPIOA_IDR   (*(volatile uint32_t *)0x40010808)
#define GPIOB_CRL   (*(volatile uint32_t *)0x40010C00)
#define GPIOB_ODR   (*(volatile uint32_t *)0x40010C0C)  /* <- exploit target */
#define GPIOB_BSRR  (*(volatile uint32_t *)0x40010C10)
#define GPIOB_BRR   (*(volatile uint32_t *)0x40010C14)

static void delay(volatile uint32_t n){ while(n--){ __asm__("nop"); } }

int main(void)
{
    /* 1) Turn on the clock of GPIOA (bit 2) and GPIOB (bit 3). */
    RCC_APB2ENR |= (1u << 2) | (1u << 3);

    /* 2) PB0 = push-pull output 2MHz  (nibble 0b0010). */
    GPIOB_CRL &= ~0xFu;
    GPIOB_CRL |=  0x2u;

    /* 3) PA0 = floating input  (nibble 0b0100). External 10k pull-down. */
    GPIOA_CRL &= ~0xFu;
    GPIOA_CRL |=  0x4u;

    while (1) {
        if (GPIOA_IDR & (1u << 0))     /* button pressed? */
            GPIOB_BSRR = (1u << 0);     /* LED ON  */
        else
            GPIOB_BRR  = (1u << 0);     /* LED OFF */
        delay(2000);
    }
}
```

<p>
    There is no "magic LED function". There is the line <code>GPIOB_BSRR = (1u &lt;&lt; 0)</code> writing into the address <code>0x40010C10</code>. The hardware turns the pin on because a number showed up there. This is pure MMIO, and it can be proven with a multimeter.
</p>

<h2 align="center">The Exploits in Action</h2>
<p>
    Up to here, it is <i>Embedded</i>. Now it becomes <i>Hardware Hacking</i>. The question we are going to answer is: besides the firmware, is it possible to write into that address?
</p>
<p>
    With the debugger connected through SWD, we freeze the CPU (so the main loop does not undo our write) and we write into the GPIO register. In STM32CubeIDE, this is done through the <i>Expressions</i> window, which treats the address as a plain integer and avoids the byte order confusion of the raw memory window. Writing <code>1</code> into the expression that points to BSRR, the LED lights up:
</p>

```c
/* Written live by the debugger, with the firmware frozen: */
*(volatile unsigned int*)0x40010C10 = 1;   /* BSRR: turns PB0 on */
```

<p align="center">
  <img src="/blog/practical-mmio/03.png" width="1000" alt="Exploit 1: lighting the LED from the debugger by writing to 0x40010C10">
</p>
<p>
    The result is Figure&nbsp;4: the LED on <strong>without the button being pressed</strong>. The firmware was not modified, was not recompiled, and the loop keeps running thinking it is in control, but the physical state of the pin no longer obeys the logic of the program. We controlled the hardware by writing a number into a memory address, skipping the entire logic of the software.
</p>
<p align="center">
  <img src="/blog/practical-mmio/04.png" height="420" width="640" alt="Circuit with the LED on without the button pressed, result of the exploit">
</p>
<p>
    To show that this is serious, we change the semantics: the LED becomes an "electronic lock" that only opens if a variable <code>access_granted</code> is <code>1</code>. That variable should only become <code>1</code> when the "correct password" is typed, something that in our demo never happens through the button.
</p>

```c
#include <stdint.h>

#define RCC_APB2ENR (*(volatile uint32_t *)0x40021018)
#define GPIOA_CRL   (*(volatile uint32_t *)0x40010800)
#define GPIOA_IDR   (*(volatile uint32_t *)0x40010808)
#define GPIOB_CRL   (*(volatile uint32_t *)0x40010C00)
#define GPIOB_BSRR  (*(volatile uint32_t *)0x40010C10)
#define GPIOB_BRR   (*(volatile uint32_t *)0x40010C14)

static void delay(volatile uint32_t n){ while(n--){ __asm__("nop"); } }

/* State of the "lock". It only opens if this becomes 1. */
volatile uint32_t access_granted = 0;

volatile uint32_t senha_digitada = 0;
#define SENHA_CORRETA 0x00C0FFEE

int main(void)
{
    RCC_APB2ENR |= (1u << 2) | (1u << 3);
    GPIOB_CRL &= ~0xFu; GPIOB_CRL |= 0x2u;   /* PB0 = output (lock/relay) */
    GPIOA_CRL &= ~0xFu; GPIOA_CRL |= 0x4u;   /* PA0 = input (sensor/button) */

    while (1) {
        /* "authentication check": the button alone never gets the password right */
        if (GPIOA_IDR & (1u << 0))
            senha_digitada += 1;

        if (senha_digitada == SENHA_CORRETA)
            access_granted = 1;

        /* The lock only opens with authorization. */
        if (access_granted)
            GPIOB_BSRR = (1u << 0);   /* UNLOCKED -> LED on  */
        else
            GPIOB_BRR  = (1u << 0);   /* LOCKED   -> LED off */

        delay(2000);
    }
}
```

<p>
    And here are the two paths of the attacker, both with the debugger:
</p>
<ul>
    <li><strong>Exploit 1 — underneath the logic</strong>: ignore the whole authentication and write straight into the actuator, <code>*(volatile unsigned int*)0x40010C10 = 1</code>. The lock opens even with <code>access_granted</code> holding <code>0</code>. That is what we already did in Figures 3 and 4.</li>
    <li><strong>Exploit 2 — on top of the logic</strong>: lie to the decision variable. Since the debugger has the symbol table, it is enough to reference the variable by name and overwrite it: <code>access_granted = 1</code>. The check was never satisfied — we merely overwrote its result in RAM.</li>
</ul>
<p align="center">
  <img src="/blog/practical-mmio/05.png" width="1000" alt="Exploit 2: setting access_granted = 1 from the debugger">
</p>
<p>
    It does not matter how robust the authentication logic in software is, if the final actuator is MMIO and the attacker has debug, the lock can be opened on top of the decision variable (Exploit&nbsp;2) or underneath it, straight into the register (Exploit&nbsp;1). This same concept shows up literally in analyses of embedded malware, where an agent with access to the debug bus rewrites peripheral state and variables at runtime, changing the behavior of the device without ever modifying the official firmware.
</p>

<h2 align="center">The Defense: Readout Protection</h2>
<p>
    Why were the attacks trivial? Because the Blue Pill leaves the factory with debug fully open. The countermeasure that exists on STM32 is the <i>Readout Protection</i> (RDP), configured through the Flash <i>option bytes</i> <a href="#ref4">[4]</a>. Enabling RDP Level 1 through STM32CubeProgrammer, we write the protection byte and the board starts refusing read access through debug.
</p>
<p align="center">
  <img src="/blog/practical-mmio/06.png" height="420" width="640" alt="Enabling RDP level 1 in STM32CubeProgrammer">
</p>
<div class="warning">
    <strong>Careful:</strong> use only Level 1, which is reversible (going back to Level 0 triggers a <i>mass erase</i> that wipes the firmware, but unlocks the board). <strong>Never</strong> select Level 2: it disables SWD/JTAG permanently and there is no way back.
</div>
<p>
    With RDP active, trying to read the Flash at <code>0x08000000</code> — the same kind of dump an attacker would do — results in access denied. Figure&nbsp;7 shows the "Error: Data read failed": the wall that RDP raises against reading the firmware.
</p>
<p align="center">
  <img src="/blog/practical-mmio/07.png" height="420" width="640" alt="Access denied when trying to read 0x08000000 with RDP active">
</p>
<p>
    And here is a very important detail, notice that RDP is in fact a <strong>bit in an option bytes register</strong>, read by the CPU at boot, that decides whether debug is released. It is, once again, an MMIO read. It is a <strong>logical</strong> barrier, not a physical one. And that is exactly why the <i>voltage glitching</i> attack exists: an electrical pulse at the right moment makes the CPU "read the wrong value" of that bit and release debug even with RDP turned on <a href="#ref6">[6]</a>. Researchers have already demonstrated, in detail, how to take down the readout protection of STM32 microcontrollers of this family <a href="#ref7">[7]</a>. In other words: the logical defense we just enabled can be broken by hardware. But that is the story of the next post.
</p>

<hr>

<h2 align="center" id="references">References and Readings</h2>
<ol>
    <li id="ref1">STMicroelectronics — RM0008, Reference Manual STM32F101xx/102xx/103xx/105xx/107xx - <a href="https://www.st.com/resource/en/reference_manual/rm0008-stm32f101xx-stm32f102xx-stm32f103xx-stm32f105xx-and-stm32f107xx-advanced-armbased-32bit-mcus-stmicroelectronics.pdf">https://www.st.com/resource/en/reference_manual/rm0008-...pdf</a></li>
    <li id="ref2">STMicroelectronics — STM32F103x8/xB Datasheet - <a href="https://www.st.com/resource/en/datasheet/stm32f103c8.pdf">https://www.st.com/resource/en/datasheet/stm32f103c8.pdf</a></li>
    <li id="ref3">Arm — Cortex-M3 Technical Reference Manual - <a href="https://developer.arm.com/documentation/ddi0337/latest/">https://developer.arm.com/documentation/ddi0337/latest/</a></li>
    <li id="ref4">STMicroelectronics — PM0075, STM32F10xxx Flash Memory Programming Manual (option bytes / RDP) - <a href="https://www.st.com/resource/en/programming_manual/pm0075-stm32f10xxx-flash-memory-microcontrollers-stmicroelectronics.pdf">https://www.st.com/resource/en/programming_manual/pm0075-...pdf</a></li>
    <li id="ref5">OpenOCD — User's Guide (<code>mdw</code>/<code>mww</code> commands and memory access through SWD) - <a href="https://openocd.org/doc/html/index.html">https://openocd.org/doc/html/index.html</a></li>
    <li id="ref6">NewAE / ChipWhisperer — Documentation on fault injection and voltage glitching - <a href="https://chipwhisperer.readthedocs.io/en/latest/">https://chipwhisperer.readthedocs.io/en/latest/</a></li>
    <li id="ref7">J. Obermaier, S. Tatschner — "Shedding too much Light on a Microcontroller's Firmware Protection" (USENIX WOOT '17) - <a href="https://www.usenix.org/conference/woot17/workshop-program/presentation/obermaier">https://www.usenix.org/conference/woot17/workshop-program/presentation/obermaier</a></li>
</ol>
