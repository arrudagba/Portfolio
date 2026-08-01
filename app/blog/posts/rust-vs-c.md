---
title: "Rust vs. C: Quantifying Memory Safety in Critical Systems"
date: "02-19-2025"
slug: "rust-vs-c"
tag: ["rust", "c"]
time: "15 min"
description: "This blog post compares memory safety in Rust and C, focusing on vulnerabilities like buffer overflows and use-after-free errors. It highlights Rust's ownership model and compile-time checks as key advantages over C in reducing memory-related bugs. The analysis offers insights for developers and organizations prioritizing system reliability and security in critical applications."
---
<p align="center">
  <img src="/blog/rust-vs-c/01.png" height="350" width="350" alt="First">
</p>

<h2 align="center">Introduction</h2>
<h3>Purpose</h3>
In this post, we will perform an objective assessment of Rust vs C, looking at those in the critical system context of memory safety, being environments where software failure could bring catastrophic outcomes. Language design, real-world vulnerabilities, and quantitative data will show how Rust's compile-time guarantees help avoid pitfalls inherent to C's manual memory management and why this is critical to such industries as aerospace, healthcare, and embedded systems.

<div class="warning">
    <strong>Warning:</strong> This post (although very reliable) is heavily influenced by my personal opinions, based on my experiences using both languages and my studies on the topic. Don't take anything from here as an absolute truth, have your own experiences and carry out your own studies.
</div>

<div class="note">
    <strong>Note:</strong> If you're already familiar with what <i>Memory-Related Vulnerabilities</i> are and the basics of <i>Memory Safety</i>, feel free to skip ahead to the <a href="#rust-vs-c-language-mechanisms-for-memory-safety">Rust vs. C: Language Mechanisms for Memory Safety</a> section.
</div>

<h3>What is Memory Safety?</h3>
<p>
    Memory safety characterizes a programming language or environment that enables a program to write to and read from the main memory in a reliable and known manner in such a way that it does not give rise to crashes, security exploits, or erratic behavior. Memory-safe languages and environments guarantee that such pitfalls as writing to arbitrary places in memory, writing outside memory bounds allocated, or dereferencing already freed memory cannot happen. Such protections are a must have for building dependable and safe programs, especially in spheres where failure means severe consequences.
</p>

<h3>Why Memory Safety Matters in Critical Systems</h3>
<p>
    In systems where human lives, infrastructure, or sensitive data are at stake, memory safety is not just a luxury—it is a necessity. For example:
</p>
<ul>
    <li><b>Aerospace</b>: A single buffer overflow in flight control software could destabilize an aircraft, potentially leading to catastrophic outcomes.</li>
    <li><b>Medical Devices</b>: A dangling pointer in a pacemaker's firmware might trigger fatal malfunctions, endangering patients' lives.</li>
    <li><b>Embedded Systems</b>: Memory leaks in industrial controllers could halt production lines, resulting in significant financial losses and operational disruptions.</li>
</ul>
<p>
    In such domains, reliability is non-negotiable. Resilience to crashes, exploits, and unpredictable behavior directly depends on memory safety.
</p>

<h3>The Risks of Memory-Related Vulnerabilities</h3>
<p>
    Memory-unsafe code, such as that written in C or C++, can introduce insidious and serious risks:
</p>
<ul>
    <li><b>Buffer Overflows</b>: Writing beyond allocated memory can corrupt data or expose systems to remote code execution attacks (e.g., the 2003 Slammer worm exploited a SQL Server buffer overflow).</li>
    <li><b>Use-After-Free</b>: Accessing deallocated memory can crash systems or create exploitable gaps (e.g., the 2019 Linux kernel privilege escalation <a href="https://nvd.nist.gov/vuln/detail/CVE-2019-8912">CVE-2019-8912</a>).</li>
    <li><b>Null Dereferences</b>: Unchecked null pointers lead to undefined behavior, often crashing programs abruptly.</li>
</ul>
<p>
    These vulnerabilities dominate lists like <a href="https://cwe.mitre.org/top25/archive/2024/2024_cwe_top25.html">MITRE’s Top 25 Most Dangerous Software Weaknesses</a>, underscoring why memory safety demands urgent attention in critical software.
</p>
<p>
    Memory safety mechanisms, such as those found in languages like Rust or managed environments like Java and Python, help mitigate these risks by enforcing strict rules on memory access and management. This ensures that programs operate within safe boundaries, reducing the likelihood of critical failures and security breaches.
</p>

<h2 align="center" id="rust-vs-c-language-mechanisms-for-memory-safety">Rust vs. C: Language Mechanisms for Memory Safety</h2>
<p>First of all, we need to compare how Rust and C handles memory management and safety:</p>

<h3>C: Manual Memory Management and Risks</h3>
<p>C gives developers fine-grained control over memory but places the burden of safety entirely on the programmer. Key features and risks include:</p>

<ul>
    <li><strong>Manual Memory Allocation/Deallocation</strong>:
        <ul>
            <li><code>malloc</code>, <code>calloc</code>, <code>realloc</code>: Dynamically allocate memory on the heap.</li>
            <li><code>free</code>: Explicitly deallocate memory. Forgetting to call <code>free</code> leads to <strong>memory leaks</strong>.</li>
            <li>Example risk: Double-free errors (calling <code>free</code> on the same pointer twice) or use-after-free (accessing freed memory).</li>
        </ul>
    </li>
    <li><strong>Pointers and Direct Memory Access</strong>:
        <ul>
            <li>Raw pointers allow direct memory manipulation, but misuse can cause:
                <ul>
                    <li><strong>Dangling pointers</strong>: Pointers referencing invalid memory.</li>
                    <li><strong>Buffer overflows</strong>: Writing beyond allocated memory (e.g., in arrays).</li>
                </ul>
            </li>
        </ul>
    </li>
    <li><strong>No Built-in Safety Mechanisms</strong>:
        <ul>
            <li>C compilers do not enforce memory safety checks. Undefined behavior (UB) arises from mistakes like null pointer dereferencing or out-of-bounds access.</li>
        </ul>
    </li>
    <li><strong>Tooling Mitigations</strong>:
        <ul>
            <li>Developers rely on external tools (e.g., <strong>Valgrind</strong>, <strong>AddressSanitizer</strong>) to detect leaks or memory corruption.</li>
            <li>Static analyzers (e.g., <strong>Clang Static Analyzer</strong>) help identify potential issues, but these are not part of the language itself.</li>
        </ul>
    </li>
    <li><strong>Flexibility vs. Risk</strong>:
        <ul>
            <li>C’s minimalism allows unparalleled control over hardware, making it ideal for low-level systems. However, this comes at the cost of frequent memory-related bugs in complex codebases.</li>
        </ul>
    </li>
</ul>

<h3>Rust: Compiler-Enforced Memory Safety</h3>
<p>Rust eliminates common memory errors <em>at compile time</em> through a unique ownership system and strict compile-time checks, without garbage collection.</p>

<ul>
    <li><strong>Ownership Model</strong>:
        <ul>
            <li><strong>Single Ownership</strong>: Each value has one owner. When the owner goes out of scope, memory is automatically freed (via <strong>RAII</strong>).</li>
            <li><strong>Move Semantics</strong>: Ownership can be transferred ("moved"), invalidating the original variable to prevent duplicates.</li>
            <li>Example: <code>let s1 = String::from("hello"); let s2 = s1;</code> (s1 is now invalid).</li>
        </ul>
    </li>
    <li><strong>Borrowing and References</strong>:
        <ul>
            <li><strong>Immutable vs. Mutable References</strong>: You can have either:
                <ul>
                    <li>Multiple immutable references (<code>&T</code>), <strong>or</strong></li>
                    <li>One mutable reference (<code>&mut T</code>), but not both simultaneously.</li>
                </ul>
            </li>
            <li>Prevents data races and aliasing issues at compile time.</li>
        </ul>
    </li>
    <li><strong>Lifetimes</strong>:
        <ul>
            <li>Annotations (e.g., <code>'a</code>) ensure references remain valid for their entire scope.</li>
            <li>The compiler rejects code with dangling references.</li>
        </ul>
    </li>
    <li><strong>Smart Pointers</strong>:
        <ul>
            <li>Types like <code>Box&lt;T&gt;</code> (heap allocation), <code>Rc&lt;T&gt;</code> (reference counting), and <code>Arc&lt;T&gt;</code> (thread-safe reference counting) manage memory safely.</li>
            <li><code>Mutex&lt;T&gt;</code> and <code>RwLock&lt;T&gt;</code> enforce safe concurrent access.</li>
        </ul>
    </li>
    <li><strong>No Null or Dangling Pointers</strong>:
        <ul>
            <li><strong><code>Option&lt;T&gt;</code></strong> replaces nulls, forcing explicit handling of "no value" cases.</li>
            <li><strong>Unsafe Code</strong>: Restricted to explicitly marked <code>unsafe</code> blocks for low-level operations (e.g., raw pointers), isolating risky code.</li>
        </ul>
    </li>
    <li><strong>Compile-Time Guarantees</strong>:
        <ul>
            <li>The <strong>borrow checker</strong> enforces ownership and borrowing rules during compilation, eliminating runtime overhead for safety checks.</li>
        </ul>
    </li>
</ul>

<h3 id="comparison">Key Differences</h3>
<table>
    <thead>
        <tr>
            <th>Feature</th>
            <th>C</th>
            <th>Rust</th>
        </tr>
    </thead>
    <tbody>
        <tr>
            <td><strong>Memory Management</strong></td>
            <td>Manual (<code>malloc</code>/<code>free</code>)</td>
            <td>Automatic via ownership/RAII</td>
        </tr>
        <tr>
            <td><strong>Safety Checks</strong></td>
            <td>Runtime tools (optional)</td>
            <td>Compile-time enforcement</td>
        </tr>
        <tr>
            <td><strong>Pointers</strong></td>
            <td>Raw pointers, prone to misuse</td>
            <td>References checked by borrow checker</td>
        </tr>
        <tr>
            <td><strong>Concurrency</strong></td>
            <td>Prone to data races</td>
            <td>Safe concurrency via ownership rules</td>
        </tr>
        <tr>
            <td><strong>Null Handling</strong></td>
            <td>Explicit null pointers</td>
            <td><code>Option&lt;T&gt;</code> enforces null safety</td>
        </tr>
        <tr>
            <td><strong>Overhead</strong></td>
            <td>Minimal runtime overhead</td>
            <td>No runtime GC; compile-time checks only</td>
        </tr>
        <tr>
            <td><strong>Learning Curve</strong></td>
            <td>Simple syntax, complex safety pitfalls</td>
            <td>Steeper due to ownership rules, also, the deeper you delve into the language, the more difficulty you may have with technical concepts</td>
        </tr>
    </tbody>
</table>

<h2 align="center">Quantitative Comparisons</h2>

<h3>Vulnerability Statistics</h3>

<h4>C/C++ Projects: A Legacy of Memory-Related CVEs</h4>
<p>Memory safety vulnerabilities dominate historical CVEs in C/C++. For example:</p>
<ul>
    <li>
        <a href="https://nvd.nist.gov/vuln/detail/cve-2021-42574"><strong>CVE-2021-42574</strong></a>. This vulnerability involves the use of bidirectional Unicode codepoints in source code, which could lead to discrepancies between reviewed and compiled code. Rust introduced lints in version 1.56.1 to detect and reject such codepoints, mitigating the risk of this attack.
    </li>
    <li>
        Studies estimate that <strong>70% of critical vulnerabilities</strong> in Microsoft Products stem from memory safety issues <a href="#ref1">[1]</a>
    </li>
    <li>
        The Linux kernel, predominantly written in C, reported over <strong>1,858 CVEs</strong> in the past decade, much of them memory-related, including high-severity exploits in networking and driver subsystems <a href="#ref2">[2]</a>
    </li>
</ul>

<h3>Case Studies</h3>

<h4>1. Rust Adoption in Critical Systems</h4>
<ul>
    <li>
        <strong>Aerospace: Gama Space</strong><br>
        Gama Space is a company that specializes in developing innovative solutions for satellite and space technology applications. Gama specializes in the development of solar sails. Gama employs Rust to enhance the reliability and performance of software systems used in space missions <a href="#ref3">[3]</a>
    </li>
    <li>
        <strong>Embedded Systems: Volvo’s Automotive Software</strong><br>
        Volvo is using the Rust programming language to develop new software for its cars <a href="#ref3">[3]</a>
    </li>
</ul>

<h4>2. Rewriting Codes to Rust</h4>
<ul>
    <li>
        <strong>Servo Browser Engine</strong><br>
        Mozilla’s Servo project replaced C++ components with Rust, eliminating all use-after-free and buffer overflow vulnerabilities in its rendering pipeline <a href="#ref5">[5]</a>
    </li>
    <li>
        <strong>Cloudflare’s Public DNS Resolver</strong><br>
        Cloudflare transitioned from Knot Resolver (Lua-based) to Rust for better performance, memory safety, and debugging in its DNS resolver. Rust’s async/await improved I/O handling, making it more efficient. WebAssembly (Wasm) was integrated for secure, portable execution. Cloudflare Workers now support multiple languages, including Rust, enhancing flexibility. This shift significantly improved performance, security, and scalability <a href="#ref4">[4]</a>
    </li>
</ul>

<h2 align="center">Code & General Performance Comparisons</h2>
<p>In order to make these comparisons, I wrote codes as similar as possible between one language and another, generated some graphs, and fetched some data that can be useful for the best comparison of memory usage and performance I could think of using simple methods and codes.</p>
<h3>Quick Sort Algorithm</h3>
<p>To test the memory performance, I made two similiar quick sort codes and generated a graph using valgrind. In the codes, I used a text file with 100.000 random numbers on the range of 1 to 10.000 for the array of numbers. Here are the codes:</p>

<h3>Rust:</h3>

```rust
use std::fs;
use std::io;

fn quicksort(arr: &mut [i32]) {
    if arr.len() <= 1 {
        return;
    }

    let pivot_index = partition(arr);
    quicksort(&mut arr[0..pivot_index]);
    quicksort(&mut arr[pivot_index + 1..]);
}

fn partition(arr: &mut [i32]) -> usize {
    let pivot_index = arr.len() / 2;
    arr.swap(pivot_index, arr.len() - 1);
    let mut i = 0;

    for j in 0..arr.len() - 1 {
        if arr[j] <= arr[arr.len() - 1] {
            arr.swap(i, j);
            i += 1;
        }
    }

    arr.swap(i, arr.len() - 1);
    i
}

// FILE HANDLING

fn main() -> Result<(), io::Error> {
    let filename = "random_numbers.txt";

    let mut numbers = parse_numbers_from_file(filename)?;
    println!("Before sorting: {:?}", numbers);

    quicksort(&mut numbers);
    println!("After sorting: {:?}", numbers);

    Ok(())
}
```

<h3>C:</h3>

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

void swap(int *a, int *b) {
    int temp = *a;
    *a = *b;
    *b = temp;
}

int partition(int arr[], int low, int high) {
    int pivot = arr[high];
    int i = low - 1;

    for (int j = low; j < high; j++) {
        if (arr[j] <= pivot) {
            i++;
            swap(&arr[i], &arr[j]);
        }
    }
    swap(&arr[i + 1], &arr[high]);
    return i + 1;
}

void quicksort(int arr[], int low, int high) {
    if (low < high) {
        int pivot_index = partition(arr, low, high);
        quicksort(arr, low, pivot_index - 1);
        quicksort(arr, pivot_index + 1, high);
    }
}

// FILE HANDLING

int main() {
    const char *filename = "random_numbers.txt";
    int *numbers;
    int count = parse_numbers_from_file(filename, &numbers);

    if (count <= 0) {
        fprintf(stderr, "Failed to parse numbers from file");
        return 1;
    }

    printf("Before sorting: ");
    for (int i = 0; i < count; i++) {
        printf("%d ", numbers[i]);
    }
    printf("\n");

    quicksort(numbers, 0, count - 1);

    printf("After sorting: ");
    for (int i = 0; i < count; i++) {
        printf("%d ", numbers[i]);
    }
    printf("\n");

    free(numbers);
    return 0;
}
```

<p>Here are the test results:</p>
<p align="center">
  <img src="/blog/rust-vs-c/02.png" height="450" width="450" alt="Second">
</p>
<p align="center">
  <img src="/blog/rust-vs-c/03.png" height="450" width="450" alt="Third">
</p>

<table>
    <thead>
        <tr>
            <th>Metric</th>
            <th>C Implementation</th>
            <th>Rust Implementation</th>
            <th>Winner</th>
        </tr>
    </thead>
    <tbody>
        <tr>
            <td><strong>Peak Memory Usage</strong></td>
            <td>988,714 bytes</td>
            <td>1,113,057 bytes</td>
            <td>C (lower peak memory)</td>
        </tr>
        <tr>
            <td><strong>Execution Time</strong></td>
            <td>255,998,458 instructions</td>
            <td>153,283,753 instructions</td>
            <td>Rust (faster execution)</td>
        </tr>
        <tr>
            <td><strong>Memory Fragmentation</strong></td>
            <td>Low</td>
            <td>High</td>
            <td>C (less fragmented)</td>
        </tr>
        <tr>
            <td><strong>Memory Management</strong></td>
            <td>Simple, large allocations</td>
            <td>Granular, small allocations</td>
            <td>C (simpler management)</td>
        </tr>
    </tbody>
</table>

<p>It is important to highlight, based on the results, that this was a <strong>very simple example</strong> and cannot be compared to <strong>complex systems</strong>. Now, analyzing the results, it is evident that when used correctly, C does not present major memory issues. However, in my opinion, the problem with C is that the "freedom" it gives the programmer to manage memory entirely can become a challenge as the codebase grows. Memory safety is not only about the internal functioning of the program but is also closely tied to the source code itself. That said, Rust’s ability to handle memory management both internally and externally reduces potential bugs and memory leaks as the code scales while also ensuring memory safety.</p>
<p>Also, Rust may use slightly more memory due to safety checks (e.g., bounds checking), but the difference is often negligible. In our test, C had better memory management results primarily because of the simplicity of the code. We can assume that in more complex systems, the results would likely be similar, or Rust might even perform better. The point is, Rust achieves memory safety without runtime overhead, making it a strong choice for performance-critical systems.</p>
<p>I also implemented a matrix multiplication test, but the results were kinda the same. Given the simplicity of the tests, I don't think any further validation is necessary.</p>

<h2 align="center">Challenges, Trade-offs and Recommendations</h2>
<p>With all of this being said, I think we can now make good (although superficial) comparisons between the two languages. In this section, we will also discuss in which cases using Rust can be more advantageous than using C and vice versa. Additionally, we’ll acknowledge the limitations and practical considerations of both languages to help you make an informed decision about which language to use for your critical systems.</p>

<h3>Rust: Challenges and Trade-offs</h3>

<h4>Learning Curve</h4>
<p>Like I said before, Rust’s memory safety guarantees come at the cost of a steeper learning curve, particularly due to its borrow checker. For example:</p>
<ul>
    <li>The borrow checker enforces strict rules around ownership, borrowing, and lifetimes, which can be challenging for developers accustomed to the more permissive memory management model of C.</li>
    <li>While this complexity pays off in terms of safety, it can slow down initial development as teams ramp up.</li>
</ul>

<h4>Slower Compilation Times</h4>
<p>Rust’s compilation times are generally slower than C’s, especially for larger projects:</p>
<ul>
    <li>This is partly due to Rust’s extensive compile-time checks and its modern toolchain, which prioritizes safety and optimization over speed.</li>
    <li>While incremental compilation helps mitigate this, it remains a consideration for time-sensitive development cycles.</li>
    <li>Sometimes a "cargo run" can turn into a "cargo crawl", it depends on how you use your crates and how you import their functionality into your code, the compilation time can grow exponentially as the code grows and you add more external functionality to it.</li>
</ul>

<h4>Limited Ecosystem for Certain Domains</h4>
<p>Rust’s ecosystem, while growing rapidly, is still maturing:</p>
<ul>
    <li>In domains like legacy embedded systems or highly specialized industries, C often has a significant advantage due to decades of tooling, libraries, and vendor support.</li>
    <li>Rust may lack mature libraries or frameworks for niche use cases, though this is changing as the community expands.</li>
</ul>

<h3>C: Challenges and Trade-offs</h3>

<h4>Legacy Codebases and Vendor Support</h4>
<p>C has been the dominant language of systems programming for decades:</p>
<ul>
    <li>This results in vast legacy codebases and extensive vendor support, but transitioning to a modern language like Rust can be challenging, especially when dealing with proprietary or tightly coupled systems.</li>
</ul>

<h4>Developer Familiarity and Tooling Maturity</h4>
<p>C’s simplicity and widespread use mean that many developers are already familiar with it:</p>
<ul>
    <li>Its tooling (e.g., debuggers, profilers, and static analyzers) is highly mature, but this familiarity can sometimes lead to complacency, as developers may overlook modern safety practices that Rust enforces by design.</li>
</ul>

<h3>Recommendations: When to Use Rust vs. C</h3>

<h4>Use Rust When:</h4>
<ul>
    <li><strong>Memory Safety is Critical</strong>: Rust’s ownership model eliminates entire classes of memory-related bugs, making it ideal for security-critical systems like operating systems, browsers, or cryptographic libraries.</li>
    <li><strong>Starting a New Project</strong>: Rust’s modern tooling, package manager (Cargo), and growing ecosystem make it an excellent choice for greenfield projects where you can avoid the constraints of legacy systems.</li>
    <li><strong>Concurrency is a Priority</strong>: Rust’s fearless concurrency model ensures thread safety at compile time, making it a strong candidate for systems requiring high parallelism.</li>
</ul>

<h4>Use C When:</h4>
<ul>
    <li><strong>Working with Legacy Systems</strong>: If you’re maintaining or extending an existing C codebase, it’s often more practical to stick with C rather than rewriting everything in Rust.</li>
    <li><strong>Resource Constraints are Extreme</strong>: In deeply embedded systems with extremely limited resources, C’s simplicity and minimal runtime overhead may still be preferable.</li>
    <li><strong>Vendor or Industry Requirements Dictate It</strong>: Some industries (e.g., automotive, aerospace) have long-standing standards and toolchains built around C, making it the pragmatic choice.</li>
</ul>

<h2 align="center">Conclusion</h2>
<p>My point is, C has its highs and lows (not that I hate C, I absolutely love it), and I think that Rust is a pretty new language with a lot to improve. But I do believe that in the near future, Rust can overcome C (due to the same capability and MAYBE efficiency, but better safety). And at that time, the only barrier for Big Techs and companies to change their entire systems from C to Rust will be the inconvenience (both in time, difficulty, and cost) of reprogramming thousands of lines of code written over the last 30 to 50 years from one language to another.</p>

<hr>

<h2 align="center" id="references">References</h2>
<ol>
    <li id="ref1">CISA, America's Cyber Defense Agency - <a href="https://www.cisa.gov/news-events/news/urgent-need-memory-safety-software-products">https://www.cisa.gov/news-events/news/urgent-need-memory-safety-software-products</a></li>
    <li id="ref2">Understanding Linux kernel vulnerabilities - <a href="https://www.researchgate.net/publication/350624677_Understanding_Linux_kernel_vulnerabilities#pf3">https://www.researchgate.net/publication/350624677_Understanding_Linux_kernel_vulnerabilities#pf3</a></li>
    <li id="ref3">The Embedded Rustacean - <a href="https://www.theembeddedrustacean.com/p/embedded-rust-adoption-tracking">https://www.theembeddedrustacean.com/p/embedded-rust-adoption-tracking</a></li>
    <li id="ref4">The Cloudflare Blog - <a href="https://blog.cloudflare.com/big-pineapple-intro/">https://blog.cloudflare.com/big-pineapple-intro/</a></li>
    <li id="ref5">Mozilla's Servo - <a href="https://servo.org/">https://servo.org/</a></li>
    <li id="ref6">Introduction to "Safe and Secure Coding in Rust: A Comparative Analysis of Rust and C/C++" - <a href="https://luk6xff.github.io/other/safe_secure_rust_book/index.html">https://luk6xff.github.io/other/safe_secure_rust_book/index.html</a></li>
</ol>
