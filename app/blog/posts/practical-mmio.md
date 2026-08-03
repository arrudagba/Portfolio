---
title: "MMIO na Prática: Hackeando um Firmware Sem Tocar no Código"
date: "08-03-2026"
slug: "practical-mmio"
tag: ["mmio", "embedded", "hardware-hacking", "stm32"]
time: "12 min"
description: "Este post constrói, do zero e sem HAL, um firmware bare-metal para o STM32F103 que controla um LED através de registradores mapeados em memória (MMIO). Em seguida, demonstra na prática como um atacante com acesso de debug altera o comportamento do hardware sem recompilar nada — do simples toggle de um GPIO ao bypass de uma autenticação em software — e termina com a defesa: o Readout Protection. Um passeio pelo 'teorema fundamental dos sistemas embarcados' e por que ele é, ao mesmo tempo, uma bênção de engenharia e uma superfície de ataque."
---
<p align="center">
  <img src="/blog/practical-mmio/01.png" height="400" width="400" alt="Circuito montado com o LED desligado">
</p>

<h2 align="center">Introdução</h2>
<h3>Propósito</h3>
Neste post, vamos sair do mundo abstrato do software e descer até o ponto exato em que o código encosta no mundo físico: a <i>Memory Mapped I/O</i> (MMIO). Vamos construir um firmware minúsculo para uma placa STM32F103 ("Blue Pill") que acende um LED ao apertar um botão — só que escrevendo direto nos registradores de hardware, sem nenhuma biblioteca HAL. Depois, vamos vestir o chapéu do atacante e mostrar como qualquer pessoa com acesso à interface de debug consegue alterar o comportamento do hardware sem recompilar o firmware, sem saber a senha, e sem que o programa em execução perceba. No fim, ativamos a defesa que existe justamente para barrar isso — e explicamos por que ela também é, no fundo, apenas mais um bit na memória.

<div class="warning">
    <strong>Aviso:</strong> Este post é estritamente educacional. Todas as técnicas foram executadas em hardware próprio — uma Blue Pill de ~R$25 — com o único objetivo de estudo. Obter acesso de debug a dispositivos de terceiros sem autorização é ilegal. Faça seus próprios experimentos, no seu próprio hardware, e assuma a responsabilidade pelo que fizer.
</div>

<div class="note">
    <strong>Nota:</strong> Se você já sabe o que é MMIO e conhece o modelo de memória dos microcontroladores Cortex-M, sinta-se à vontade para pular direto para a seção <a href="#o-exploit-a-ideia">O Exploit: A Ideia</a>.
</div>

<h3>O que é Memory Mapped I/O?</h3>
<p>
    A MMIO é o mecanismo fundamental que permite ao software controlar hardware físico através do sistema de memória. Em microcontroladores baseados em Armv7-M, como o Cortex-M3 da nossa Blue Pill, os registradores dos periféricos — GPIO, UART, timers — são mapeados no <strong>mesmo espaço de endereçamento</strong> da RAM e da Flash. Isso significa que o processador usa as mesmas instruções de leitura e escrita, <code>LDR</code> e <code>STR</code>, para manipular tanto dados na memória quanto funções de hardware <a href="#ref3">[3]</a>. Não existe uma instrução especial de "I/O": existe apenas memória, e acontece de algumas dessas "posições de memória" estarem fisicamente ligadas a fios que saem do chip.
</p>
<p>
    Por baixo dos panos, alguns componentes tornam isso possível:
</p>
<ul>
    <li><strong>Particionamento do espaço de endereçamento</strong>: o espaço total de 4 GB (em sistemas de 32 bits) é dividido em regiões. Nos STM32, a região de periféricos começa em <code>0x40000000</code> <a href="#ref1">[1]</a>.</li>
    <li><strong>Decodificador de endereços</strong>: um bloco de hardware que funciona como uma grande cadeia de "se-então". Quando a CPU coloca um endereço no barramento, o decodificador identifica a faixa e ativa o sinal de seleção do periférico correspondente, em vez de acionar a RAM.</li>
    <li><strong>Barramentos de periféricos (APB)</strong>: periféricos mais lentos são conectados via <i>Advanced Peripheral Bus</i>, que usa sinais como <code>PENABLE</code> e <code>PWRITE</code> para traduzir comandos da CPU em ações no hardware.</li>
    <li><strong>O qualificador <code>volatile</code></strong>: no nível do código C, é obrigatório marcar endereços de hardware como <code>volatile</code>. Isso avisa o compilador que o valor pode mudar por causas externas (o hardware), impedindo que ele otimize ou elimine leituras e escritas que "pareceriam" redundantes.</li>
</ul>

<h3>O Teorema Fundamental dos Sistemas Embarcados</h3>
<p>
    A MMIO é frequentemente chamada de "teorema fundamental dos sistemas embarcados". Assim como o teorema fundamental do cálculo conecta a diferenciação e a integração, a MMIO conecta o mundo abstrato do software ao mundo físico do hardware através de um modelo único: controlar qualquer periférico, por mais complexo que seja — um LED, um motor, uma tela de laptop — se reduz à tarefa simples de gravar valores específicos em "caixas numeradas" no mapa de memória.
</p>
<p>
    É uma ideia elegante de engenharia. Mas repare no que ela implica do ponto de vista de segurança: se controlar hardware é <strong>escrever em endereços de memória</strong>, então qualquer coisa que dê a alguém controle sobre esses endereços — um bug de corrupção de memória, uma falha elétrica induzida, ou simplesmente uma interface de debug aberta — dá, potencialmente, controle sobre o hardware. É exatamente essa simetria que vamos explorar neste post.
</p>

<h2 align="center" id="o-exploit-a-ideia">O Exploit: A Ideia</h2>
<p>
    A tese que vamos demonstrar é simples de enunciar e desconfortável de aceitar:
</p>
<div class="note">
    <strong>Tese:</strong> Qualquer política de segurança implementada em software termina em uma escrita de memória. Quem controla essa escrita não precisa convencer o software de nada.
</div>
<p>
    O plano do experimento é subir em degraus, cada um mais avançado que o anterior, mas sem ficar mais caro:
</p>
<ul>
    <li><strong>Primeiro</strong>, escrevemos um firmware honesto: o LED (no pino PB0) acende quando o botão (no pino PA0) é pressionado. Tudo via registradores, para deixar explícito que "acender o LED" é literalmente escrever <code>1</code> em um endereço.</li>
    <li><strong>Depois</strong>, conectamos um depurador (via SWD) e escrevemos diretamente no registrador do GPIO, com o firmware congelado. O LED obedece à nossa escrita, não ao programa.</li>
    <li><strong>Em seguida</strong>, transformamos o LED em uma "trava eletrônica" protegida por uma variável de autenticação, <code>access_granted</code>, e mostramos dois jeitos de burlar a autenticação sem jamais acertar a senha.</li>
    <li><strong>Por fim</strong>, ativamos o <i>Readout Protection</i> (RDP), a defesa que bloqueia exatamente esse acesso de debug — e explicamos por que ela é apenas uma barreira lógica.</li>
</ul>
<p>
    O acesso de debug (SWD/JTAG) é a peça-chave. Ele expõe um barramento de depuração que enxerga o mesmo mapa de memória que a CPU, incluindo a região de periféricos. Com ele, é possível ler e escrever registradores MMIO diretamente através do <i>Debug Access Port</i>, sem executar uma única instrução no alvo. Em outras palavras: <strong>MMIO remoto</strong>.
</p>

<h2 align="center">Estrutura do Projeto</h2>
<p>
    O hardware é deliberadamente barato e simples: uma Blue Pill (STM32F103C8T6), um ST-Link V2 clone para gravar e depurar, um LED com resistor de 220&nbsp;Ω, um botão com resistor de <i>pull-down</i> de 10&nbsp;kΩ, e uma protoboard. A Figura&nbsp;1, no topo deste post, mostra o circuito montado em repouso — o LED apagado. A Figura&nbsp;2 mostra o mesmo circuito com o botão pressionado, acendendo o LED da forma "legítima".
</p>
<p align="center">
  <img src="/blog/practical-mmio/02.png" height="400" width="400" alt="Circuito com o botão pressionado e o LED aceso">
</p>
<p>
    O esquema elétrico completo, desenhado no KiCad, deixa as ligações explícitas: PB0 alimenta o LED em série com o resistor de 220&nbsp;Ω até o GND; o botão liga o 3V3 ao PA0, que é mantido em nível baixo pelo <i>pull-down</i> de 10&nbsp;kΩ; e o conector SWD (SWDIO/SWCLK, além de 3V3 e GND) é a nossa porta de entrada para o ataque.
</p>
<p align="center">
  <img src="/blog/practical-mmio/trava-mmio.svg" height="600" width="700" alt="Esquema elétrico do projeto no KiCad">
</p>
<p>
    O firmware não usa nenhuma biblioteca HAL. Cada linha é uma escrita de 32 bits em um endereço físico. Os endereços vêm direto do <i>Reference Manual</i> do STM32F103 <a href="#ref1">[1]</a>: <code>RCC_APB2ENR</code> em <code>0x40021018</code> (liga o clock dos GPIOs), o <code>GPIOB</code> em <code>0x40010C00</code> e o <code>GPIOA</code> em <code>0x40010800</code>.
</p>

```c
#include <stdint.h>

/* 'volatile' e OBRIGATORIO: impede o compilador de otimizar/apagar
 * leituras e escritas em enderecos de hardware. */
#define RCC_APB2ENR (*(volatile uint32_t *)0x40021018)
#define GPIOA_CRL   (*(volatile uint32_t *)0x40010800)
#define GPIOA_IDR   (*(volatile uint32_t *)0x40010808)
#define GPIOB_CRL   (*(volatile uint32_t *)0x40010C00)
#define GPIOB_ODR   (*(volatile uint32_t *)0x40010C0C)  /* <- alvo do exploit */
#define GPIOB_BSRR  (*(volatile uint32_t *)0x40010C10)
#define GPIOB_BRR   (*(volatile uint32_t *)0x40010C14)

static void delay(volatile uint32_t n){ while(n--){ __asm__("nop"); } }

int main(void)
{
    /* 1) Liga o clock de GPIOA (bit 2) e GPIOB (bit 3). */
    RCC_APB2ENR |= (1u << 2) | (1u << 3);

    /* 2) PB0 = saida push-pull 2MHz  (nibble 0b0010). */
    GPIOB_CRL &= ~0xFu;
    GPIOB_CRL |=  0x2u;

    /* 3) PA0 = entrada flutuante  (nibble 0b0100). Pull-down externo de 10k. */
    GPIOA_CRL &= ~0xFu;
    GPIOA_CRL |=  0x4u;

    while (1) {
        if (GPIOA_IDR & (1u << 0))     /* botao pressionado? */
            GPIOB_BSRR = (1u << 0);     /* LIGA o LED  */
        else
            GPIOB_BRR  = (1u << 0);     /* DESLIGA o LED */
        delay(2000);
    }
}
```

<p>
    Repare no ponto pedagógico: não existe uma "função mágica de LED". Existe a linha <code>GPIOB_BSRR = (1u &lt;&lt; 0)</code> escrevendo no endereço <code>0x40010C10</code>. O hardware liga o pino porque um número apareceu ali. Isso é o teorema fundamental em ação — e é possível provar com um multímetro.
</p>

<h2 align="center">Os Exploits em Ação</h2>
<p>
    Até aqui, é <i>Embedded</i>. Agora vira <i>Hardware Hacking</i>. A pergunta ofensiva é direta: e se, em vez do firmware, <strong>eu</strong> escrever nesse endereço?
</p>
<p>
    Com o depurador conectado via SWD, congelamos a CPU (para o loop principal não desfazer nossa escrita) e escrevemos no registrador do GPIO. No STM32CubeIDE, isso é feito pela janela <i>Expressions</i>, que trata o endereço como um inteiro comum e evita a confusão de ordem de bytes da janela de memória bruta. Escrevendo <code>1</code> na expressão que aponta para o BSRR, o LED acende:
</p>

```c
/* Escrito ao vivo pelo depurador, com o firmware congelado: */
*(volatile unsigned int*)0x40010C10 = 1;   /* BSRR: liga o PB0 */
```

<p align="center">
  <img src="/blog/practical-mmio/03.png" height="420" width="640" alt="Exploit 1: acendendo o LED pelo depurador escrevendo em 0x40010C10">
</p>
<p>
    O resultado é a Figura&nbsp;4: o LED aceso <strong>sem que o botão esteja pressionado</strong>. O firmware não foi alterado, não foi recompilado, e o loop continua rodando achando que está no controle — mas o estado físico do pino já não obedece mais à lógica do programa. Controlamos o hardware escrevendo um número em um endereço de memória, pulando toda a lógica do software.
</p>
<p align="center">
  <img src="/blog/practical-mmio/04.png" height="420" width="640" alt="Circuito com o LED aceso sem o botão pressionado, resultado do exploit">
</p>
<p>
    Para mostrar que isto é sério, trocamos a semântica: o LED vira uma "trava eletrônica" que só abre se uma variável <code>access_granted</code> for <code>1</code>. Essa variável só deveria virar <code>1</code> quando a "senha correta" fosse digitada — algo que, no nosso demo, nunca acontece pelo botão.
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

/* Estado da "trava". So abre se isto virar 1. */
volatile uint32_t access_granted = 0;

/* A senha correta. No demo, ninguem vai acerta-la pelo botao. */
volatile uint32_t senha_digitada = 0;
#define SENHA_CORRETA 0x00C0FFEE

int main(void)
{
    RCC_APB2ENR |= (1u << 2) | (1u << 3);
    GPIOB_CRL &= ~0xFu; GPIOB_CRL |= 0x2u;   /* PB0 = saida (trava/rele) */
    GPIOA_CRL &= ~0xFu; GPIOA_CRL |= 0x4u;   /* PA0 = entrada (sensor/botao) */

    while (1) {
        /* "verificacao de autenticacao": o botao sozinho nunca acerta a senha */
        if (GPIOA_IDR & (1u << 0))
            senha_digitada += 1;

        if (senha_digitada == SENHA_CORRETA)
            access_granted = 1;

        /* A trava so abre com autorizacao. */
        if (access_granted)
            GPIOB_BSRR = (1u << 0);   /* DESTRAVA -> LED aceso  */
        else
            GPIOB_BRR  = (1u << 0);   /* TRAVADO  -> LED apagado */

        delay(2000);
    }
}
```

<p>
    E aqui estão os dois caminhos do atacante, ambos com o depurador:
</p>
<ul>
    <li><strong>Exploit 1 — por baixo da lógica</strong>: ignorar a autenticação inteira e escrever direto no atuador, <code>*(volatile unsigned int*)0x40010C10 = 1</code>. A trava abre mesmo com <code>access_granted</code> valendo <code>0</code>. Foi o que já fizemos nas Figuras 3 e 4.</li>
    <li><strong>Exploit 2 — por cima da lógica</strong>: mentir para a variável de decisão. Como o depurador tem a tabela de símbolos, basta referenciar a variável pelo nome e sobrescrevê-la: <code>access_granted = 1</code>. A verificação nunca foi satisfeita — apenas sobrescrevemos o resultado dela na RAM.</li>
</ul>
<p align="center">
  <img src="/blog/practical-mmio/05.png" height="420" width="640" alt="Exploit 2: setando access_granted = 1 pelo depurador">
</p>
<p>
    A conclusão é a nossa tese, provada com as próprias mãos: não importa quão robusta seja a lógica de autenticação em software. Se o atuador final é MMIO e o atacante tem debug, dá para abrir a trava por cima da variável de decisão (Exploit&nbsp;2) ou por baixo dela, direto no registrador (Exploit&nbsp;1). A autenticação, nesse cenário, é decorativa. Esse mesmo conceito aparece literalmente em análises de malware embarcado, onde um agente com acesso ao barramento de debug reescreve estado de periféricos e variáveis em tempo de execução, alterando o comportamento do dispositivo sem nunca modificar o firmware oficial.
</p>

<h2 align="center">A Defesa: Readout Protection</h2>
<p>
    Por que os ataques foram triviais? Porque a Blue Pill sai de fábrica com o debug totalmente aberto. A contramedida existente nos STM32 é o <i>Readout Protection</i> (RDP), configurado pelos <i>option bytes</i> da Flash <a href="#ref4">[4]</a>. Ativando o RDP Nível 1 pelo STM32CubeProgrammer, gravamos o byte de proteção e a placa passa a recusar o acesso de leitura via debug.
</p>
<p align="center">
  <img src="/blog/practical-mmio/06.png" height="420" width="640" alt="Ativando o RDP nível 1 no STM32CubeProgrammer">
</p>
<div class="warning">
    <strong>Cuidado:</strong> use apenas o Nível 1, que é reversível (voltar para o Nível 0 dispara um <i>mass erase</i> que apaga o firmware, mas destrava a placa). <strong>Nunca</strong> selecione o Nível 2: ele desabilita o SWD/JTAG permanentemente e não tem volta.
</div>
<p>
    Com o RDP ativo, tentar ler a Flash em <code>0x08000000</code> — o mesmo tipo de dump que um atacante faria — resulta em acesso negado. A Figura&nbsp;7 mostra o "Error: Data read failed": a parede que o RDP levanta contra a leitura do firmware.
</p>
<p align="center">
  <img src="/blog/practical-mmio/07.png" height="420" width="640" alt="Acesso negado ao tentar ler 0x08000000 com RDP ativo">
</p>
<p>
    E aqui está o detalhe que fecha o círculo: repare no que o RDP realmente é. Um <strong>bit em um registrador de option bytes</strong>, lido pela CPU no boot, que decide se libera o debug. É, de novo, uma leitura de MMIO. É uma barreira <strong>lógica</strong>, não física. E é justamente por isso que existe o ataque de <i>voltage glitching</i>: um pulso elétrico no momento certo faz a CPU "ler o valor errado" desse bit e liberar o debug mesmo com o RDP ligado <a href="#ref6">[6]</a>. Pesquisadores já demonstraram, em detalhe, como derrubar a proteção de leitura de microcontroladores STM32 dessa família <a href="#ref7">[7]</a>. Ou seja: a defesa lógica que acabamos de ativar pode ser quebrada por hardware. Mas essa é a história do próximo post.
</p>

<hr>

<h2 align="center" id="references">Referências e Leituras</h2>
<ol>
    <li id="ref1">STMicroelectronics — RM0008, Reference Manual STM32F101xx/102xx/103xx/105xx/107xx - <a href="https://www.st.com/resource/en/reference_manual/rm0008-stm32f101xx-stm32f102xx-stm32f103xx-stm32f105xx-and-stm32f107xx-advanced-armbased-32bit-mcus-stmicroelectronics.pdf">https://www.st.com/resource/en/reference_manual/rm0008-...pdf</a></li>
    <li id="ref2">STMicroelectronics — STM32F103x8/xB Datasheet - <a href="https://www.st.com/resource/en/datasheet/stm32f103c8.pdf">https://www.st.com/resource/en/datasheet/stm32f103c8.pdf</a></li>
    <li id="ref3">Arm — Cortex-M3 Technical Reference Manual - <a href="https://developer.arm.com/documentation/ddi0337/latest/">https://developer.arm.com/documentation/ddi0337/latest/</a></li>
    <li id="ref4">STMicroelectronics — PM0075, STM32F10xxx Flash Memory Programming Manual (option bytes / RDP) - <a href="https://www.st.com/resource/en/programming_manual/pm0075-stm32f10xxx-flash-memory-microcontrollers-stmicroelectronics.pdf">https://www.st.com/resource/en/programming_manual/pm0075-...pdf</a></li>
    <li id="ref5">OpenOCD — User's Guide (comandos <code>mdw</code>/<code>mww</code> e acesso de memória via SWD) - <a href="https://openocd.org/doc/html/index.html">https://openocd.org/doc/html/index.html</a></li>
    <li id="ref6">NewAE / ChipWhisperer — Documentação sobre fault injection e voltage glitching - <a href="https://chipwhisperer.readthedocs.io/en/latest/">https://chipwhisperer.readthedocs.io/en/latest/</a></li>
    <li id="ref7">J. Obermaier, S. Tatschner — "Shedding too much Light on a Microcontroller's Firmware Protection" (USENIX WOOT '17) - <a href="https://www.usenix.org/conference/woot17/workshop-program/presentation/obermaier">https://www.usenix.org/conference/woot17/workshop-program/presentation/obermaier</a></li>
</ol>