import type { ImageMetadata } from 'astro'
import { getImage } from 'astro:assets'
import type { BookEntry, BookCover, CoverVariant, ResolvedBookCover } from '~/types'

const coverModules = import.meta.glob<{ default: ImageMetadata }>('../assets/books/**/*.{webp,jpg,jpeg,png}', { eager: true })

function getCovers(dir: string, alt: string | string[], variants: CoverVariant[] = []): BookCover[] {
  return Object.entries(coverModules)
    .filter(([path]) => path.includes(`/${dir}/`))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, mod], index) => {
      const img = mod.default

      const altText = Array.isArray(alt) ? (alt[index] ?? alt[alt.length - 1]) : alt
      return {
        src: img,
        alt: altText,
        width: img.width,
        height: img.height,
        variant: variants[index] || '2x3',
      }
    })
}

const THUMB_WIDTH = 300
const FULL_WIDTH = 1600

export async function resolveCovers(covers: BookCover[]): Promise<ResolvedBookCover[]> {
  return Promise.all(
    covers.map(async (cover) => {
      const { alt, variant, caption } = cover

      if (typeof cover.src === 'string' || cover.src.format === 'gif') {
        const raw = typeof cover.src === 'string' ? cover.src : cover.src.src
        return { thumb: raw, full: raw, thumbWidth: cover.width, thumbHeight: cover.height, alt, variant, caption }
      }

      const source = cover.src
      const [thumb, full] = await Promise.all([
        getImage({ src: source, width: THUMB_WIDTH, format: 'webp' }),
        getImage({ src: source, width: Math.min(FULL_WIDTH, source.width), format: 'webp' }),
      ])

      return {
        thumb: thumb.src,
        thumbWidth: THUMB_WIDTH,
        thumbHeight: Math.round((THUMB_WIDTH * source.height) / source.width),
        full: full.src,
        alt,
        variant,
        caption,
      }
    })
  )
}

export const BooksList: BookEntry[] = [
  {
    title: 'Black Hat GraphQL: Attacking Next Generation APIs',
    author: 'Nick Aleks and Dolev Farhi',
    icon: { type: 'icon', value: 'icon-[ph--book-open]' },
    description:
      'Written by the developers of widely used GraphQL security-testing tools, this teaches penetration testers how to find flaws in apps built on the query language behind Facebook and GitHub. Inside: a primer on GraphQL, standing up a security lab, the GraphQL attack surface, reconnaissance, denial of service, information disclosure, authentication and authorization bypasses, and injection.',
    date: '2026-08-08',
    covers: getCovers(
      'black-hat-graphql',
      [
        'Cover of Black Hat GraphQL: Attacking Next Generation APIs by Nick Aleks and Dolev Farhi',
        'Table of contents from Black Hat GraphQL, listing chapters from a primer on GraphQL through reconnaissance and denial of service',
        'Opening page of Black Hat GraphQL chapter 4, Reconnaissance',
        'Page from Black Hat GraphQL chapter 4 showing GraphQL query examples and endpoint detection notes',
        'Page from Black Hat GraphQL chapter 4 showing curl and nmap commands for fingerprinting a GraphQL endpoint',
        'Second page of the Black Hat GraphQL table of contents, listing the attack surface and reconnaissance chapters',
        'Page from Black Hat GraphQL chapter 4 showing GraphQL endpoint detection with EyeWitness and curl',
        'Page from Black Hat GraphQL chapter 4 showing a screenshot of GraphQL Explorer rejecting client access',
      ],
      ['2x3', '3x4', '3x4', '3x4', '3x4', '3x4', '3x4', '3x4']
    ),
  },
  {
    title: 'Web Security for Developers: Real Threats, Practical Defense',
    author: 'Malcolm McDonald',
    icon: { type: 'icon', value: 'icon-[ph--book-open]' },
    description:
      'The defensive counterpart to the offensive titles here: how the web actually works, and how each class of attack exploits it. Inside: how the internet, browsers, web servers and programmers work, then injection attacks, cross-site scripting, cross-site request forgery, compromising authentication and session hijacking, permissions, information leaks, encryption, third-party code, and denial of service.',
    date: '2026-08-08',
    covers: getCovers(
      'web-security-for-developers',
      [
        'Cover of Web Security for Developers: Real Threats, Practical Defense by Malcolm McDonald',
        'Table of contents from Web Security for Developers, listing the basics and threats sections',
        'Second page of the Web Security for Developers table of contents, listing the injection and cross-site scripting chapters',
        'Opening page of Web Security for Developers chapter 2, How the Internet Works',
        'Page from Web Security for Developers chapter 2 showing the internet protocol suite and packet structure',
        'Page from Web Security for Developers chapter 2 showing an HTTP request and response with headers',
      ],
      ['2x3', '3x4', '3x4', '3x4', '3x4', '3x4']
    ),
  },
  {
    title: 'Hacking APIs: Breaking Web Application Programming Interfaces',
    author: 'Corey J. Ball',
    icon: { type: 'icon', value: 'icon-[ph--book-open]' },
    description:
      'A crash course on web API security testing, covering how REST and GraphQL APIs work in the wild and how to break them. Inside: building an API testing lab with Burp Suite and Postman, API reconnaissance, endpoint analysis, broken object level authorization, broken authentication, mass assignment, injection, and evasion.',
    date: '2026-07-30',
    covers: getCovers(
      'hacking-apis',
      [
        'Cover of Hacking APIs: Breaking Web Application Programming Interfaces by Corey J. Ball',
        'Table of contents from Hacking APIs, listing the web API security testing and vulnerabilities sections',
        'Second page of the Hacking APIs table of contents, listing the anatomy of web APIs and API testing lab chapters',
        'Opening page of Hacking APIs chapter 7, Endpoint Analysis',
        'Page from Hacking APIs chapter 7 showing a table of API documentation conventions',
        'Page from Hacking APIs chapter 7 showing a Postman collection imported from an API specification',
        'Page from Hacking APIs chapter 7 showing the Postman collection variables editor',
      ],
      ['2x3', '3x4', '3x4', '3x4', '3x4', '3x4', '3x4']
    ),
  },
  {
    title: 'JavaScript for Hackers: Learn to Think Like a Hacker',
    author: 'Gareth Heyes',
    icon: { type: 'icon', value: 'icon-[ph--book-open]' },
    description:
      "From PortSwigger's head of research, a tour of the thought processes and techniques used to break JavaScript. Inside: JavaScript hacking basics, constructing payloads without parentheses, abusing parser and encoding quirks, escaping and breaking out of contexts, and turning seemingly harmless syntax into working XSS exploits.",
    date: '2026-08-08',
    covers: getCovers(
      'javascript-for-hackers',
      [
        'Cover of JavaScript for Hackers: Learn to Think Like a Hacker by Gareth Heyes',
        'Table of contents from JavaScript for Hackers, listing chapters on JavaScript without parentheses, fuzzing, DOM, browser exploits, prototype pollution, non-alphanumeric JavaScript and XSS',
        'Page from JavaScript for Hackers on string escapes and template literals',
        'Page from JavaScript for Hackers on the call and apply functions',
      ],

      ['2x3', '1x1', '1x1', '1x1']
    ),
  },
  {
    title: 'Black Hat Bash: Creative Scripting for Hackers and Pentesters',
    author: 'Dolev Farhi and Nick Aleks',
    icon: { type: 'icon', value: 'icon-[ph--book-open]' },
    description:
      'Using bash to automate tasks, build custom tooling, and run living-off-the-land attacks against Linux servers. Inside: bash basics, flow control and text processing, setting up a hacking lab, reconnaissance, vulnerability scanning and fuzzing, web shells, reverse shells, local information gathering, privilege escalation, persistence, lateral movement, and defense evasion.',
    date: '2026-08-08',
    covers: getCovers(
      'black-hat-bash',
      [
        'Cover of Black Hat Bash: Creative Scripting for Hackers and Pentesters by Dolev Farhi and Nick Aleks',
        'Table of contents from Black Hat Bash, listing chapters from bash basics through vulnerability scanning and fuzzing',
        'Opening page of Black Hat Bash chapter 5, Vulnerability Scanning and Fuzzing',
        'Page from Black Hat Bash chapter 5 showing Nikto scan output against a web server',
        'Page from Black Hat Bash chapter 5 showing dirsearch and curl commands enumerating web paths',
        'Second page of the Black Hat Bash table of contents, listing the reconnaissance and fuzzing chapters',
        'Page from Black Hat Bash chapter 5 showing a bash loop scanning web paths',
        'Page from Black Hat Bash chapter 5 showing SSH and service enumeration output',
      ],
      ['2x3', '3x4', '3x4', '3x4', '3x4', '3x4', '3x4', '3x4']
    ),
  },
  {
    title: 'Evading EDR: The Definitive Guide to Defeating Endpoint Detection Systems',
    author: 'Matt Hand',
    icon: { type: 'icon', value: 'icon-[ph--book-open]' },
    description:
      'A red team operator dissects each common EDR sensor component — what it is for, how it is implemented, what it collects from Windows — then documents the evasion strategies that work against it. Inside: EDR-chitecture, function-hooking DLLs, process- and thread-creation notifications, object notifications, image-load and registry notifications, filesystem minifilter drivers, network filter drivers, ETW, and antimalware scan interface.',
    date: '2026-08-08',
    covers: getCovers(
      'evading-edr',
      [
        'Cover of Evading EDR: The Definitive Guide to Defeating Endpoint Detection Systems by Matt Hand',
        'Table of contents from Evading EDR, listing chapters from EDR-chitecture through filesystem minifilter drivers',
        'Opening page of Evading EDR chapter 6, Filesystem Minifilter Drivers',
        'Page from Evading EDR chapter 6 showing a table of Microsoft minifilter load-order groups and altitude ranges',
        'Page from Evading EDR chapter 6 showing FLT_REGISTRATION structure definitions in C',
        'Second page of the Evading EDR table of contents, listing the notification and driver chapters',
        'Page from Evading EDR chapter 6 showing minifilter callback registration code',
        'Page from Evading EDR chapter 6 showing a diagram of the filesystem filter stack',
      ],
      ['2x3', '3x4', '3x4', '3x4', '3x4', '3x4', '3x4', '3x4']
    ),
  },
  {
    title: 'The Hacker Playbook 3: Practical Guide To Penetration Testing',
    author: 'Peter Kim',
    icon: { type: 'icon', value: 'icon-[ph--book-open]' },
    description:
      'Back for the third season, The Hacker Playbook 3 (THP3) takes your offensive game to the pro tier. With a combination of new strategies, attacks, exploits, tips and tricks, you will be able to put yourself in the center of the action toward victory.',
    date: '2026-07-30',
    covers: getCovers(
      'hacker-playbook-3',
      [
        'Cover of The Hacker Playbook 3: Practical Guide To Penetration Testing by Peter Kim',
        'Table of contents from The Hacker Playbook 3, listing the cross-site scripting, network compromise and privilege escalation sections',
        'Preface of The Hacker Playbook 3, summarising the new topics added in the third edition',
        'Opening page of the Introduction to The Hacker Playbook 3',
        'Page from The Hacker Playbook 3 introduction covering assumed breach exercises and setting up a red team campaign',
      ],
      ['2x3', '3x4', '3x4', '3x4', '3x4']
    ),
  },
  {
    title: 'Hacks, Leaks, and Revelations: The Art of Analyzing Hacked and Leaked Data',
    author: 'Micah Lee',
    icon: { type: 'icon', value: 'icon-[ph--book-open]' },
    description:
      'The other side of the breach: what to do with a hacked or leaked dataset once it exists. Inside: protecting sources and yourself, acquiring datasets, the command line interface, exploring datasets in the terminal, Docker and making datasets searchable, reading other people’s email, tools of the trade, Python for data analysis, and case studies on BlueLeaks, the Oath Keepers, and Parler.',
    date: '2026-08-08',
    covers: getCovers(
      'hacks-leaks-and-revelations',
      [
        'Cover of Hacks, Leaks, and Revelations: The Art of Analyzing Hacked and Leaked Data by Micah Lee',
        'Table of contents from Hacks, Leaks, and Revelations, listing the sources and datasets section',
        'Second page of the Hacks, Leaks, and Revelations table of contents, listing the acquiring datasets and command line chapters',
        'Third page of the Hacks, Leaks, and Revelations table of contents, listing the terminal and Docker chapters',
        "Opening page of Hacks, Leaks, and Revelations chapter 6, Reading Other People's Email",
        'Page from Hacks, Leaks, and Revelations chapter 6 on searching email in Thunderbird',
        'Page from Hacks, Leaks, and Revelations chapter 6 showing raw EML message structure',
        'Page from Hacks, Leaks, and Revelations chapter 6 on file formats for email dumps',
        'Page from Hacks, Leaks, and Revelations chapter 6 showing exercises for the Nauru Police Force dataset',
        'Page from Hacks, Leaks, and Revelations chapter 6 on extracting attachments from EML files',
      ],
      ['2x3', '3x4', '3x4', '3x4', '3x4', '3x4', '3x4', '3x4', '3x4', '3x4']
    ),
  },
]
