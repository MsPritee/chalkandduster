import { FunctionSquare as Functions, Calculator, PieChart, BellElectric } from "lucide-react";

export interface ContentBlock {
    type: "header" | "subheader" | "text" | "code" | "image" | "table" | "pdf" | "video" | "list";
    key?: string;
    content?: string; // for text, header, subheader
    title?: string;
    language?: string; // for code
    pdfUrl?: string; // for pdf
    videoUrl?: string; // for video
    code?: string; // for code
    src?: string; // for image
    alt?: string; // for image
    url?: string; // for pdf
    caption?: string; // for table
    headers?: string[]; // for table
    rows?: string[][]; // for table
    items?: (string | { text: string; subitems?: string[]; ordered?: boolean; listType?: "1" | "A" | "a" | "I" | "i"; bulletStyle?: "disc" | "circle" | "square" | "none" })[]; // for list
    ordered?: boolean; // for list
    listType?: "1" | "A" | "a" | "I" | "i"; // for ordered list type
    bulletStyle?: "disc" | "circle" | "square" | "none"; // for unordered list style
}

export interface Subtopic {
    key: string;
    title: string;
    description?: string;
    // syllabus?: string;
    pdfUrl?: string;
    extra?: string;
    contentBlocks?: ContentBlock[];
    code?: string;
    table?: string[][];
}

export interface Section {
    title: string;
    subtopics: Subtopic[];
}

export interface Topic {
    title: string;
    category: string;
    description: string;
    icon: any;
    content: string;
    sections: {
        practicals?: Section;
        notes?: Section;
        importantQuestions?: Section;
        ppts?: Section;
        previousYear?: Section;
    };
}


export const topicDetails: Record<string, Topic> = {
    "Assembly-Language-Programming": {
        title: "Assembly Language Programming",
        category: "Computer Science",
        description:
            "Study low-level programming using assembly language (8085/8086/ARM variants). Learn machine architecture, registers, addressing modes, common instructions, and write programs that manipulate memory and I/O directly.",
        icon: Calculator,
        content:
            "Assembly language programming teaches how CPU, registers, flags, memory and I/O interact. Students learn data movement, arithmetic/logic operations, branching, subroutines, stack operations, interrupts and simple device control. Typical platforms covered: Intel 8085/8086 family and basic ARM/AVR concepts for embedded exercises.",
        sections: {
            practicals: {
                title: "Practicals",
                subtopics: [
                    // { key: "p1", title: "Practical 1", description: "Basic memory operations (store, exchange, complement, pack/unpack)." },
                    // { key: "p2", title: "Practical 2", description: "Simple arithmetic and register operations in 8085." },
                    // { key: "p3", title: "Practical 3", description: "BCD packing/unpacking and complement operations." },
                    // { key: "p4", title: "Practical 4", description: "Shift operations & flag manipulation." },
                    // { key: "p5", title: "Practical 5", description: "Sum of series, multiplication, division of memory data." },
                    // { key: "p6", title: "Practical 6", description: "Sorting & searching in memory." },
                    // { key: "p7", title: "Practical 7", description: "List operations – even, odd, factorial, Fibonacci." },
                    // { key: "p8", title: "Practical 8", description: "String operations – insert/delete, count, modify." },
                    // { key: "p9", title: "Practical 9", description: "RAM testing, nibbles, descending sort, square root." },
                    // { key: "p10", title: "Practical 10", description: "BCD addition, subtraction, multiplication." },

                    {
                        key: "practical-1",
                        title: "P1: Basic Register & Memory Operations",
                        description:
                            "Move data between registers and memory, store and load immediate values, and use STA / LDA (8085) or MOV / LEA (8086).",
                        pdfUrl: "",
                        contentBlocks: [
                            {
                                type: "list",
                                ordered: true,
                                listType: "1",
                                items: [
                                    "STORE THE DATA BYTE 02H INTO MEMORY LOCATION 4000H.",
                                    "EXCHANGE THE CONTENTS OF MEMORY MEMORY LOCATIONS 2000H AND 4000H.",
                                ]
                            },
                            
                             {
                                 type: "video",
                                 key: "practical-1-video",
                                 title: "Practical 1 Video Tutorial",
                                 videoUrl: "https://www.youtube.com/playlist?list=PLHD6Gx28Flkj6aC0i_Y6zmQ-F3kXVfw8z"

                             },
                            {
                                type: "code",
                                language: "asm",
                                code:
                                    `
; STORE THE DATA BYTE 02H INTO MEMORY LOCATION 4000H.
MVI A, 32H
STA 4000H
HLT

;EXCHANGE THE CONTENTS OF MEMORY MEMORY LOCATIONS 2000H AND 4000H.
LDA 2000H
MOV B,A
LDA 4000H
STA 2000H
MOV A,B
STA 4000H
HLT
`
                            },
                             {
                                 type: "pdf",
                                 key: "practical-1",
                                 title: "Practical 1",
                                 pdfUrl: "https://drive.google.com/file/d/1JFr2jxNOCIMn2lcUTn4VpdNSfV0C-xwc/view?usp=drive_link"

                             },
                            
                        ]
                    },
                    {
                        key: "practical-2",
                        title: "P2: Add two 16-bit numbers (stored in memory)",
                        description:
                            "Add two 16-bit numbers located in consecutive memory locations and store 16-bit result with proper carry handling.",
                        pdfUrl: "",
                        contentBlocks: [
                            {
                                type: "list",
                                ordered: true,
                                listType: "1",
                                items: [
                                    "Find the l's complement of the number stored at memory location 4400H and store the complemented number at memory location 4300H.",
                                    "Find the 2's complement of the number stored at memory location 4200H and store the complemented number at memory location 4300H.",
                                    "ADD THE 16-BIT NUMBER IN MEMORY LOCATIONS 4000H AND 4001H TO THE 16-BIT NUMBER IN MEMORY LOCATIONS 4002H AND 4003H. THE MOST SIGNIFICANT EIGHT BITS OF THE TWO NUMBERS TO BE ADDED ARE IN MEMORY LOCATIONS 4001H AND 4003H. STORE THE RESULT IN MEMORY LOCATIONS 4004H AND 4005H WITH THE MOST SIGNIFICANT BYTE IN MEMORY LOCATION 4005H."
                                ]
                            },
                            
                             {
                                 type: "video",
                                 key: "practical-1-video",
                                 title: "Practical 1 Video Tutorial",
                                 videoUrl: "https://www.youtube.com/playlist?list=PLHD6Gx28Flkj6aC0i_Y6zmQ-F3kXVfw8z"

                             },
                            {
                                type: "code",
                                language: "asm",
                                code:
                                 `
PRACTICAL 2: 
I) FIND THE 1'S COMPLEMENT OF THE NUMBER STORED AT MEMORY LOCATION 4400H AND STORE THE COMPLEMENTED NUMBER AT MEMORY LOCATION 4300H.  
ANS:-
LDA 4400H 
CMA  
STA 4300H
HLT 
 

II) FIND THE 2'S COMPLEMENT OF THE NUMBER STORED AT MEMORY LOCATION 4200H AND STORE THE COMPLEMENTED NUMBER AT MEMORY LOCATION 4300H. 
ANS:-
LDA 4400H 
CMA
INR A
STA 4300H
HLT 

III) ADD THE 16-BIT NUMBER IN MEMORY LOCATIONS 4000H AND 4001H TO THE 16-BIT NUMBER IN MEMORY LOCATIONS 4002H AND 4003H. THE MOST SIGNIFICANT EIGHT BITS OF THE TWO NUMBERS TO BE ADDED ARE IN MEMORY LOCATIONS 4001H AND 4003H. STORE THE RESULT IN MEMORY LOCATIONS 4004H AND 4005H WITH THE MOST SIGNIFICANT BYTE IN MEMORY LOCATION 4005H. 
ANS:-
; ----------- ADD LOWER BYTES (LSB) --------
LDA 4000H        ; Load LSB of first number into Accumulator
MOV B, A         ; Store it temporarily in register B

LDA 4002H        ; Load LSB of second number into Accumulator
ADD B            ; A ← A + B (LSB addition)

STA 4004H        ; Store LSB of result at 4004H

; -------- ADD HIGHER BYTES (MSB) WITH CARRY --------

LDA 4001H        ; Load MSB of first number into Accumulator
MOV B, A         ; Store it temporarily in register B

LDA 4003H        ; Load MSB of second number into Accumulator
ADC B            ; A ← A + B + Carry

STA 4005H        ; Store MSB of result at 4005H

HLT              ; Stop execution
 
 
 
TRY IT YOURSELF: 
I)ADD TWO 8-BIT NUMBERS STORED AT 2000H AND 2001H. STORE THE RESULT AT 2002H 
ANS:-
;STORE DATA 01H TO MEMORY LOCATION 2000H AND 2001H
MVI A,01H 
STA 2000H 
STA 2001H 
HLT

; ADDITION OF 8-BIT NUMBERS 
LDA 2000H 
MOV B,A 
LDA 2001H 
ADD B 
STA 2002H 
HLT 
 
II)ADD 10H (CONSTANT) TO THE NUMBER STORED AT MEMORY LOCATION 2500H. STORE RESULT AT 2501H. 
ANS:-
MVI B,10H 
LDA 2500H 
ADD B 
STA 2501H 
HLT 

III) INCREMENT THE 8-BIT NUMBER AT 3000H AND STORE THE RESULT AT 3001H. 
ANS:-
LDA 3000H 
INR A 
STA 3001H 
HLT 
 
IV) DECREMENT THE 8-BIT NUMBER AT 6000H AND STORE THE RESULT AT 6001H. 
ANS:-
LDA 6000H 
DCR A 
STA 6001H 
HLT 

V) SUBTRACT THE CONTENT OF MEMORY LOCATION 4001H FROM THE MEMORY LOCATION 2000H AND PLACE THE RESULT IN MEMORY LOCATION 4002H. 
ANS:-
LDA 4001H 
MOV B,A 
LDA 2000H 
SUB B 
STA 4002H 
HLT 
 
VI) ADD TWO 16-BIT NUMBERS: 1000H & 1010H. 
ANS:-
;STORE THE 1000H IN B,C REGISTERS 
MVI B, 10H        ; B ← higher byte of 1000H
MVI C, 00H        ; C ← lower byte of 1000H

;STORE THE 1010H IN D,E REGISTERS 
MVI D, 10H        ; D ← higher byte of 1010H
MVI E, 10H        ; E ← lower byte of 1010H

;ADD THE LSB OF BOTH NUMBERS (i.e. 00H + 10H)
MOV A,C ;transfer 1’st number LSB data into accumulator for addition
ADD E             ; A ← A + lower byte of second number (10H)
MOV L, A          ; Store LSB result in L register

; ADD HIGHER BYTES (MSB) WITH CARRY
MOV A, B          ; A ← higher byte of first number (10H)
ADC D             ; A ← A + higher byte of second number + carry
MOV H, A          ; Store MSB result in H register
HLT

                                 `
                            },
                            {
                                type: "pdf",
                                key: "practical-2",
                                title: "Practical 2",
                                pdfUrl: "https://drive.google.com/file/d/1RUSlMYJvMTz3nsHphqssYSjEm62U1_5C/view?usp=drive_link"

                            },
                            {
                                type: "text",
                                content:
                                    "Tip: For 8085, do the low-byte add first (ADD), then use ADC (add with carry) for the high-byte to propagate carry correctly."
                            }
                        ]
                    },
                    {
                        key: "practical-3",
                        title: "Find largest number in a block",
                        description:
                            "Traverse an array whose length is stored at memory location 2200H and find the maximum 8-bit unsigned number; store result at 2300H.",
                        pdfUrl: "",
                        contentBlocks: [
                            {
                                type: "code",
                                language: "asm",
                                code:
                                    `; 8085 - Find max in block (length at 2200H, data starts 2201H)
LXI H, 2201H
MOV C, M      ; load first element as current max into C
INX H
LDA 2200H     ; length
MOV B, A      ; counter in B
DCX B         ; adjust if needed
; loop to compare and update max...
`
                            }
                        ]
                    },
                    {
                        key: "practical-4",
                        title: "String operations (insert, reverse)",
                        description:
                            "Insert a 4-character string into an array at a given index; reverse a string in-place.",
                        pdfUrl: "",
                        contentBlocks: [
                            {
                                type: "list",
                                ordered: true,
                                listType: "1",
                                items: [
                                    "Move/shift characters to make space and insert new string.",
                                    "Reverse string using two-pointer approach (swap ends)."
                                ]
                            }
                        ]
                    },
                    {
                        key: "practical-5",
                        title: "I/O and simple device control",
                        description:
                            "Use IN/OUT instructions (or memory-mapped I/O) to read a port and light LEDs or display status.",
                        pdfUrl: "",
                        contentBlocks: [
                            {
                                type: "text",
                                content:
                                    "Simulate reading a status byte from input port 00H and output bitwise-mapped LED control on port 01H."
                            }
                        ]
                    },
                    {
                        key: "practical-6",
                        title: "Subroutines, Stack & CALL/RET",
                        description:
                            "Write modular code using subroutines that take parameters via registers or memory; use stack to store return address and local values.",
                        pdfUrl: "",
                        contentBlocks: [
                            {
                                type: "code",
                                language: "asm",
                                code:
                                    `; 8085 - Example subroutine call
CALL SUB1
; ...
SUB1:
  PUSH PSW
  ; do work
  POP PSW
  RET
`
                            }
                        ]
                    },
                    {
                        key: "practical-7",
                        title: "Convert Binary to BCD and display",
                        description:
                            "Implement Double Dabble or repeated subtraction to convert an 8-bit binary number to BCD for seven-seg display.",
                        pdfUrl: "",
                        contentBlocks: [
                            {
                                type: "text",
                                content:
                                    "This exercise practices bitwise ops and repeated shifts; useful for embedded display tasks."
                            }
                        ]
                    },
                    {
                        key: "practical-8",
                        title: "Interrupt handling (conceptual / simulated)",
                        description:
                            "Study hardware interrupts, vectored interrupts (8085), and write ISR skeletons in simulator.",
                        pdfUrl: "",
                        contentBlocks: [
                            {
                                type: "text",
                                content:
                                    "If your environment doesn't support real interrupts, simulate by calling ISR routines from main loop to test behavior."
                            }
                        ]
                    }
                ]
            },

            notes: {
                title: "Notes & Reference",
                subtopics: [
                    {
                        key: "syllabus",
                        title: "SYLLABUS (UNIT I & UNIT II)",
                        contentBlocks: [
                            // ---------------- UNIT I ----------------
                            { type: "header", content: "UNIT I: Memory, Register & Basic Assembly Operations" },

                            { type: "subheader", content: "1) Memory Location Operations" },
                            {
                                type: "list",
                                items: [
                                    "Store the data byte 32H into memory location 4000H.",
                                    "Exchange contents of memory locations 2000H and 4000H."
                                ]
                            },

                            { type: "subheader", content: "2) Simple Assembly Programs" },
                            {
                                type: "list",
                                items: [
                                    "Store 16-bit result at 4004H (LSB) and 4005H (MSB).",
                                    "Find 1’s complement of number at 4400H and store at 4300H.",
                                    "Find 2’s complement of number at 4200H and store at 4300H."
                                ]
                            },

                            { type: "subheader", content: "3) Packing and Unpacking BCD" },
                            {
                                type: "list",
                                items: [
                                    "Pack two unpacked BCD digits (4200H & 4201H) and store at 4300H.",
                                    "Unpack BCD number at 4200H → store digits at 4300H & 4301H."
                                ]
                            },

                            { type: "subheader", content: "4) Register Operations" },
                            {
                                type: "list",
                                items: [
                                    "Shift 8-bit data in register C right by 4 bits.",
                                    "Shift 16-bit data in HL left by 1 bit.",
                                    "Perform flag register manipulation.",
                                    "Count number of 1's in register D → store count in B."
                                ]
                            },

                            { type: "subheader", content: "5) Multiple Memory Location Problems" },
                            {
                                type: "list",
                                items: [
                                    "Sum of series (length at 4200H, data from 4201H): store 8-bit or 16-bit result.",
                                    "Multiply two 8-bit numbers (2200H & 2201H) → result at 2300H–2301H.",
                                    "Divide 16-bit number (2200H–2201H) by 8-bit (2202H) → quotient at 2300H–2301H & remainder at 2302H–2303H.",
                                    "Find largest number in list (length at 4200H, list at 4201H) → store at 4300H."
                                ]
                            },

                            // ---------------- UNIT II ----------------
                            { type: "header", content: "UNIT II: Array, String, BCD & Advanced Assembly Operations" },

                            { type: "subheader", content: "1) Calculations on Memory Locations" },
                            {
                                type: "list",
                                items: [
                                    "Sort 10 numbers from 2200H in ascending order.",
                                    "Sum of even numbers → store at 2300H.",
                                    "Sum of odd numbers → store at 2300H–2301H.",
                                    "Search for byte in 50-number list starting at 2000H and store address at 2200H–2201H (00,00 if not found)."
                                ]
                            },

                            { type: "subheader", content: "2) Assembly Programs Using Memory" },
                            {
                                type: "list",
                                items: [
                                    "Separate even numbers from 50 numbers at 2200H → store at 2300H.",
                                    "Generate Fibonacci series.",
                                    "Calculate factorial (0–8).",
                                    "Count odd numbers from 50 numbers → store count at 2300H."
                                ]
                            },

                            { type: "subheader", content: "3) String Operations" },
                            {
                                type: "list",
                                items: [
                                    "Insert 4-character string at 10th location of 50-byte array.",
                                    "Delete 4 characters from 10th location of array.",
                                    "Multiply two 8-bit numbers → LSB at 2300H & MSB at 2301H."
                                ]
                            },

                            { type: "subheader", content: "4) Memory Calculations" },
                            {
                                type: "list",
                                items: [
                                    "Test RAM from 40FFH to 40FFH (write 1 → read, write 0 → read; error → write 01H at port 10).",
                                    "Sort 8-bit numbers in descending order.",
                                    "Find square root of 8-bit number.",
                                    "Split HEX data into two nibbles and store."
                                ]
                            },

                            { type: "subheader", content: "5) BCD Operations" },
                            {
                                type: "list",
                                items: [
                                    "Add two 4-digit BCD numbers in HL & DE and store at 2300H–2301H.",
                                    "Subtract BCD in E from D.",
                                    "Multiply two BCD numbers."
                                ]
                            }
                        ]
                    },
                    {
                        key: "notes-architecture",
                        title: "CPU Architecture & Data Path",
                        description:
                            "Registers, ALU, Flags, Program Counter, Stack Pointer, Memory addressing, Endianness, and timing basics.",
                        contentBlocks: [
                            {
                                type: "table",
                                caption: "Common 8085 Registers",
                                headers: ["Register", "Size", "Use"],
                                rows: [
                                    ["A (Accumulator)", "8-bit", "Arithmetic / logic / I/O"],
                                    ["B, C, D, E, H, L", "8-bit", "General purpose / pairable"],
                                    ["SP", "16-bit", "Stack pointer"],
                                    ["PC", "16-bit", "Program counter"]
                                ]
                            },
                            {
                                type: "list",
                                ordered: false,
                                bulletStyle: "disc",
                                items: [
                                    "Addressing modes: Immediate, Register, Direct (memory), Register indirect.",
                                    "Flags: Sign, Zero, Auxiliary Carry, Parity, Carry — their role in branching and arithmetic."
                                ]
                            }
                        ],
                        pdfUrl: ""
                    },
                    {
                        key: "notes-instructions",
                        title: "Instruction Set (Selected)",
                        description: "Data-movement, arithmetic, logical, branching, stack and machine control instructions.",
                        contentBlocks: [
                            {
                                type: "table",
                                headers: ["Category", "Example Instructions", "Notes"],
                                rows: [
                                    ["Data transfer", "MOV, MVI, LXI, LDA, STA", "Load/store between regs and memory"],
                                    ["Arithmetic", "ADD, ADC, SUB, SBB, INR, DCR, INX, DCX", "Byte and word arithmetic"],
                                    ["Logical", "ANA, ORA, XRA, CMA, RLC, RRC", "AND/OR/XOR/rotate operations"],
                                    ["Branching", "JMP, JZ, JNZ, JC, JNC, CALL, RET", "Conditional and unconditional jumps"],
                                    ["Stack/I/O", "PUSH, POP, IN, OUT, EI, DI", "Stack ops and port I/O"]
                                ]
                            }
                        ],
                        pdfUrl: ""
                    },
                    {
                        key: "notes-addressing",
                        title: "Addressing Modes & Examples",
                        contentBlocks: [
                            {
                                type: "list",
                                ordered: true,
                                listType: "1",
                                items: [
                                    "Immediate: MVI A, 0x32",
                                    "Register: MOV B, C",
                                    "Direct: LDA 0x2200",
                                    "Register Indirect: MOV A, M  ; where HL points to memory"
                                ]
                            }
                        ],
                        pdfUrl: ""
                    },
                    {
                        key: "notes-best-practices",
                        title: "Debugging & Best Practices",
                        contentBlocks: [
                            {
                                type: "list",
                                ordered: false,
                                bulletStyle: "circle",
                                items: [
                                    "Comment every instruction block and maintain clear memory maps.",
                                    "Test small subroutines independently before integrating.",
                                    "Use registers consistently for parameters (document convention).",
                                    "Track and preserve flags only when necessary; use PUSH/POP when changing critical registers."
                                ]
                            }
                        ],
                        pdfUrl: ""
                    }
                ]
            },

            importantQuestions: {
                title: "Important Questions",
                subtopics: [
                    {
                        key: "iq-1",
                        title: "Short answer & theory",
                        description: "Core short-answer questions frequently asked in exams.",
                        contentBlocks: [
                            {
                                type: "list",
                                ordered: true,
                                items: [
                                    "Explain addressing modes with examples.",
                                    "Describe the role of the stack pointer and program counter.",
                                    "What is the difference between JMP and CALL?",
                                    "Explain how ADC works and why it's required for multi-byte addition."
                                ]
                            }
                        ]
                    },
                    {
                        key: "iq-2",
                        title: "Long answer & programming",
                        description: "Typical long questions and program-writing tasks.",
                        contentBlocks: [
                            {
                                type: "list",
                                ordered: true,
                                items: [
                                    "Write an 8085 program to sort a block of 10 numbers in ascending order.",
                                    "Write program to multiply two 8-bit numbers (result 16-bit) using repeated addition.",
                                    "Design an assembly routine to convert binary to BCD and display on ports."
                                ]
                            }
                        ]
                    }
                ]
            },

            ppts: {
                title: "PPTs / Lecture Slides",
                subtopics: [
                    {
                        key: "ppt-1",
                        title: "Intro to Assembly & 8085",
                        description: "Slides covering architecture, registers, flags, and first programs.",
                        pdfUrl: "https://drive.google.com/file/d/1z6lictG3_HORGQTdJP3KVPpcONQgmXFf/view?usp=drive_link"
                    },
                    {
                        key: "ppt-2",
                        title: "Arithmetic & Logical Instructions",
                        description: "Slide deck with worked examples (add/subtract, logical ops, shifts).",
                        pdfUrl: "https://drive.google.com/file/d/16zSW0V7T7Ws6P3vQSVcIoDBXt6LN6V4S/view?usp=drive_link"
                    },
                    {
                        key: "ppt-3",
                        title: "Addressing Modes & Memory",
                        description: "Diagrams of memory layout, addressing examples and exercises.",
                        pdfUrl: "https://drive.google.com/file/d/1J0pJu4sZlFHRSnzXxun5SpFY_YloJoZs/view?usp=drive_link"
                    }
                ]
            },

            previousYear: {
                title: "Previous Year Questions / Sample Papers",
                subtopics: [
                    {
                        key: "pyq-1",
                        title: "Sample Paper - Year ",
                        description:
                            "Full paper style: short answers, program questions, and debugging tasks. (Use as mock test.)",
                        pdfUrl: ""
                    },
                    {
                        key: "pyq-2",
                        title: "Model Answers & Marking Scheme",
                        description:
                            "Model solutions for common programming questions and marking tips for instructors.",
                        pdfUrl: ""
                    }
                ]
            }
        }
    },

    "Geographic-Information-System": {
        title: "Geographic Information System",
        category: "Technology",
        description: "Learn about Geographic Information Systems (GIS), spatial data, mapping, and their applications.",
        icon: Functions,
        content: "Geographic Information System (GIS) is a framework for gathering, managing, and analyzing data related to positions on Earth's surface. It integrates various types of data, analyzes spatial relationships, and finds patterns to support decision-making.",
        sections: {
            practicals: {
                title: "Practicals",
                subtopics: []

            },
            notes: {
                title: "Notes",

                subtopics: [
                    {
                        key: "syllabus-unit-1",
                        title: "Unit 1: Introduction to Geographic Information Systems",
                        description: "Basic concepts, components, and applications of GIS",
                        contentBlocks: [
                            {
                                type: "text",
                                content: "This unit covers the fundamental concepts of Geographic Information Systems (GIS), including its definition, components, history, and various applications."
                            },
                            {
                                type: "list",
                                items: [
                                    "Definition and concept of GIS",
                                    "Components of GIS: hardware, software, data, people, and methods",
                                    "History and evolution of GIS technology",
                                    "Types of GIS: Desktop GIS, Web GIS, Mobile GIS",
                                    "Applications of GIS in various fields (environment, urban planning, transportation, etc.)",
                                    "Advantages and limitations of GIS"
                                ],
                                ordered: true,
                                listType: "1"
                            },
                            {
                                type: "pdf",
                                key: "ppt-unit-1",
                                title: "PPT: Unit 1 - Introduction to Geographic Information Systems",
                                pdfUrl: "https://drive.google.com/file/d/1GZASxheUe3wnpDopDe1WURjSWwjw5X7W/view?usp=sharing"
                            },
                            // {
                            //     type: "image",
                            //     key: "mindmap-img-unit-1",
                            //     src: "https://drive.google.com/uc?id=1TFazBym_4DEUrqrC9wOgd1fj0zKpGLi5",
                            //     alt: "Mind Map Unit 1",
                            //     title: "PPT: Unit 1 - Introduction to Geographic Information Systems"
                            // },
                        ]
                    },
                    {
                        key: "syllabus-unit-2",
                        title: "Unit 2: Spatial Data Models and Coordinate Systems",
                        description: "Understanding spatial data representation and coordinate systems",
                        contentBlocks: [
                            {
                                type: "text",
                                content: "This unit explores how spatial data is represented in GIS, including vector and raster data models, and the importance of coordinate systems and map projections."
                            },
                            {
                                type: "list",
                                items: [
                                    "Types of spatial data: Vector (points, lines, polygons) and Raster (grids)",
                                    "Vector data model: Topology and geometry",
                                    "Raster data model: Cells, resolution, and pixel values",
                                    "Coordinate systems: Geographic vs Projected coordinates",
                                    "Map projections: Types and distortions",
                                    "Scale and resolution concepts in GIS"
                                ],
                                ordered: true,
                                listType: "1"
                            },
                            {
                                type: "pdf",
                                key: "ppt-unit-2",
                                title: "PPT: Unit 2 - Spatial Data Models and Coordinate Systems",
                                pdfUrl: "https://drive.google.com/file/d/157Kk3gsKDzJuqZbqINv_Fo7K-yCWzit4/view?usp=sharing"
                            },
                        ]
                    },
                    {
                        key: "syllabus-unit-3",
                        title: "Unit 3: GIS Data Acquisition and Management",
                        description: "Methods for collecting, inputting, and managing spatial data",
                        contentBlocks: [
                            {
                                type: "text",
                                content: "This unit focuses on the processes involved in acquiring spatial data for GIS and managing it effectively in databases."
                            },
                            {
                                type: "list",
                                items: [
                                    "Sources of spatial data: Satellite imagery, aerial photography, GPS, surveys",
                                    "Data input methods: Digitizing, scanning, GPS data collection",
                                    "Data quality and accuracy assessment",
                                    "Spatial databases: Relational databases for GIS",
                                    "Metadata: Importance and standards",
                                    "Data integration and interoperability"
                                ],
                                ordered: true,
                                listType: "1"
                            }
                        ]
                    },
                    {
                        key: "syllabus-unit-4",
                        title: "Unit 4: Spatial Analysis and Visualization",
                        description: "Techniques for analyzing and visualizing spatial data",
                        contentBlocks: [
                            {
                                type: "text",
                                content: "This unit covers various spatial analysis techniques and methods for visualizing GIS data effectively."
                            },
                            {
                                type: "list",
                                items: [
                                    "Spatial queries and selections",
                                    "Buffering and overlay analysis",
                                    "Network analysis: Routing and connectivity",
                                    "Terrain analysis: Slope, aspect, viewshed",
                                    "Interpolation methods for surface creation",
                                    "Cartographic visualization techniques",
                                    "3D visualization and virtual reality in GIS"
                                ],
                                ordered: true,
                                listType: "1"
                            }
                        ]
                    },
                    {
                        key: "syllabus-unit-5",
                        title: "Unit 5: GIS Applications and Future Trends",
                        description: "Real-world applications and emerging technologies in GIS",
                        contentBlocks: [
                            {
                                type: "text",
                                content: "This unit explores practical applications of GIS across various domains and discusses future developments in GIS technology."
                            },
                            {
                                type: "list",
                                items: [
                                    "Environmental applications: Resource management, conservation",
                                    "Urban planning and land use management",
                                    "Transportation and logistics",
                                    "Public health and epidemiology",
                                    "Emergency management and disaster response",
                                    "Web GIS and cloud-based GIS platforms",
                                    "Integration with IoT and real-time data",
                                    "Future trends: AI in GIS, Big Data analytics"
                                ],
                                ordered: true,
                                listType: "1"
                            }
                        ]
                    }
                ]
            },
            importantQuestions: {
                title: "Practice Questions",
                subtopics: []
            },

            ppts: {
                title: "PPTs",
                subtopics: [

                    {
                        key: "ppt-unit-1",
                        title: "PPT: Unit 1 - Introduction to Geographic Information Systems",
                        description: "Presentation slides covering basic concepts, components, and applications of GIS.",
                        pdfUrl: "https://drive.google.com/file/d/1GZASxheUe3wnpDopDe1WURjSWwjw5X7W/view?usp=sharing"
                    },
                    {
                        key: "mindmap-unit-1",
                        title: "Mind Map: Unit 1 - Introduction to GIS",
                        description: "Visual mind map summarizing key concepts of GIS introduction.",
                        pdfUrl: "https://drive.google.com/file/d/1TFazBym_4DEUrqrC9wOgd1fj0zKpGLi5/view?usp=sharing"
                    },
                    {
                        key: "ppt-unit-2",
                        title: "PPT: Unit 2 - Spatial Data Models and Coordinate Systems",
                        description: "Presentation slides on spatial data types, coordinate systems, and map projections.",
                        pdfUrl: "https://drive.google.com/file/d/157Kk3gsKDzJuqZbqINv_Fo7K-yCWzit4/view?usp=sharing"
                    },
                    // {
                    //     key: "mindmap-unit-2",
                    //     title: "Mind Map: Unit 2 - Spatial Data and Coordinate Systems",
                    //     description: "Visual mind map of spatial data models and coordinate systems concepts.",
                    //     pdfUrl: "https://example.com/gis-unit2-mindmap.pdf"
                    // },
                    // {
                    //     key: "ppt-unit-3",
                    //     title: "PPT: Unit 3 - GIS Data Acquisition and Management",
                    //     description: "Presentation slides covering data sources, input methods, and database management in GIS.",
                    //     pdfUrl: "https://example.com/gis-unit3-ppt.pdf"
                    // },
                    // {
                    //     key: "mindmap-unit-3",
                    //     title: "Mind Map: Unit 3 - GIS Data Acquisition and Management",
                    //     description: "Visual mind map summarizing GIS data acquisition and management topics.",
                    //     pdfUrl: "https://example.com/gis-unit3-mindmap.pdf"
                    // },
                    // {
                    //     key: "ppt-unit-4",
                    //     title: "PPT: Unit 4 - Spatial Analysis and Visualization",
                    //     description: "Presentation slides on spatial analysis techniques and visualization methods.",
                    //     pdfUrl: "https://example.com/gis-unit4-ppt.pdf"
                    // },
                    // {
                    //     key: "mindmap-unit-4",
                    //     title: "Mind Map: Unit 4 - Spatial Analysis and Visualization",
                    //     description: "Visual mind map of spatial analysis and visualization concepts.",
                    //     pdfUrl: "https://example.com/gis-unit4-mindmap.pdf"
                    // },
                    // {
                    //     key: "ppt-unit-5",
                    //     title: "PPT: Unit 5 - GIS Applications and Future Trends",
                    //     description: "Presentation slides covering real-world applications and emerging trends in GIS.",
                    //     pdfUrl: "https://example.com/gis-unit5-ppt.pdf"
                    // },
                    // {
                    //     key: "mindmap-unit-5",
                    //     title: "Mind Map: Unit 5 - GIS Applications and Future Trends",
                    //     description: "Visual mind map summarizing GIS applications and future developments.",
                    //     pdfUrl: "https://example.com/gis-unit5-mindmap.pdf"
                    // }

                ]
            },

            previousYear: {
                title: "Previous Year Question Papers",
                subtopics: []
            }
        }
    },
    "IT-Act-and-Cyber-Law": {
        title: "IT Act and Cyber Law",
        category: "Technology",
        description: "Learn about IT Act and Cyber Laws, Cyber crimes.",
        icon: Functions,
        content: "IT Act and Cyber Laws, Cyber crimes.",
        sections: {
            // practicals: {
            //     title: "Practicals",
            //     subtopics: [


            //     ]
            // },
            notes: {
                title: "Notes",
                subtopics: [
                    {
                        key: "syllabus-unit-1",
                        title: "Unit 1: Introduction to Information Technology Act, 2000",
                        description: "Basic concepts and overview of IT Act 2000",
                        contentBlocks: [
                            {
                                type: "text",
                                content: "This unit covers the fundamental concepts of Information Technology Act, 2000, including its objectives, scope, and key definitions."
                            },
                            {
                                type: "list",
                                items: [
                                    "Overview of Information Technology Act, 2000",
                                    "Objectives and Scope of the Act",
                                    "Key Definitions: Computer, Data, Information, Computer Network",
                                    "Evolution of Cyber Laws in India",
                                    "Role of IT Act in regulating cyberspace"
                                ],
                                ordered: true,
                                listType: "1"
                            }
                        ]
                    },
                    {
                        key: "syllabus-unit-2",
                        title: "Unit 2: Electronic Governance and Digital Signatures",
                        description: "Electronic records, digital signatures, and certifying authorities",
                        contentBlocks: [
                            {
                                type: "text",
                                content: "This unit explores electronic governance provisions, digital signatures, and the role of certifying authorities under the IT Act."
                            },
                            {
                                type: "list",
                                items: [
                                    "Legal Recognition of Electronic Records",
                                    "Digital Signatures: Concept and Types",
                                    "Certifying Authorities: Functions and Regulation",
                                    "Electronic Governance: Legal Framework",
                                    "Attribution, Acknowledgment, and Dispatch of Electronic Records"
                                ],
                                ordered: true,
                                listType: "1"
                            }
                        ]
                    },
                    {
                        key: "syllabus-unit-3",
                        title: "Unit 3: Cyber Crimes and Offenses",
                        description: "Various cyber offenses and penalties under IT Act",
                        contentBlocks: [
                            {
                                type: "text",
                                content: "This unit covers different types of cyber crimes recognized under the IT Act, their definitions, and prescribed penalties."
                            },
                            {
                                type: "list",
                                items: [
                                    "Tampering with Computer Source Documents",
                                    "Hacking and Unauthorized Access",
                                    "Data Theft and Damage",
                                    "Cyber Terrorism and Offenses against Government",
                                    "Publishing Obscene Material in Electronic Form",
                                    "Penalties and Punishment for Cyber Offenses"
                                ],
                                ordered: true,
                                listType: "1"
                            }
                        ]
                    },
                    {
                        key: "syllabus-unit-4",
                        title: "Unit 4: Intellectual Property Rights in Cyberspace",
                        description: "IPR issues in digital environment",
                        contentBlocks: [
                            {
                                type: "text",
                                content: "This unit addresses intellectual property rights concerns in the digital world, including copyright, trademarks, and domain names."
                            },
                            {
                                type: "list",
                                items: [
                                    "Copyright in Digital Media",
                                    "Trademarks and Domain Name Disputes",
                                    "Patents and Software Protection",
                                    "Trade Secrets in Cyberspace",
                                    "Jurisdictional Issues in IPR Enforcement"
                                ],
                                ordered: true,
                                listType: "1"
                            }
                        ]
                    },
                    {
                        key: "syllabus-unit-5",
                        title: "Unit 5: International Aspects and Emerging Challenges",
                        description: "Global perspectives and future trends in cyber law",
                        contentBlocks: [
                            {
                                type: "text",
                                content: "This unit discusses international cooperation in cyber law, jurisdictional challenges, and emerging trends in cybersecurity."
                            },
                            {
                                type: "list",
                                items: [
                                    "International Cooperation and Treaties",
                                    "Jurisdictional Issues in Cyberspace",
                                    "Data Protection and Privacy Laws",
                                    "Emerging Technologies: IoT, AI, and Cyber Threats",
                                    "Future Challenges in Cyber Law"
                                ],
                                ordered: true,
                                listType: "1"
                            }
                        ]
                    }
                ]
            },
            importantQuestions: {
                title: "Practice Questions",
                subtopics: []
            },

            ppts: {
                title: "PPTs",
                subtopics: [
                    {
                        key: "ppt-unit-1",
                        title: "PPT: Unit 1 - Introduction to Information Technology Act, 2000",
                        description: "Presentation slides covering basic concepts, components, and applications of IT Act.",
                        pdfUrl: "https://drive.google.com/file/d/1RtuU2PRadc09zkQvcGi0fiESwTAdZxsb/view?usp=sharing"
                    },
                    {
                        key: "mindmap-unit-1",
                        title: "Mind Map: Unit 1 - Introduction to IT Act",
                        description: "Visual mind map summarizing key concepts of IT Act introduction.",
                        pdfUrl: "https://drive.google.com/file/d/1tjlf2kOCckwfbdffleIC5qWK5Iswo2TS/view?usp=sharing"
                    },
                    {
                        key: "ppt-unit-2",
                        title: "PPT: Unit 2 - Electronic Governance and Digital Signatures",
                        description: "Presentation slides on electronic governance, digital signatures, and certifying authorities.",
                        pdfUrl: "https://drive.google.com/file/d/1NLTejW2ty5_vdK_eNEoI_GJJCQr2sQAL/view?usp=drive_link"
                    },
                    // {
                    //     key: "mindmap-unit-2",
                    //     title: "Mind Map: Unit 2 - Electronic Governance and Digital Signatures",
                    //     description: "Visual mind map of electronic governance and digital signatures concepts.",
                    //     pdfUrl: ""
                    // },
                    // {
                    //     key: "ppt-unit-3",
                    //     title: "PPT: Unit 3 - Cyber Crimes and Offenses",
                    //     description: "Presentation slides covering various cyber crimes and offenses under IT Act.",
                    //     pdfUrl: ""
                    // },
                    // {
                    //     key: "mindmap-unit-3",
                    //     title: "Mind Map: Unit 3 - Cyber Crimes and Offenses",
                    //     description: "Visual mind map summarizing cyber crimes and offenses.",
                    //     pdfUrl: ""
                    // },
                    // {
                    //     key: "ppt-unit-4",
                    //     title: "PPT: Unit 4 - Intellectual Property Rights in Cyberspace",
                    //     description: "Presentation slides on IPR issues in the digital environment.",
                    //     pdfUrl: ""
                    // },
                    // {
                    //     key: "mindmap-unit-4",
                    //     title: "Mind Map: Unit 4 - Intellectual Property Rights in Cyberspace",
                    //     description: "Visual mind map of IPR in cyberspace concepts.",
                    //     pdfUrl: ""
                    // },
                    // {
                    //     key: "ppt-unit-5",
                    //     title: "PPT: Unit 5 - International Aspects and Emerging Challenges",
                    //     description: "Presentation slides covering international aspects and emerging challenges in cyber law.",
                    //     pdfUrl: ""
                    // },
                    // {
                    //     key: "mindmap-unit-5",
                    //     title: "Mind Map: Unit 5 - International Aspects and Emerging Challenges",
                    //     description: "Visual mind map summarizing international aspects and emerging challenges.",
                    //     pdfUrl: ""
                    // }
                ]
            },

            previousYear: {
                title: "Previous Year Question Papers",
                subtopics: []
            }
        }
    },

    "CSD": {
        title: "Combinational and Sequential Design",
        category: "Technology",
        description: "Digital Electronics and Basic Components",
        icon: BellElectric,
        content: "",
        sections: {
            practicals: {
                title: "Practicals",
                subtopics: [
                    {
                        key: "practical-1",
                        title: "P1: Study of Basic logic Gates",
                        description: "",
                        pdfUrl: "https://drive.google.com/file/d/1BrBlrF1d6Js4LZy0WyF3oEYq7Afnxqh3/view?usp=sharing",
                        extra: "Instructions for practical 1."
                    },
                    {
                        key: "practical-2",
                        title: "P2: De Morgan's laws",
                        description: "",
                        pdfUrl: "https://drive.google.com/file/d/1_B2QQKI4UAdpYq_QktMNc4iuEpVccxzT/view?usp=sharing",
                        extra: "Instructions for practical 2."
                    },
                    {
                        key: "practical-3",
                        title: "P3: De Morgan's laws",
                        description: "",
                        pdfUrl: "https://drive.google.com/file/d/1_JZLFkRo-ieaL2O0qfMy1Ll3d6OlKSwn/view?usp=drive_link",
                        extra: "Instructions for practical 3."
                    },
                ]
            },


            // importantQuestions: {
            //     title: "Practice Questions",
            //     subtopics: [
            //         {
            //             key: "Unit 1",
            //             title: "Unit 1",
            //             description: "",



            //             extra: ""
            //         },
            //     ]
            // },

            notes: {
                title: "Notes",
                subtopics: [
                    {
                        key: "syllabus-Module-1",
                        title: "Unit 1: Logic Gates and Universal Gates",
                        description: "Basic concepts and Combinational and Sequential Design",
                        contentBlocks: [
                            // {
                            //     type: "text",
                            //     content: "This unit covers the fundamental concepts of CSD."
                            // },
                            {
                                type: "list",
                                items: [
                                    "Number Systems: Understand the principles of Binary, Octal, Hexadecimal, BCD, and Excess-3 number systems.",
                                    "Arithmetic Operations: Learn binary and BCD addition and subtraction.",
                                    "Basic and Universal Gates: Study the AND, OR, NOT, XOR, XNOR, NAND, and NOR logic gates.",
                                    "Integrated Circuits (ICs): Explore the functionality and pin configurations of common logic gate ICs, including 7400 (NAND), 7402 (NOR), 7404 (NOT), 7408 (AND), 7432 (OR), 7486 (XOR), and 74266 (XNOR).",
                                    "Universal Gate Implementation: Learn to build all basic gates (AND, OR, NOT, XOR, XNOR) using only NAND gates and only NOR gates.",
                                ],
                                ordered: true,
                                listType: "1"
                            }
                        ]
                    },
                    {
                        key: "syllabus-unit-2",
                        title: "Unit 2: Boolean Algebra",
                        description: "Boolean Algebra and Logic Circuit Minimization",
                        contentBlocks: [
                            // {
                            //     type: "text",
                            //     content: "This unit explores the hardware aspects of IoT systems, including sensors, actuators, and development platforms."
                            // },
                            {
                                type: "list",
                                items: [
                                    "De Morgan's Laws: Verify and apply De Morgan's laws for simplifying Boolean expressions.",
                                    "Circuit Implementation: Implement given Boolean expressions using the minimum number of gates.",
                                    "IC Minimization: Design and implement circuits for given expressions using the minimum number of ICs.",
                                ],
                                ordered: true,
                                listType: "1"
                            }
                        ]
                    },
                    {
                        key: "syllabus-unit-3",
                        title: "Unit 3: Combinational Logic Circuits",
                        description: "K-Maps: Design and implement combinational circuits by minimizing Boolean expressions using Karnaugh Maps (K-maps) for Sum of Products (SOP) and Product of Sums (POS) forms.",
                        contentBlocks: [
                            // {
                            //     type: "text",
                            //     content: "This unit focuses on communication technologies and protocols essential for IoT connectivity and data exchange."
                            // },
                            {
                                type: "list",
                                items: [
                                    "Design and implement a Binary-to-Gray code converter.",
                                    "Design and implement a Gray-to-Binary code converter.",
                                    "Design and implement a Binary-to-BCD code converter."
                                ],
                                ordered: true,
                                listType: "1"
                            }
                        ]
                    },
                    {
                        key: "syllabus-unit-4",
                        title: "Unit 4: Arithmetic Circuits (Adders and Subtractors)",
                        description: "System design considerations and business models for IoT",
                        contentBlocks: [
                            // {
                            //     type: "text",
                            //     content: "This unit covers advanced topics in IoT system design, memory management, debugging, and business model development."
                            // },
                            {
                                type: "list",
                                items: [

                                    {
                                        text: "Adders:",
                                        subitems: [
                                            "Design and implement Half adders and Full adders.",
                                            "Design and implement BCD adders.",
                                            "Design and implement XS-3 adders."
                                        ],
                                        ordered: true,
                                        listType: "a"
                                    },

                                    {
                                        text: "Subractors:",
                                        subitems: [
                                            "Design and implement binary subtractors.",
                                            "Design and implement BCD subtractors.",
                                            "Design and implement XS-3 subtractors."
                                        ],
                                        ordered: true,
                                        listType: "a"
                                    },

                                ],
                                ordered: true,
                                listType: "1"
                            }
                        ]
                    },
                    // {
                    //     key: "syllabus-unit-5",
                    //     title: "Unit 5: IoT Product Development and Ethics",
                    //     description: "Product development, manufacturing, and ethical considerations",
                    //     contentBlocks: [
                    //         {
                    //             type: "text",
                    //             content: "This unit addresses the complete product development lifecycle for IoT devices, from design to market, including ethical considerations."
                    //         },
                    //         {
                    //             type: "list",
                    //             items: [
                    //                 "PCB design process and software tools",
                    //                 "PCB manufacturing techniques",
                    //                 "Cost factors in PCB production",
                    //                 "Designing kits and product considerations",
                    //                 "Software scaling and deployment",
                    //                 "IoT product certification requirements",
                    //                 "Ethical issues in IoT: Privacy, Control, Environment, Crowdsourcing"
                    //             ],
                    //             ordered: true,
                    //             listType: "1"
                    //         }
                    //     ]
                    // }
                ]
            },

            importantQuestions: {
                title: "Practice Questions",

                subtopics:
                    [
                        {
                            key: "Unit 1",
                            title: "Practical 1",
                            // description: "Practical 1",
                            contentBlocks: [
                                {
                                    type: "list",
                                    items: [
                                        "Prove that NAND is Universal Gate. (Draw the necessary Diagrams)",
                                        "Prove that NOR is Universal Gate. (Draw the necessary Diagrams)",
                                        "List and explain Basic Logic Gates with a logic Diagram and Truth Table.",
                                        "What is the decimal equivalent of the binary number 110110?",
                                        "Implement a 2-input XOR gate using only NAND gates.",
                                        "What are the IC numbers for the AND, OR, and NOT gates? Explain pin configuration.",
                                        "What are the IC numbers for the NAND, NOR, XNOR and XOR gates? Explain pin configuration.",
                                        "Explain various Number System.",
                                        {
                                            text: "Add the following Binary Numbers:",
                                            subitems: [

                                                "1 + 1",
                                                "10 + 1",
                                                "11 + 1",
                                                "100 + 10",
                                                "101 + 11",
                                                "110 + 10",
                                                "111 + 1",
                                                "1000 + 100",
                                                "1010 + 101",
                                                "1101 + 100",
                                                "1111 + 1",
                                                "1011 + 11",
                                                "10101 + 1010",
                                                "11001 + 111",
                                                "11100 + 1010"


                                            ],
                                            ordered: true,
                                            listType: "i"
                                        },
                                        {
                                            text: "Subtract the following Binary Numbers:",
                                            subitems: [

                                                "1000 - 0001",
                                                "1001 - 0010",
                                                "1010 - 0011",
                                                "1011 - 0100",
                                                "1100 - 0101",
                                                "1101 - 0110",
                                                "1110 - 0111",
                                                "1111 - 1000",
                                                "1000 - 0010",
                                                "1001 - 0011",
                                                "1010 - 0100",
                                                "1011 - 0101",
                                                "1100 - 0110",
                                                "1101 - 0111",
                                                "1110 - 1000"

                                            ],
                                            ordered: true,
                                            listType: "i"
                                        },
                                        {
                                            text: "Add the following BCD:",
                                            subitems: [
                                                "0010 + 0101",
                                                "0100 + 0011",
                                                "0110 + 0010",
                                                "0101 + 0100",
                                                "0111 + 0010",
                                                "0011 + 0101",
                                                "0100 + 0100",
                                                "0110 + 0110",
                                                "1001 + 0001",
                                                "1000 + 0011",
                                                "1001 + 0100",
                                                "0111 + 0111",
                                                "1000 + 0101",
                                                "1001 + 1000",
                                                "1001 + 1001"
                                            ],
                                            ordered: true,
                                            listType: "i"
                                        },
                                        {
                                            text: "Subtract the following BCD:",
                                            subitems: [
                                                "1000 - 0011",
                                                "0111 - 0010",
                                                "1001 - 0100",
                                                "0101 - 0011",
                                                "0110 - 0010",
                                                "1000 - 0100",
                                                "1001 - 0101",
                                                "0101 - 0010",
                                                "1000 - 0101",
                                                "0111 - 0100",
                                                "1001 - 0010",
                                                "1000 - 0001",
                                                "0101 - 0001",
                                                "0110 - 0101",
                                                "1001 - 0110"
                                            ],
                                            ordered: true,
                                            listType: "i"
                                        },

                                    ],
                                    ordered: true,
                                    listType: "1"
                                }
                            ],
                            extra: ""
                        },
                        {
                            key: "Practical 2",
                            title: "Unit 2",
                            // description: "Practical 2",
                            contentBlocks: [
                                {
                                    type: "list",
                                    items: [
                                        "State and prove De Morgan's first law using a truth table.",
                                        "State 10 laws using a truth table and circuit diagram.",
                                        {
                                            text: "Minimize the Boolean Function using Laws and Draw circuit Diagram:",
                                            subitems: [
                                                "F(A,B,C)=A′B+BC′+BC+AB′C′",
                                                "F(A,B,C)=(A+B)(A+C)",
                                                "F(X, Y, Z) = X′Y + YZ′ + YZ + XY′Z′",
                                                "F(x, y, z) = x’y’z +yz+ xz",
                                                "F(A, B, C) = (A + B’ + C’)(A + B’ + C)(A + B + C’)",
                                                "F(A, B, C, D) = (AB’(C+BD) + A’B’)C",
                                                "F(X, Y, Z) = XY + X(Y+Z) + Y(Y+Z)",


                                            ],
                                            ordered: true,
                                            listType: "a"
                                        },

                                    ],
                                    ordered: true,
                                    listType: "1"
                                }
                            ],
                            extra: ""
                        },
                        {
                            key: "Practical 3",
                            title: "Unit 3",
                            // description: "Practical 3",
                            contentBlocks: [
                                {
                                    type: "list",
                                    items: [
                                        `What is K - map ? Minimize the Boolean Function using K - map and Draw circuit Diagram.
                                                    F(A, B, C, D) = ∑m(0, 1, 2, 5, 7, 8, 9, 10, 13, 15)`,


                                        {
                                            text: "Minimize the Boolean Function using K-map and Draw circuit Diagram",
                                            subitems: [
                                                "F (A, B, C, D) = ∑m (0, 1, 2, 5, 7, 8, 9, 10, 13, 15)",
                                                "F(A,b) = Σ(0,2,3)",
                                                "F(x,y)= Σ(0,1,3)",
                                                "y(A,B,C) = Σ (0,1,3,6,7)",
                                                "y = Σ (4,5,7)",
                                                "F(A,B,C) = Σ (1,2,3,7)",
                                                "F(A,B,C) = Σ (1,3,5,7)",
                                                "F(A,B,C,D) = Σ (1,2,3,5,8,10,11,12)",
                                                "F(w,x,y,z) = Σ (4,5,6,7,12,13,14,15)",
                                                "F(A,B,C) = π (0,1,6,7)",
                                                "F(x,y,z) = π (0,1,2,3,5,7)",
                                                "y = ABC+ ABC+AB C+ ABC+ABC",
                                            ],
                                            ordered: true,
                                            listType: "i"
                                        },

                                    ],
                                    ordered: true,
                                    listType: "1"
                                }
                            ],
                            extra: ""
                        },

                        // {
                        //     key: "Unit 4",
                        //     title: "Unit 4",
                        //     description: "",
                        //     contentBlocks: [
                        //         {
                        //             type: "list",
                        //             items: [
                        //                 "Explain the importance of memory management in embedded IoT devices.",
                        //                 "Differentiate between RAM and ROM and Flash memory in IoT systems with examples.",
                        //                 "How can we optimize RAM usage in an embedded IoT device? Give two examples.",
                        //                 "What techniques can be used to improve performance and battery life in IoT systems?",
                        //                 "Define libraries in embedded programming. Explain their role with an IoT example.",
                        //                 "What is debugging? ",
                        //                 "Explain the concept of the Business Model Canvas. Why is it important for IoT startups?",
                        //                 "Write short notes on any three IoT business models (e.g., subscriptions, customisation, sensor networks).",

                        //             ],
                        //             ordered: true,
                        //             listType: "1"
                        //         }
                        //     ],
                        //     extra: ""
                        // },

                        // {
                        //     key: "Unit 5",
                        //     title: "Unit 5",
                        //     description: "",
                        //     contentBlocks: [
                        //         {
                        //             type: "list",
                        //             items: [
                        //                 "What is the design process of PCB? Explain.",
                        //                 "List and explain the manufacturing PCB.",
                        //                 "Which things affect the cost of PCB? Explain in detail.",
                        //                 "How to design a PCB (Printed Circuit Board)? List and explain the software choices for designing a PCB.",
                        //                 "What we should considered to before producing a product? Explain the concept of designing kits.",
                        //                 "How to Scale-Up Software? List and explain various factors that require to focus while scaling up the software.",
                        //                 "Discuss the various certification issue for the IOT product.",

                        //                 {
                        //                     text: "Explain the following section regarding the ethical issues specific to IOT:",
                        //                     subitems: [
                        //                         "PRIVACY",
                        //                         "CONTROL",
                        //                         "ENVIRONMENT",
                        //                         "CROWDSOURCING",
                        //                     ],
                        //                     ordered: true,
                        //                     listType: "a"
                        //                 },
                        //             ],
                        //             ordered: true,
                        //             listType: "1"
                        //         }
                        //     ],
                        //     extra: ""
                        // },
                    ]


            },


            // ppts: {
            //     title: "PPTs",
            //     subtopics: []
            // },

            // previousYear: {
            //     title: "Previous Year Question Papers",
            //     subtopics: []
            // }
        }
    },
    "Internet-of-Things": {
        title: "Internet of Things",
        category: "Technology",
        description: "Understand the concept of IoT, how devices communicate, and its real-world applications.",
        icon: Functions,
        content: "The Internet of Things (IoT) refers to a network of interconnected physical devices that can collect and exchange data using embedded sensors and software. Examples include smart homes, wearable devices, and industrial automation systems. IoT enables better monitoring, data-driven decision-making, and automation across industries.",

        sections: {
            practicals: {
                title: "Practicals",
                subtopics: [
                    {
                        key: "practical-1",
                        title: "P1: Basic Setup",
                        description: "Starting Raspbian OS, Familiarising with Raspberry Pi",
                        pdfUrl: "https://drive.google.com/file/d/1KcDzZ34v8ODWt2fJcWbT8rdoKsvlAA-U/view?usp=sharing",
                        extra: "Instructions for practical 1."
                    },
                    {
                        key: "practical-2",
                        title: "P2: Controlling LEDs",
                        description: "Control multiple LEDs using Raspberry Pi GPIO pins.",
                        pdfUrl: "https://drive.google.com/file/d/16h8s-ztFHstI7llI9z2kxuPLicMUnCj4/view?usp=drive_link",
                        contentBlocks: [
                            {
                                type: "table",
                                headers: ["S.No", "Rsp Pi GPIO number", "Rsp Pi PIN number", "LED board"],
                                rows: [
                                    ["1", "GPIO 2", "PIN 3", "D0 (1)"],
                                    ["2", "GPIO 3", "PIN 5", "D1 (2)"],
                                    ["3", "GPIO 4", "PIN 7", "D2 (3)"],
                                    ["4", "GPIO 17", "PIN 11", "D3 (4)"],
                                    ["5", "GPIO 27", "PIN 13", "D4 (5)"],
                                    ["6", "GPIO 22", "PIN 15", "D5 (6)"],
                                    ["7", "GPIO 10", "PIN 19", "D6 (7)"],
                                    ["8", "GPIO 9", "PIN 21", "D7 (8)"],
                                    ["9", "GND", "PIN 6", "GND (0)"]
                                ]
                            },
                            {
                                type: "code",
                                language: "python",
                                code: `import RPi.GPIO as GPIO
import time

# Define GPIO pins connected to D0–D7
led_pins = [2, 3, 4, 17, 27, 22, 10, 9]

GPIO.setmode(GPIO.BCM)

# Setup all pins as output and turn them off
for pin in led_pins:
    GPIO.setup(pin, GPIO.OUT)
    GPIO.output(pin, GPIO.LOW)

# Basic patterns
def all_on():
    for pin in led_pins:
        GPIO.output(pin, GPIO.HIGH)

def all_off():
    for pin in led_pins:
        GPIO.output(pin, GPIO.LOW)

def blink_all(times=3, delay=0.5):
    for _ in range(times):
        all_on()
        time.sleep(delay)
        all_off()
        time.sleep(delay)

def chasing(delay=0.1):
    for pin in led_pins:
        GPIO.output(pin, GPIO.HIGH)
        time.sleep(delay)
        GPIO.output(pin, GPIO.LOW)

def ping_pong(delay=0.1):
    for pin in led_pins + led_pins[::-1]:
        GPIO.output(pin, GPIO.HIGH)
        time.sleep(delay)
        GPIO.output(pin, GPIO.LOW)

# Run test patterns
try:
    while True:
        blink_all()
        chasing()
        ping_pong()
except KeyboardInterrupt:
    print("Exiting...")
finally:
    all_off()
    GPIO.cleanup()

                                `
                            }
                        ],
                        extra: "Author: Pritee"
                    },

                    {
                        key: "practical-3",
                        // practical: "Practical 3",
                        title: "P3: Displaying Time on 7-Segment",
                        description: "Learn how to display time using a 4-digit 7-segment display and Raspberry Pi.",
                        table: [

                            ["S.No", "Rsp Pi GPIO number", "Rsp Pi PIN number", "7-Segment Display"],
                            ["1", "GPIO 26", "PIN 37", "Segment a"],
                            ["2", "GPIO 19", "PIN 35", "Segment b"],
                            ["3", "GPIO 13", "PIN 33", "Segment c"],
                            ["4", "GPIO 6", "PIN 31", "Segment d"],
                            ["5", "GPIO 5", "PIN 29", "Segment e"],
                            ["6", "GPIO 11", "PIN 23", "Segment f"],
                            ["7", "GPIO 9", "PIN 21", "Segment g"],
                            ["8", "GPIO 10", "PIN 19", "Segment DP/DEC"],
                            ["9", "GPIO 7", "PIN 26", "Digit 3 (Leftmost/3)"],
                            ["10", "GPIO 8", "PIN 24", "Digit 2 (2)"],
                            ["11", "GPIO 25", "PIN 22", "Digit 1 (1)"],
                            ["12", "GPIO 24", "PIN 18", "Digit 0 (Rightmost/0)"]

                        ],
                        pdfUrl: "https://drive.google.com/file/d/1eFCWgNZ61CONvCYLy2x3nxwM4LJDAOsF/view?usp=sharing",
                        code: `import RPi.GPIO as GPIO
import time
import datetime

GPIO.setmode(GPIO.BCM)
GPIO.setwarnings(False)

# GPIO ports for the 7-segment pins
segment8 = (26, 19, 13, 6, 5, 11, 9, 10)
for segment in segment8:
    GPIO.setup(segment, GPIO.OUT)
    GPIO.output(segment, 0)

# Digit pins
digits = [7, 8, 25, 24]  # Leftmost to rightmost
for digit in digits:
    GPIO.setup(digit, GPIO.OUT)
    GPIO.output(digit, 0)

# Segment patterns for numbers 0-9
null  = [1, 1, 1, 1, 1, 1, 1]
zero  = [0, 0, 0, 0, 0, 0, 1]
one   = [1, 0, 0, 1, 1, 1, 1]
two   = [0, 0, 1, 0, 0, 1, 0]
three = [0, 0, 0, 0, 1, 1, 0]
four  = [1, 0, 0, 1, 1, 0, 0]
five  = [0, 1, 0, 0, 1, 0, 0]
six   = [0, 1, 0, 0, 0, 0, 0]
seven = [0, 0, 0, 1, 1, 1, 1]
eight = [0, 0, 0, 0, 0, 0, 0]
nine  = [0, 0, 0, 0, 1, 0, 0]

# Function to display a number on the 7-segment
def print_segment(character):
    mapping = {
        0: zero, 1: one, 2: two, 3: three, 4: four,
        5: five, 6: six, 7: seven, 8: eight, 9: nine
    }
    segments = mapping.get(character, null)
    for i in range(7):
        GPIO.output(segment8[i], segments[i])

# Main loop to display time
try:
    while True:
        now = datetime.datetime.now()
        hour = now.hour
        minute = now.minute

        # Break hours and minutes into digits
        h1, h2 = divmod(hour, 10)
        m1, m2 = divmod(minute, 10)

        delay_time = 0.001  # short delay to create virtual multiplexing effect

        # Display Digit 1 (h1)
        GPIO.output(digits[0], 1)
        print_segment(h1)
        time.sleep(delay_time)
        GPIO.output(digits[0], 0)

        # Display Digit 2 (h2) with decimal point
        GPIO.output(digits[1], 1)
        print_segment(h2)
        GPIO.output(segment8[7], 1)  # decimal point ON
        time.sleep(delay_time)
        GPIO.output(segment8[7], 0)  # decimal point OFF
        GPIO.output(digits[1], 0)

        # Display Digit 3 (m1)
        GPIO.output(digits[2], 1)
        print_segment(m1)
        time.sleep(delay_time)
        GPIO.output(digits[2], 0)

        # Display Digit 4 (m2)
        GPIO.output(digits[3], 1)
        print_segment(m2)
        time.sleep(delay_time)
        GPIO.output(digits[3], 0)

except KeyboardInterrupt:
    print("Exiting...")

finally:
    for segment in segment8:
        GPIO.output(segment, 0)
    for digit in digits:
        GPIO.output(digit, 0)
    GPIO.cleanup()
`,
                        extra: "Author: Pritee"
                    },
                    {
                        key: "practical-4",
                        title: "P4: Controll LEDs with WA",
                        description: "Control multiple LEDs using WhatsApp.",
                        table: [


                            ["S.No", "Rsp Pi GPIO number", "Rsp Pi PIN number", "LED board"],
                            ["1", "GPIO 2", "PIN 3", "D0 (1)"],
                            ["2", "GPIO 3", "PIN 5", "D1 (2)"],
                            ["3", "GPIO 4", "PIN 7", "D2 (3)"],
                            ["4", "GPIO 17", "PIN 11", "D3 (4)"],
                            ["5", "GPIO 27", "PIN 13", "D4 (5)"],
                            ["6", "GPIO 22", "PIN 15", "D5 (6)"],
                            ["7", "GPIO 10", "PIN 19", "D6 (7)"],
                            ["8", "GPIO 9", "PIN 21", "D7 (8)"],
                            ["9", "GND", "PIN 6", "GND (0)"],


                        ],
                        pdfUrl: "https://drive.google.com/file/d/1GfS9x3_FkNnx2wP25zTi1D20-zHdyQiR/view?usp=sharing",
                        code: `
from flask import Flask, request
from twilio.twiml.messaging_response import MessagingResponse
import RPi.GPIO as GPIO

# Update with your 8 GPIO pins
LED_PINS = {
    "led1": 2,
    "led2": 3,
    "led3": 4,
    "led4": 17,
    "led5": 27,
    "led6": 22,
    "led7": 10,
    "led8": 9
}

# Setup GPIO
GPIO.setmode(GPIO.BCM)
GPIO.setwarnings(False)
for pin in LED_PINS.values():
    GPIO.setup(pin, GPIO.OUT)
    GPIO.output(pin, GPIO.LOW)

app = Flask(__name__)

@app.route("/whatsapp", methods=["POST"])
def whatsapp():
    msg = request.form.get('Body', '').lower().strip()
    response = MessagingResponse()

    if "on" in msg or "off" in msg:
        found = False
        for led, pin in LED_PINS.items():
            if led in msg:
                state = GPIO.HIGH if "on" in msg else GPIO.LOW
                GPIO.output(pin, state)
                response.message(f"{led.upper()} turned {'ON' if state else 'OFF'}")
                found = True
                break

        if not found:
            if "all on" in msg:
                for pin in LED_PINS.values():
                    GPIO.output(pin, GPIO.HIGH)
                response.message("All LEDs turned ON")
            elif "all off" in msg:
                for pin in LED_PINS.values():
                    GPIO.output(pin, GPIO.LOW)
                response.message("All LEDs turned OFF")
            else:
                response.message("Invalid LED command.")
    else:
        response.message("Try: led1 on, led3 off, all on, all off")

    return str(response)

@app.route("/")
def home():
    return "Welcome to the LED control app."

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)

        `,
                        extra: "Author: Pritee"
                    },
                    {
                        key: "practical-5",
                        title: "P5:  Fingerprint Sensor interfacing with Raspberry Pi",
                        description: "Fingerprint-based IoT Door Lock (LED simulation) ",
                        // table: [

                        //     ["S.No", "Rsp Pi GPIO number", "Rsp Pi PIN number", "board name"],
                        //     ["1", "GPIO 2", "PIN 3", "D0"],
                        //     ["2", "GPIO 3", "PIN 5", "D1"],
                        //     ["3", "GPIO 4", "PIN 7", "D2"],
                        //     ["4", "GPIO 17", "PIN 11", "D3"],
                        //     ["5", "GPIO 27", "PIN 13", "D4"],
                        //     ["6", "GPIO 22", "PIN 15", "D5"],
                        //     ["7", "GPIO 10", "PIN 19", "D6"],
                        //     ["8", "GPIO 9", "PIN 21", "D7"],
                        //     ["9", "GND", "PIN 6", "GND"],

                        // ],
                        pdfUrl: "https://drive.google.com/file/d/12sTJr3crRoj3z3S_BjTk9Wr7iFg8YOBP/view?usp=sharing",
                        code: `
from pyfingerprint.pyfingerprint import PyFingerprint
import RPi.GPIO as GPIO
import time

# Setup LED
LED_PIN = 17
GPIO.setmode(GPIO.BCM)
GPIO.setup(LED_PIN, GPIO.OUT)
GPIO.output(LED_PIN, GPIO.LOW)

try:
f = PyFingerprint('/dev/ttyUSB0', 57600, 0xFFFFFFFF, 0x00000000)
if not f.verifyPassword():
        raise ValueError('Fingerprint sensor password is wrong!')

print("Fingerprint sensor ready!")
print("Templates stored: " + str(f.getTemplateCount()))

except Exception as e:
print("Error: " + str(e))
exit(1)

try:
while True:
    print("Place your finger...")
while not f.readImage():
pass

f.convertImage(0x01)
result = f.searchTemplate()
positionNumber = result[0]

if positionNumber == -1:
    print("Access Denied")
GPIO.output(LED_PIN, GPIO.LOW)
        else:
print("Access Granted (Template #" + str(positionNumber) + ")")
GPIO.output(LED_PIN, GPIO.HIGH)
time.sleep(5)
GPIO.output(LED_PIN, GPIO.LOW)

except KeyboardInterrupt:
print("Exiting program...")
GPIO.cleanup()

    `,
                        extra: "Author: Pritee"
                    },
                    {
                        key: "practical-6",
                        title: "P6: Web Controlled Home Automation",
                        description: "Control multiple LEDs using web app.",
                        table: [


                            ["S.No", "Rsp Pi GPIO number", "Rsp Pi PIN number", "LED board"],
                            ["1", "GPIO 2", "PIN 3", "D0 (1)"],
                            ["2", "GPIO 3", "PIN 5", "D1 (2)"],
                            ["3", "GPIO 4", "PIN 7", "D2 (3)"],
                            ["4", "GPIO 17", "PIN 11", "D3 (4)"],
                            ["5", "GPIO 27", "PIN 13", "D4 (5)"],
                            ["6", "GPIO 22", "PIN 15", "D5 (6)"],
                            ["7", "GPIO 10", "PIN 19", "D6 (7)"],
                            ["8", "GPIO 9", "PIN 21", "D7 (8)"],
                            ["9", "GND", "PIN 6", "GND (0)"],


                        ],
                        pdfUrl: "https://drive.google.com/file/d/1PYMOg4eNwJH05X9jRcZkhyJxG6RaEcm5/view?usp=drive_link",
                        code: `
#Python Flask Code(app.py)
#This will create a web server and let you turn ON/OFF each LED.  

from flask import Flask, render_template
import RPi.GPIO as GPIO

app = Flask(__name__)

# GPIO setup
GPIO.setmode(GPIO.BCM)
LED_PINS = {
    "Light": 2,
    "Fan": 3,
    "TV": 4,
    "Fridge": 17,
    "AC": 27,
    "Heater": 22,
    "Lamp": 10,
    "Speaker": 9
}

# Set all as output & OFF
for pin in LED_PINS.values():
    GPIO.setup(pin, GPIO.OUT)
    GPIO.output(pin, GPIO.LOW)

@app.route("/")
def index():
    return render_template("index.html", devices=LED_PINS)

@app.route("/<device>/<action>")
def control(device, action):
    pin = LED_PINS.get(device)
    if pin:
        GPIO.output(pin, GPIO.HIGH if action == "on" else GPIO.LOW)
        return f"{device} turned {action.upper()}!"
    return "Invalid device!"

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)


#HTML Page(templates / index.html):

<html>
    <head>
    <title>Home Automation </title>
        </head>
        < body >
        <h2>Web Controlled Home Automation </h2>
{% for name, pin in devices.items() %}
<p>{{ name }}:
<a href="/{{name}}/on" > ON </a>
    < a href = "/{{name}}/off" > OFF </a>
        </p>
{% endfor %}
</body>
    </html>

        `,
                        extra: "Author: Pritee"
                    },
                    {
                        key: "practical-21",
                        title: "Enroll Fingerprint",
                        description: "Enroll fingerprint using fingerprint sensor..",
                        code: `
from pyfingerprint.pyfingerprint import PyFingerprint

try:
f = PyFingerprint('/dev/serial0', 57600, 0xFFFFFFFF, 0x00000000)
if (f.verifyPassword() == False):
        raise ValueError('The given fingerprint sensor password is wrong!')

except Exception as e:
print('Failed to initialize fingerprint sensor!')
print('Exception message: ' + str(e))
exit(1)

try:
print('Waiting for finger...')
while (f.readImage() == False):
    pass

f.convertImage(0x01)

result = f.searchTemplate()
positionNumber = result[0]

if positionNumber >= 0:
    print('Template already exists at position #' + str(positionNumber))
exit(0)

print('Remove finger...')
while (f.readImage() == True):
    pass

print('Waiting for same finger again...')
while (f.readImage() == False):
    pass

f.convertImage(0x02)

if (f.compareCharacteristics() == 0):
        raise Exception('Fingers do not match')

positionNumber = f.storeTemplate()
print('Finger enrolled successfully at position #' + str(positionNumber))

except Exception as e:
print('Operation failed!')
print('Exception message: ' + str(e))
exit(1)

    `,
                        extra: "Instructions for practical 5."
                    },
                    {
                        key: "practical-22",
                        title: "Search Fingerprint",
                        description: "Search fingerprint ",
                        code: `
from pyfingerprint.pyfingerprint import PyFingerprint

try:
f = PyFingerprint('/dev/serial0', 57600, 0xFFFFFFFF, 0x00000000)
if (f.verifyPassword() == False):
        raise ValueError('The given fingerprint sensor password is wrong!')

except Exception as e:
print('Failed to initialize fingerprint sensor!')
print('Exception message: ' + str(e))
exit(1)

try:
print('Waiting for finger...')
while (f.readImage() == False):
    pass

f.convertImage(0x01)

result = f.searchTemplate()
positionNumber = result[0]
accuracyScore = result[1]

if (positionNumber == -1):
    print('No match found!')
else:
print(f'Found match at position #{positionNumber} with accuracy score {accuracyScore}')

except Exception as e:
print('Operation failed!')
print('Exception message: ' + str(e))
exit(1)

                `,
                        extra: "Instructions for practical 5."
                    },
                    {
                        key: "practical-11",
                        title: "Check the 7-segment display",
                        description: "Check and display numbers on the 7-segment display.",

                        code: `import RPi.GPIO as GPIO
import time

# Segment pins: A, B, C, D, E, F, G, DP
segments = [26, 19, 13, 6, 5, 11, 9, 10]

# Digit control pins(common cathode logic):
# D1, D2, D3(25), D4(24)
digits = [7, 8, 25, 24]

GPIO.setmode(GPIO.BCM)
GPIO.setwarnings(False)

# Setup segment pins
for seg in segments:
    GPIO.setup(seg, GPIO.OUT)
GPIO.output(seg, 0)

# Setup digit control pins
for dig in digits:
    GPIO.setup(dig, GPIO.OUT)
GPIO.output(dig, 1)  # HIGH = OFF(for common cathode)

# Test each segment individually
print("Testing segments...")
for i, seg in enumerate(segments):
    GPIO.output(seg, 1)  # Turn ON this segment
time.sleep(0.5)
GPIO.output(seg, 0)  # Turn it OFF

# Test each digit with all segments ON(except DP for clarity)
    print("Testing digits...")
for digit in digits:
    # Turn on all segments(skip DP)
for seg in segments[: -1]:
GPIO.output(seg, 1)

GPIO.output(digit, 0)  # Turn ON this digit
time.sleep(0.5)
GPIO.output(digit, 1)  # Turn it OFF

    # Turn off segments
for seg in segments:
    GPIO.output(seg, 0)

GPIO.cleanup()
print("Test completed.")
    `,
                        extra: "Instructions for practical 3."
                    },
                    {
                        key: "practical-12",
                        title: "7 segment display",
                        description: "Display it on the 7-segment display.",
                        code: `
import RPi.GPIO as GPIO
import time
    from datetime import datetime

# Segment pins(A B C D E F G DP)
segments = [26, 19, 13, 6, 5, 11, 9, 10]

# Digit control pins(D1, D2, D3, D4)
digits = [7, 8, 25, 24]

# Segment map: 0 = ON, 1 = OFF(common anode)
digit_map = {
    '0': [0, 0, 0, 0, 0, 0, 1, 1],
    '1': [1, 0, 0, 1, 1, 1, 1, 1],
    '2': [0, 0, 1, 0, 0, 1, 0, 1],
    '3': [0, 0, 0, 0, 1, 1, 0, 1],
    '4': [1, 0, 0, 1, 1, 0, 0, 1],
    '5': [0, 1, 0, 0, 1, 0, 0, 1],
    '6': [0, 1, 0, 0, 0, 0, 0, 1],
    '7': [0, 0, 0, 1, 1, 1, 1, 1],
    '8': [0, 0, 0, 0, 0, 0, 0, 1],
    '9': [0, 0, 0, 0, 1, 0, 0, 1],
    ' ': [1, 1, 1, 1, 1, 1, 1, 1]
}

GPIO.setmode(GPIO.BCM)
GPIO.setwarnings(False)

# Setup all GPIOs
for seg in segments:
    GPIO.setup(seg, GPIO.OUT)
GPIO.output(seg, 1)  # OFF(common anode)

for dig in digits:
    GPIO.setup(dig, GPIO.OUT)
GPIO.output(dig, 1)  # OFF

def display_digits(value, show_colon = False):
for i in range(4):
    seg_values = digit_map.get(value[i], digit_map[' ']).copy()
if show_colon and i == 1:
seg_values[7] = 0  # DP ON
        else:
seg_values[7] = 1  # DP OFF

        # Set segments
for j in range(8):
    GPIO.output(segments[j], seg_values[j])

        # Turn on current digit
GPIO.output(digits[i], 0)
time.sleep(0.003)
GPIO.output(digits[i], 1)

        # Turn off segments(optional: prevents ghosting)
for j in range(8):
    GPIO.output(segments[j], 1)

def loop_display_time():
try:
while True:
    now = datetime.now()
current_time = now.strftime("%H%M")  # or "%M%S"
blink = (now.second % 2 == 0)

for _ in range(50):
    display_digits(current_time, show_colon = blink)

    except KeyboardInterrupt:
GPIO.cleanup()
print("\nStopped and cleaned up GPIO.")

loop_display_time()
    `,
                        extra: "Instructions for practical 3."
                    },




                    {
                        key: "practical-13",
                        title: "Blink LEDs using WA msg",
                        description: "Control multiple LEDs using Raspberry Pi GPIO pins.",
                        table: [

                            ["S.No", "Rsp Pi GPIO number", "Rsp Pi PIN number", "board name"],
                            ["1", "GPIO 2", "PIN 3", "D0"],
                            ["2", "GPIO 3", "PIN 5", "D1"],
                            ["3", "GPIO 4", "PIN 7", "D2"],
                            ["4", "GPIO 17", "PIN 11", "D3"],
                            ["5", "GPIO 27", "PIN 13", "D4"],
                            ["6", "GPIO 22", "PIN 15", "D5"],
                            ["7", "GPIO 10", "PIN 19", "D6"],
                            ["8", "GPIO 9", "PIN 21", "D7"],
                            ["9", "GND", "PIN 6", "GND"],

                        ],
                        code: `
from flask import Flask, request
from twilio.twiml.messaging_response import MessagingResponse
import RPi.GPIO as GPIO
import threading
import time

# Define GPIO pins for each LED
LED_PINS = {
        "led1": 2,
        "led2": 3,
        "led3": 4,
        "led4": 17,
        "led5": 27,
        "led6": 22,
        "led7": 10,
        "led8": 9
    }

# Setup GPIO
GPIO.setmode(GPIO.BCM)
for pin in LED_PINS.values():
    GPIO.setup(pin, GPIO.OUT)
GPIO.output(pin, GPIO.LOW)

# Dictionary to keep track of blinking threads
blinking_threads = {}

# Function to blink an LED
def blink_led(pin, stop_event, interval = 0.5):
while not stop_event.is_set():
GPIO.output(pin, GPIO.HIGH)
time.sleep(interval)
GPIO.output(pin, GPIO.LOW)
time.sleep(interval)

app = Flask(__name__)

@app.route("/whatsapp", methods = ["POST"])
def whatsapp():
msg = request.form.get('Body').lower().strip()
response = MessagingResponse()
    
    # Handle ON / OFF commands
if "on" in msg or "off" in msg:
for led, pin in LED_PINS.items():
    if led in msg:
                # If LED was blinking, stop it before setting state
if led in blinking_threads:
    blinking_threads[led]['stop'].set()
blinking_threads[led]['thread'].join()
                    del blinking_threads[led]

state = GPIO.HIGH if "on" in msg else GPIO.LOW
GPIO.output(pin, state)
response.message(f"{led.upper()} turned {'ON' if state else 'OFF'}")
break
        else:
if "all on" in msg:
    for led, pin in LED_PINS.items():
        if led in blinking_threads:
            blinking_threads[led]['stop'].set()
blinking_threads[led]['thread'].join()
                        del blinking_threads[led]
GPIO.output(pin, GPIO.HIGH)
response.message("All LEDs turned ON")
            elif "all off" in msg:
for led, pin in LED_PINS.items():
    if led in blinking_threads:
        blinking_threads[led]['stop'].set()
blinking_threads[led]['thread'].join()
                        del blinking_threads[led]
GPIO.output(pin, GPIO.LOW)
response.message("All LEDs turned OFF")
            else:
response.message("Invalid LED command.")

    # Handle BLINK command
    elif "blink" in msg:
for led, pin in LED_PINS.items():
    if led in msg:
                # If already blinking, restart
if led in blinking_threads:
    blinking_threads[led]['stop'].set()
blinking_threads[led]['thread'].join()

stop_event = threading.Event()
t = threading.Thread(target = blink_led, args = (pin, stop_event))
t.start()
blinking_threads[led] = { 'thread': t, 'stop': stop_event }
response.message(f"{led.upper()} is now blinking")
break
        else:
response.message("Invalid blink command. Try led3 blink")

    else:
response.message("Send: led1 on, led2 off, all on, led3 blink, etc.")

return str(response)

@app.route("/") 
def home:
return "Welcome to the LED control app."


if __name__ == "__main__":
    app.run(host = "0.0.0.0", port = 5000)

        `,
                        extra: "Author: Pritee"
                    },


                ]
            },

            importantQuestions: {
                title: "Practice Questions",

                subtopics:
                    [
                        {
                            key: "Unit 1",
                            title: "Unit 1",
                            description: "",
                            contentBlocks: [
                                {
                                    type: "list",
                                    items: [
                                        "What are the flavors of the Internet of Things?",
                                        "What are enchanted Objects? Explain applications of IoT.",
                                        "What is IoT components? explain each in detail.",
                                        "Explain the characteristics of IoT.",
                                        "Explain the advantages and disadvantages of IoT.",
                                        "Write an equation of the \"Internet\" of \"Things\". And explain the purpose of IOT.",
                                        "Explain with examples how the technology has always been associated with magic.",
                                        {
                                            text: "Describe following:",
                                            subitems: [
                                                "IP address",
                                                "DNS",
                                                "MAC address",
                                                "dynamic IP address",
                                                "static IP address",
                                                "IPv4",
                                                "IPv6",
                                                "sketching",
                                                "familarity",
                                                "open source",
                                                "closed source"
                                            ],
                                            ordered: true,
                                            listType: "a"
                                        },
                                        "Explain TCP/IP Model with diagram.",
                                        "Differentiate between TCP and UDP protocols.",
                                        "List and explain application layer protocols."
                                    ],
                                    ordered: true,
                                    listType: "1"
                                }
                            ],
                            extra: ""
                        },
                        {
                            key: "Unit 2",
                            title: "Unit 2",
                            description: "",
                            contentBlocks: [
                                {
                                    type: "list",
                                    items: [
                                        "What is Non-Digital methods? List and explain the common options of non-digital methods.",
                                        "Define and explain the Laser cutting.",
                                        "Explain 3D Printer and its types in details.",
                                        "Define and explain the concept of CNC milling.",
                                        "Define sensor. Explain various types of sensors.",
                                        "Define actuator. Explain various types of actuators.",
                                        "Compare Arduino and Raspberry Pi in detail.",
                                        {
                                            text: "Write a note on following terms:",
                                            subitems: [
                                                "openness in enbedded platforms",
                                                "Repurposing/Recycling",
                                                "SoC",
                                                "microcontroller",
                                            ],
                                            ordered: true,
                                            listType: "a"
                                        },
                                        "Explain Arduino. What are the things need to be considered for developing on the Arduino?",
                                        "Explain Raspberry Pi Model B. What are the things need to be considered for developing on the Raspberry Pi?",
                                    ],
                                    ordered: true,
                                    listType: "1"
                                }
                            ],
                            extra: ""
                        },
                        {
                            key: "Unit 3",
                            title: "Unit 3",
                            description: "",
                            contentBlocks: [
                                {
                                    type: "list",
                                    items: [
                                        "Explain Clockodillo in Details.",
                                        "What is API? Explain.",
                                        {
                                            text: "Write a note on following terms:",
                                            subitems: [
                                                "MQTT",
                                                "Polling",
                                                "Comet",
                                                "XMPP",
                                                "CoAP",
                                                "Mashing of API",
                                                "Scraping",
                                            ],
                                            ordered: true,
                                            listType: "a"
                                        },
                                        "Explain Hardware and Specification NodeMCU ESP8266.",
                                        "Write a note on NodeMCU ESP8266.",
                                        "Explain Communication of ESP8266.",
                                        "Explain the main features and hardware architecture of the NodeMCU ESP8266 development board.",
                                        "Draw and describe the pin configuration of the NodeMCU ESP8266. Mention the functions of GPIO pins.",
                                        "What are firmware and Wi-Fi in the context of NodeMCU ESP8266? Why are they important?",
                                        "List and explain at least three real-life applications of NodeMCU ESP8266 using Arduino IDE with sensors and actuators."
                                    ],
                                    ordered: true,
                                    listType: "1"
                                }
                            ],
                            extra: ""
                        },

                        {
                            key: "Unit 4",
                            title: "Unit 4",
                            description: "",
                            contentBlocks: [
                                {
                                    type: "list",
                                    items: [
                                        "Explain the importance of memory management in embedded IoT devices.",
                                        "Differentiate between RAM and ROM and Flash memory in IoT systems with examples.",
                                        "How can we optimize RAM usage in an embedded IoT device? Give two examples.",
                                        "What techniques can be used to improve performance and battery life in IoT systems?",
                                        "Define libraries in embedded programming. Explain their role with an IoT example.",
                                        "What is debugging? ",
                                        "Explain the concept of the Business Model Canvas. Why is it important for IoT startups?",
                                        "Write short notes on any three IoT business models (e.g., subscriptions, customisation, sensor networks).",

                                    ],
                                    ordered: true,
                                    listType: "1"
                                }
                            ],
                            extra: ""
                        },

                        {
                            key: "Unit 5",
                            title: "Unit 5",
                            description: "",
                            contentBlocks: [
                                {
                                    type: "list",
                                    items: [
                                        "What is the design process of PCB? Explain.",
                                        "List and explain the manufacturing PCB.",
                                        "Which things affect the cost of PCB? Explain in detail.",
                                        "How to design a PCB (Printed Circuit Board)? List and explain the software choices for designing a PCB.",
                                        "What we should considered to before producing a product? Explain the concept of designing kits.",
                                        "How to Scale-Up Software? List and explain various factors that require to focus while scaling up the software.",
                                        "Discuss the various certification issue for the IOT product.",

                                        {
                                            text: "Explain the following section regarding the ethical issues specific to IOT:",
                                            subitems: [
                                                "PRIVACY",
                                                "CONTROL",
                                                "ENVIRONMENT",
                                                "CROWDSOURCING",
                                            ],
                                            ordered: true,
                                            listType: "a"
                                        },
                                    ],
                                    ordered: true,
                                    listType: "1"
                                }
                            ],
                            extra: ""
                        },
                    ]


            },

            notes: {
                title: "Notes",
                subtopics: [
                    {
                        key: "syllabus-unit-1",
                        title: "Unit 1: Introduction to IoT",
                        description: "Basic concepts and fundamentals of Internet of Things",
                        contentBlocks: [
                            {
                                type: "text",
                                content: "This unit covers the fundamental concepts of Internet of Things (IoT), including its definition, components, characteristics, and applications."
                            },
                            {
                                type: "list",
                                items: [
                                    "Flavors of Internet of Things",
                                    "Enchanted Objects and IoT applications",
                                    "IoT components (sensors, actuators, connectivity)",
                                    "Characteristics and advantages/disadvantages of IoT",
                                    "TCP/IP Model and network protocols",
                                    "IP addressing, DNS, MAC addresses",
                                    "Application layer protocols"
                                ],
                                ordered: true,
                                listType: "1"
                            }
                        ]
                    },
                    {
                        key: "syllabus-unit-2",
                        title: "Unit 2: IoT Hardware and Platforms",
                        description: "Hardware components and development platforms for IoT",
                        contentBlocks: [
                            {
                                type: "text",
                                content: "This unit explores the hardware aspects of IoT systems, including sensors, actuators, and development platforms."
                            },
                            {
                                type: "list",
                                items: [
                                    "Non-digital methods and traditional manufacturing",
                                    "Laser cutting technology",
                                    "3D Printing and its types",
                                    "CNC milling processes",
                                    "Sensors: types and applications",
                                    "Actuators: types and functions",
                                    "Arduino vs Raspberry Pi comparison",
                                    "Embedded platforms and SoC concepts",
                                    "Openness and repurposing in embedded systems"
                                ],
                                ordered: true,
                                listType: "1"
                            }
                        ]
                    },
                    {
                        key: "syllabus-unit-3",
                        title: "Unit 3: IoT Communication and Protocols",
                        description: "Communication protocols and connectivity solutions for IoT",
                        contentBlocks: [
                            {
                                type: "text",
                                content: "This unit focuses on communication technologies and protocols essential for IoT connectivity and data exchange."
                            },
                            {
                                type: "list",
                                items: [
                                    "Clockodillo and time synchronization",
                                    "API concepts and integration",
                                    "MQTT protocol for IoT messaging",
                                    "Polling, Comet, and XMPP protocols",
                                    "CoAP protocol for constrained devices",
                                    "API mashing and web scraping",
                                    "NodeMCU ESP8266 hardware and specifications",
                                    "ESP8266 communication and firmware",
                                    "Real-world applications of ESP8266"
                                ],
                                ordered: true,
                                listType: "1"
                            }
                        ]
                    },
                    {
                        key: "syllabus-unit-4",
                        title: "Unit 4: IoT System Design and Business",
                        description: "System design considerations and business models for IoT",
                        contentBlocks: [
                            {
                                type: "text",
                                content: "This unit covers advanced topics in IoT system design, memory management, debugging, and business model development."
                            },
                            {
                                type: "list",
                                items: [
                                    "Memory management in embedded IoT devices",
                                    "RAM, ROM, and Flash memory optimization",
                                    "Performance optimization and battery life",
                                    "Libraries in embedded programming",
                                    "Debugging techniques for IoT systems",
                                    "Business Model Canvas for IoT startups",
                                    "IoT business models (subscriptions, customization, sensor networks)"
                                ],
                                ordered: true,
                                listType: "1"
                            }
                        ]
                    },
                    {
                        key: "syllabus-unit-5",
                        title: "Unit 5: IoT Product Development and Ethics",
                        description: "Product development, manufacturing, and ethical considerations",
                        contentBlocks: [
                            {
                                type: "text",
                                content: "This unit addresses the complete product development lifecycle for IoT devices, from design to market, including ethical considerations."
                            },
                            {
                                type: "list",
                                items: [
                                    "PCB design process and software tools",
                                    "PCB manufacturing techniques",
                                    "Cost factors in PCB production",
                                    "Designing kits and product considerations",
                                    "Software scaling and deployment",
                                    "IoT product certification requirements",
                                    "Ethical issues in IoT: Privacy, Control, Environment, Crowdsourcing"
                                ],
                                ordered: true,
                                listType: "1"
                            }
                        ]
                    }
                ]
            },

            // ppts: {
            //     title: "PPTs",
            //     subtopics: []
            // },

            // previousYear: {
            //     title: "Previous Year Question Papers",
            //     subtopics: []
            // }
        }
    },
    "linear-equations": {
        title: "Linear Equations",
        category: "Algebra",
        description: "Learn how to solve linear equations and apply them to real-world problems.",
        icon: Functions,
        content: "Linear equations are equations of the form Ax + B = 0...",
        sections: {
            practicals: {
                title: "Practicals",
                subtopics: [


                ]
            },
            // notes: {
            //     title: "Notes",
            //     subtopics: []
            // },
            // importantQuestions: {
            //     title: "Practice Questions",
            //     subtopics: []
            // },

            // ppts: {
            //     title: "PPTs",
            //     subtopics: []
            // },

            // previousYear: {
            //     title: "Previous Year Question Papers",
            //     subtopics: []
            // }
        }
    },
    "quadratic-functions": {
        title: "Quadratic Functions",
        category: "Algebra",
        description: "Understand quadratic equations, their graphs, and solutions.",
        icon: Functions,
        content: "A quadratic function is a function that can be described by an equation of the form ax^2 + bx + c = 0...",
        sections: {
            practicals: {
                title: "Practicals",
                subtopics: [


                ]
            },
            notes: {
                title: "Notes",
                subtopics: [


                ]
            },
            importantQuestions: {
                title: "Practice Questions",
                subtopics: []
            },

            ppts: {
                title: "PPTs",
                subtopics: [

                ]
            },

            previousYear: {
                title: "Previous Year Question Papers",
                subtopics: []
            }
        }
    },
    "polynomials": {
        title: "Polynomials",
        category: "Algebra",
        description: "Explore polynomial functions, their properties, and factorization techniques.",
        icon: Calculator,
        content: "A polynomial is a mathematical expression consisting of variables and coefficients...",
        sections: {
            practicals: {
                title: "Practicals",
                subtopics: [


                ]
            },
            notes: {
                title: "Notes",
                subtopics: []
            },
            importantQuestions: {
                title: "Practice Questions",
                subtopics: []
            },

            ppts: {
                title: "PPTs",
                subtopics: []
            },

            previousYear: {
                title: "Previous Year Question Papers",
                subtopics: []
            }
        }
    },
    "limits": {
        title: "Limits",
        category: "Calculus",
        description: "Grasp the concept of limits in calculus and their applications.",
        icon: Functions,
        content: "Limits describe the behavior of a function as it approaches a certain value...",
        sections: {
            practicals: {
                title: "Practicals",
                subtopics: [


                ]
            },
            notes: {
                title: "Notes",
                subtopics: []
            },
            importantQuestions: {
                title: "Practice Questions",
                subtopics: []
            },

            ppts: {
                title: "PPTs",
                subtopics: []
            },

            previousYear: {
                title: "Previous Year Question Papers",
                subtopics: []
            }
        }
    },
    "derivatives": {
        title: "Derivatives",
        category: "Calculus",
        description: "Master differentiation and its applications in calculus.",
        icon: Calculator,
        content: "The derivative measures how a function changes as its input changes...",
        sections: {
            practicals: {
                title: "Practicals",
                subtopics: [


                ]
            },
            notes: {
                title: "Notes",
                subtopics: []
            },
            importantQuestions: {
                title: "Practice Questions",
                subtopics: []
            },

            ppts: {
                title: "PPTs",
                subtopics: []
            },

            previousYear: {
                title: "Previous Year Question Papers",
                subtopics: []
            }
        }
    },
    "integrals": {
        title: "Integrals",
        category: "Calculus",
        description: "Learn about integrals and their significance in calculus.",
        icon: Functions,
        content: "An integral represents the area under a curve and is a key concept in calculus...",
        sections: {
            practicals: {
                title: "Practicals",
                subtopics: [


                ]
            },
            notes: {
                title: "Notes",
                subtopics: []
            },
            importantQuestions: {
                title: "Practice Questions",
                subtopics: []
            },

            ppts: {
                title: "PPTs",
                subtopics: []
            },

            previousYear: {
                title: "Previous Year Question Papers",
                subtopics: []
            }
        }
    },
    "probability": {
        title: "Probability",
        category: "Statistics",
        description: "Study probability theories and their real-world applications.",
        icon: PieChart,
        content: "Probability is the measure of the likelihood of an event occurring...",
        sections: {
            practicals: {
                title: "Practicals",
                subtopics: [


                ]
            },
            notes: {
                title: "Notes",
                subtopics: []
            },
            importantQuestions: {
                title: "Practice Questions",
                subtopics: []
            },

            ppts: {
                title: "PPTs",
                subtopics: []
            },

            previousYear: {
                title: "Previous Year Question Papers",
                subtopics: []
            }
        }
    },
    "data-analysis": {
        title: "Data Analysis",
        category: "Statistics",
        description: "Understand data analysis techniques and statistical methods.",
        icon: PieChart,
        content: "Data analysis involves inspecting, cleaning, transforming, and modeling data...",
        sections: {
            practicals: {
                title: "Practicals",
                subtopics: [


                ]
            },
            notes: {
                title: "Notes",
                subtopics: []
            },
            importantQuestions: {
                title: "Practice Questions",
                subtopics: []
            },

            ppts: {
                title: "PPTs",
                subtopics: []
            },

            previousYear: {
                title: "Previous Year Question Papers",
                subtopics: []
            }
        }
    },
    "regression": {
        title: "Regression",
        category: "Statistics",
        description: "Learn about regression models and their role in statistics.",
        icon: Calculator,
        content: "Regression analysis helps predict the relationship between variables...",
        sections: {
            practicals: {
                title: "Practicals",
                subtopics: [


                ]
            },
            notes: {
                title: "Notes",
                subtopics: []
            },
            importantQuestions: {
                title: "Practice Questions",
                subtopics: []
            },

            ppts: {
                title: "PPTs",
                subtopics: []
            },

            previousYear: {
                title: "Previous Year Question Papers",
                subtopics: []
            }
        }
    },

    "Artificial-Intelligence": {
        title: "Artificial Intelligence",
        category: "Technology",
        description: "Learn about AI, machine learning, and deep learning, and their applications.",
        icon: Functions,
        content: "Artificial Intelligence (AI) refers to the ability of machines to perform tasks that typically require human intelligence, such as visual perception, speech recognition, decision-making, and language understanding. Machine learning and deep learning are subfields of AI that focus on building models that can learn from data and make predictions or decisions.",
        sections: {
            practicals: {
                title: "Practicals",
                subtopics: [


                ]
            },
            notes: {
                title: "Notes",
                subtopics: []
            },
            importantQuestions: {
                title: "Practice Questions",
                subtopics: []
            },

            ppts: {
                title: "PPTs",
                subtopics: []
            },

            previousYear: {
                title: "Previous Year Question Papers",
                subtopics: []
            }
        }
    },


};

export default topicDetails;