---
title: "Identify Antivirus & Firewall Software Installed on Someone's MacBook"
description: "Identifying security software installed on a MacBook or other Apple computer is important to hackers and penetration testers needing to compromise a device..."
pubDate: 2020-08-19
cover: ./cover.webp
tags: ["Archive", "Null Byte", "Reconnaissance", "Discovery", "Antivirus", "Firewall", "macOS"]
---

> [!note]
> Authored by [tokyoneon](/about), this post was originally published on [WonderHowTo](https://null-byte.wonderhowto.com/how-to/hacking-macos-identify-antivirus-firewall-software-installed-someones-macbook-0198862/) before 2022 and is reproduced here for archival purposes.

Identifying security software installed on a MacBook or other Apple computer is important to hackers and penetration testers needing to compromise a device on the network. With man-in-the-middle attacks, packets leaving the Mac will tell us a lot about what kind of antivirus and firewall software is installed.

After gaining [access to a Wi-Fi router](https://null-byte.wonderhowto.com/how-to/hack-wi-fi-get-anyones-wi-fi-password-without-cracking-using-wifiphisher-0165154/), a hacker will perform a variety of [network-based](https://null-byte.wonderhowto.com/how-to/easily-detect-cves-with-nmap-scripts-0181925/) and [reconnaissance](https://null-byte.wonderhowto.com/collection/recon/) attacks. Data traversing the network is viewable to anyone with the password [without ever authenticating to the router](https://null-byte.wonderhowto.com/how-to/stealthfully-sniff-wi-fi-activity-without-connecting-target-router-0183444/). While that method is excellent for passive observations, we'll instead perform a man-in-the-middle attack to learn what's happening on the network.

We'll start by installing a man-in-the-middle tool in [Kali Linux](https://null-byte.wonderhowto.com/how-to/top-10-things-do-after-installing-kali-linux-0186450/). Packets moving through the network are redirected to the attacker's system and collected with [Wireshark](https://null-byte.wonderhowto.com/collection/wireshark/). The traffic is then vulnerable to packet inspection, allowing an attacker to identify installed security software on the [macOS computer](https://null-byte.wonderhowto.com/collection/hacking-mac-osx-macos/).

## Install Bettercap in Kali Linux

[Bettercap](https://www.bettercap.org/), developed by [evilsocket](https://github.com/evilsocket) and [some cool people](https://github.com/orgs/bettercap/people), is an extensible and portable offensive security framework. While it features [several useful tools](https://null-byte.wonderhowto.com/how-to/target-bluetooth-devices-with-bettercap-0194421/), let's focus on the [man-in-the-middle functionalities](https://www.bettercap.org/modules/ethernet/).

Install **bettercap** in Kali with the following command.

```bash
~$ sudo apt update && sudo apt upgrade && sudo apt install bettercap

Hit:1 http://kali.download/kali kali-rolling InRelease
Reading package lists... Done
Building dependency tree
Reading state information... Done
17 packages can be upgraded. Run 'apt list --upgradable' to see them.
Reading package lists... Done
Building dependency tree
Reading state information... Done
Calculating upgrade... Done
The following packages have been kept back:
  crackmapexec gcc-10-base lib32gcc-s1 lib32stdc++6 libatomic1 libcc1-0
  libgcc-s1 libgfortran5 libgomp1 libitm1 liblsan0 libobjc4 libquadmath0
  libstdc++6 libtsan0 libubsan1 php-common
0 upgraded, 0 newly installed, 0 to remove and 17 not upgraded.
Reading package lists... Done
Building dependency tree
Reading state information... Done
bettercap is already the newest version (2.28-0kali2).
0 upgraded, 0 newly installed, 0 to remove and 17 not upgraded.
```

## Create a Pipe to Write Captured Packets To

Before starting the man-in-the-middle attack, create a [named pipe](https://en.wikipedia.org/wiki/Named_pipe) with the **mkfifo** command. Bettercap will write captured packets to the pipe, allowing Wireshark to analyze the traffic in real-time. The "[wiretap](https://en.wikipedia.org/wiki/Wiretap)" file name that I used is arbitrary and can be changed.

```bash
~$ mkfifo /tmp/wiretap
```

## Start Bettercap & Wireshark

Start **bettercap** with the following options to automatically begin [ARP spoofing](https://www.bettercap.org/modules/ethernet/spoofers/arp.spoof/) and saving data to the wiretap file.

```
~% sudo bettercap -eval "set net.sniff.output /tmp/wiretap; net.sniff on; arp.spoof on"

bettercap v2.28 (built for linux amd64 with go1.14.4) [type 'help' for a list of commands]
[05:44:08] [sys.log] [inf] net.sniff starting net.recon as a requirement for net.sniff
[05:44:08] [endpoint.new] endpoint 192.168.1.47 detected as 7e:13:a9:b6:07:77.
[05:44:08] [sys.log] [inf] arp.spoof enabling forwarding
 Â» [05:44:08] [sys.log] [inf] arp.spoof arp spoofer started, probing 16384 targets.
```

Wait a few seconds for traffic to generate in the Bettercap terminal, as opening Wireshark too quickly sometimes caused the man-in-the-middle attack to fail. Then, in a new terminal, open Wireshark with the following command to immediately (**-k**) begin capturing traffic on the input interface (**-i**) or file (i.e., /tmp/wiretap).

```bash
~$ wireshark -k -i /tmp/wiretap
```

Wireshark will capture and display packets originating from other devices on the network in real-time.

## Detect Antivirus Software (AVG, Avast, Avira)

AVG Antivirus, like Avast, is a very well-known antivirus software solution for Windows 10, macOS, and Android phones. As AVG was acquired by Avast several years ago, traffic originating from a MacBook would be seen connecting to Avast servers.

![Antivirus software dashboard showing basic protection status with scanning options.](./01.webp)

[Avira](https://apps.apple.com/us/app/avira-security/id1376508752?mt=12), while not as popular, is another free macOS antivirus solution. And another well-known paid one to be on the lookout for is [ClamXAV](https://www.clamxav.com/sectors/home-use/).

![Protected interface for an antivirus software with options for scanning and file management.](./02.webp)

Antivirus tools [periodically fetch](https://img.wonderhowto.com/img/71/71/63696335474482/0/hacking-macos-remotely-identify-security-software-installed-macbook.w1456.jpg) software and virus definition updates, and an attacker can observe those on the network. With Avira, some updates happen over plain HTTP.

![Code snippet displaying network activity and connection details.](./03.webp)

This traffic is also viewable in Wireshark with the following display filter.

```
http.host ~ "(?i)(avira|avast|avcdn|avg)"
```

![Network traffic log showcasing HTTP GET requests with highlighted entries.](./04.webp)

Expand any of the HTTP streams in Wireshark to find more information about traffic originating from the Mac. In my example, the unique user-agent string strongly suggests an installed application querying Avira servers (i.e., virus definition updates).

![Hacking macOS: How to Identify Antivirus & Firewall Software Installed on Someone's MacBook](./05.webp)

At any point, the packet capture can be stopped in Wireshark and exported for further analysis with tools like **[tshark](https://null-byte.wonderhowto.com/how-to/hacking-macos-sniff-passwords-mac-real-time-part-2-packet-analysis-0186089/#jump-option2tshark)** and [NetworkMiner](https://www.netresec.com/?page=Networkminer). The below command will filter out user-agent strings and count how many times they appear in the PCAP file. In my case, notice the unique Avira user-agent that appears almost one hundred times.

```bash
~$ tshark -r avira.pcap -n -T fields -e http.user_agent | sort | uniq -c

  22337
     98 @AUVI@1.1; AntiVir-uxupdate-3.10.1.1 (PERS; WKS; EN; AVE 8.3.52.180; VDF 8.15.21.164; Darwin x86_64 18.0.0; ; US; ; 2219669652-SAVXS-0000001; EN-US; 3.10.12.10; 0; 0; 0)
      2 curl/7.54.0
      2 Google Chrome/75.0.3770.80 Mac OS X
```

All of the above information gathered during a five-minute MitM attack would strongly suggest Avira as well as Avast (AVG) software is installed on the target Mac. This data would enable an attacker to emulate the environment before engaging the target with a payload designed explicitly to [actively evade detection](https://null-byte.wonderhowto.com/how-to/hacking-macos-create-undetectable-payload-0189715/).

## Detect Firewall Software (LuLu)

[LuLu](https://null-byte.wonderhowto.com/how-to/paranoid-mac-owners-guide-defeating-remote-snooping-evil-maid-attacks-0196783/), created by [Objective-See](https://objective-see.com/products/lulu.html), is an open-source firewall solution and alternative to LittleSnitch for macOS. For a tutorial on how to evade LuLu's detection system, check out "[How to Bypass the LuLu Firewall in macOS](https://null-byte.wonderhowto.com/how-to/hacking-macos-bypass-lulu-firewall-with-google-chrome-dependencies-0198675/)."

Like most modern software, LuLu has built-in functionality to fetch software updates automatically.

![LuLu application settings interface with options to disable update checks.](./06.webp)

LuLu updates are more difficult to detect as it utilizes [Server Name Indication](https://en.wikipedia.org/wiki/Server_Name_Indication) (SNI), an extension to the [TLS protocol](https://en.wikipedia.org/wiki/Transport_Layer_Security). In the **bettercap** terminal, the "objective-see.com" hostname will appear when queried by LuLu but is easily missed in a stream of traffic.

![Screenshot of a code editor displaying website URLs and code snippets.](./07.webp)

In Wireshark, press _Control-F_ to open the "Find Packet" search tool. Change the first category to "Packet details," the third category to "String," and search for "objective-see." Wireshark will snap to the nearest packet containing that string. Notice the domain in the packet details.

![Network traffic analysis showing Server Name Indication extension details.](./08.webp)

Similarly, the following **grep** command will filter the PCAP for any search term.

```bash
~$ grep -ia 'objective-see' /path/to/capture.pcap

3pdy/3.1spdy/http/1.1objective-see.com
3pdy/3.1spdy/http/1.1objective-see.com
3pdy/3.1spdy/http/1.1objective-see.com
3pdy/3.1spdy/http/1.1objective-see.com
```

While it's not definitive evidence of a LuLu update, to attackers on the network, it would only suggest one or more [Objective-See security solutions](https://objective-see.com/products.html) installed on the operating system. From a quick look at the packets generated during a version check, there wasn't anything that strongly implicated LuLu specifically. This data would suggest the target is security conscious.

## Conclusion

This article covered only a few [Wireshark display filters](https://null-byte.wonderhowto.com/news/8-wireshark-filters-every-wiretapper-uses-spy-web-conversations-and-surfing-habits-0134508/). There are many [HTTP](https://www.wireshark.org/docs/dfref/h/http.html), [IP](https://www.wireshark.org/docs/dfref/i/ip.html), and [DNS](https://www.wireshark.org/docs/dfref/d/dns.html) filters that would aid a hacker while gathering information about targets on the network.

With a comprehensive [list of popular antivirus software](https://listoffreeware.com/list-best-free-antivirus-software/), attackers will usually be able to say with certainty if a target macOS device has security software installed. What's worse is software enumeration can be accomplished [without connecting to the Wi-Fi network](https://null-byte.wonderhowto.com/how-to/stealthfully-sniff-wi-fi-activity-without-connecting-target-router-0183444/).

Follow me on Twitter [@tokyoneon_](https://x.com/tokyoneon_) to keep up with my current projects. For questions and concerns, leave a comment or message me on Twitter.


> [!note]
> Authored by [tokyoneon](/about), this post was originally published on [WonderHowTo](https://null-byte.wonderhowto.com/how-to/hacking-macos-identify-antivirus-firewall-software-installed-someones-macbook-0198862/) before 2022 and is reproduced here for archival purposes.