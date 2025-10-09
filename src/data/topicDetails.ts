import { FunctionSquare as Functions, Calculator, PieChart, BellElectric } from "lucide-react";

export interface ContentBlock {
    type: "header" | "subheader" | "text" | "code" | "image" | "table" | "pdf" | "list";
    content?: string; // for text, header, subheader
    title?: string;
    language?: string; // for code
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
            //     title: "Important Questions",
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
                title: "Important Questions",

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
led_pins =[2, 3, 4, 17, 27, 22, 10, 9]

GPIO.setmode(GPIO.BCM)

# Setup all pins as output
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

def blink_all(times = 3, delay = 0.5):
                                                for _ in range(times):
                                                all_on()
        time.sleep(delay)
        all_off()
        time.sleep(delay)

def chasing(delay = 0.1):
    for pin in led_pins:
                                    GPIO.output(pin, GPIO.HIGH)
        time.sleep(delay)
        GPIO.output(pin, GPIO.LOW)

def ping_pong(delay = 0.1):
                                        for pin in led_pins + led_pins[:: -1]:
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

                            ["S.No", "Rsp Pi GPIO number", "Rsp Pi PIN number", "7-Segment name"],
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
import time, datetime
now = datetime.datetime.now()
GPIO.setmode(GPIO.BCM)
GPIO.setwarnings(False)
 #GPIO ports for the 7seg pins
segment8 =  (26, 19, 13, 6, 5, 11, 9, 10)
for segment in segment8:
                            GPIO.setup(segment, GPIO.OUT)
    GPIO.output(segment, 0)
    #Digit 1(Leftmost)
    GPIO.setup(7, GPIO.OUT)
    GPIO.output(7, 0) #Off initially
    #Digit 2 
    GPIO.setup(8, GPIO.OUT)
    GPIO.output(8, 0) #Off initially
    #Digit 3 
    GPIO.setup(25, GPIO.OUT)
    GPIO.output(25, 0) #Off initially
    #Digit 4(Rightmost)
    GPIO.setup(24, GPIO.OUT)
    GPIO.output(24, 0) #Off initially

null  = [1, 1, 1, 1, 1, 1, 1]
zero  =[0, 0, 0, 0, 0, 0, 1]
one   =[1, 0, 0, 1, 1, 1, 1]
two   =[0, 0, 1, 0, 0, 1, 0]
three =[0, 0, 0, 0, 1, 1, 0]
four  =[1, 0, 0, 1, 1, 0, 0]
five  =[0, 1, 0, 0, 1, 0, 0]
six   =[0, 1, 0, 0, 0, 0, 0]
seven =[0, 0, 0, 1, 1, 1, 1]
eight =[0, 0, 0, 0, 0, 0, 0]
nine  =[0, 0, 0, 0, 1, 0, 0]

def print_segment(charector):
                                if charector == 1:
        for i in range(7):
                GPIO.output(segment8[i], one[i])
    if charector == 2:
                for i in range(7):
                GPIO.output(segment8[i], two[i])
    if charector == 3:
                for i in range(7):
                GPIO.output(segment8[i], three[i])
    if charector == 4:
                for i in range(7):
                GPIO.output(segment8[i], four[i])
    if charector == 5:
                for i in range(7):
                GPIO.output(segment8[i], five[i])
    if charector == 6:
                for i in range(7):
                GPIO.output(segment8[i], six[i])
    if charector == 7:
                for i in range(7):
                GPIO.output(segment8[i], seven[i])
    if charector == 8:
                for i in range(7):
                GPIO.output(segment8[i], eight[i])
    if charector == 9:
                for i in range(7):
                GPIO.output(segment8[i], nine[i])
    if charector == 0:
                for i in range(7):
                GPIO.output(segment8[i], zero[i])        
    return;
                while 1:
                now = datetime.datetime.now()
    hour = now.hour
    minute = now.minute
    h1 = hour//10
    h2 = hour % 10
    m1 = minute //10
    m2 = minute % 10
    print(h1, h2, m1, m2)
    delay_time = 0.001 #delay to create virtual effect
    GPIO.output(7, 1) #Turn on Digit One
    print_segment(h1) #Print h1 on segment
    time.sleep(delay_time)
    GPIO.output(7, 0) #Turn off Digit One
    GPIO.output(8, 1) #Turn on Digit One
    print_segment(h2) #Print h1 on segment
    GPIO.output(10, 1) #Display point On
    time.sleep(delay_time)
    GPIO.output(10, 0) #Display point Off
    GPIO.output(8, 0) #Turn off Digit One
    GPIO.output(25, 1) #Turn on Digit One
    print_segment(m1) #Print h1 on segment
    time.sleep(delay_time)
    GPIO.output(25, 0) #Turn off Digit One
    GPIO.output(24, 1) #Turn on Digit One
    print_segment(m2) #Print h1 on segment
    time.sleep(delay_time)
    GPIO.output(24, 0) #Turn off Digit One
    #time.sleep(1)`,
                        extra: "Author: Pritee"
                    },
                    {
                        key: "practical-4",
                        title: "P4: Controll LEDs with WA",
                        description: "Control multiple LEDs using WhatsApp.",
                        table: [


                            ["S.No", "Rsp Pi GPIO number", "Rsp Pi PIN number", "board name"],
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
for pin in LED_PINS.values():
                GPIO.setup(pin, GPIO.OUT)
    GPIO.output(pin, GPIO.LOW)

app = Flask(__name__)

@app.route("/whatsapp", methods = ["POST"])
def whatsapp():
msg = request.form.get('Body').lower().strip()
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
    app.run(host = "0.0.0.0", port = 5000)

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


                            ["S.No", "Rsp Pi GPIO number", "Rsp Pi PIN number", "board name"],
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
return render_template("index.html", devices = LED_PINS)

@app.route("/<device>/<action>")
def control(device, action):
pin = LED_PINS.get(device)
if pin:
    GPIO.output(pin, GPIO.HIGH if action == "on" else GPIO.LOW)
return f"{device} turned {action}!"
return "Invalid device!"

if __name__ == "__main__":
    app.run(host = "0.0.0.0", port = 5000)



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
                title: "Important Questions",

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
            //     title: "Important Questions",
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
                subtopics: []
            },
            importantQuestions: {
                title: "Important Questions",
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
                title: "Important Questions",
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
                title: "Important Questions",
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
                title: "Important Questions",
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
                title: "Important Questions",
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
                title: "Important Questions",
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
                title: "Important Questions",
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
                title: "Important Questions",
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
                title: "Important Questions",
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
    }
};

export default topicDetails;