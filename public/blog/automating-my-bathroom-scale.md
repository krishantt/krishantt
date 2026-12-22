---
title: "I’m Trying to Automate My Life. So Far I’ve Automated My Bathroom Scale."
date: "2026-12-23"
summary: "I wanted to get one number from my bathroom scale into Apple Health. Somewhere along the way I ended up writing an iOS app, a Bluetooth packet decoder and a shell script to keep the app on my phone."
tags: ["Automation", "Swift", "Bluetooth", "SoftwareEngineering"]
---

I could have just typed it in.

I feel like I should get that out of the way before I explain why I have a GitHub Actions workflow for my bathroom scale.

Lately, I’ve been obsessed with automating pretty much every part of my life. I’m building a homelab. I’ve already decided I’m going to run Proxmox on it. What exactly I’m going to run on Proxmox is a discussion for another day.

In the meantime, I had a much smaller problem. I have a weighing scale that tells me how much I weigh. I have an iPhone that keeps track of how much I weigh. I was the one doing the data transfer.

Now, the scale does come with an app called OKOK. I wanted to see how much of that app I actually needed to get my weight into Apple Health.

Turns out, very little.

## Yoda knows how much I weigh

My scale shows up on Bluetooth as `Yoda1`.

Say you wanted to read the weight off a Bluetooth scale. You’d scan for nearby devices, find the scale, connect to it and ask it for the weight. Fairly straightforward.

By the time you get to the “connect to it” part, you already have the weight.

Bluetooth Low Energy devices send out little packets called advertisements so other devices can discover them. My scale puts the reading in the manufacturer data of that very packet. As far as the scale is concerned, “Hi, I’m Yoda” and “Here’s how much you weigh” are the same conversation.

So [Barefoot](https://github.com/krishantt/barefoot), the iOS app I ended up building, just listens.

I used [openScale](https://github.com/oliexdev/openScale) as a reference for decoding the different packet layouts. Here’s an example from one of my tests. Two bytes in the payload are `0x1A` and `0x31`. Put them together and you get `0x1A31`, or 6705 in decimal. A flag elsewhere in the packet tells you to divide by 100.

67.05 kg.

That’s test data, by the way. I’m quite happy to open source the app. My weight is between me and Yoda.

## Please send me duplicates

This is probably my favourite part of the whole thing.

```swift title="ScaleClient.swift"
central.scanForPeripherals(
    withServices: nil,
    options: [CBCentralManagerScanOptionAllowDuplicatesKey: true]
)
```

A few lines down in the same file, I check if I’ve already seen the reading and throw it away if I have.

There’s a perfectly good explanation for this, I promise.

Think about what happens when you step on a weighing scale. You put one foot on it, then the other, move around a little and wait for the number to settle. All this while, the scale is broadcasting.

From the phone’s point of view, it keeps discovering the same Bluetooth device. From my point of view, there’s a fairly significant difference between having one foot on the scale and having both of them on it.

If I only let the app know the first time it discovers the scale, I can miss the packet that says the reading has settled. So I ask for the repeated discoveries. On the packet format in the example above, the scale conveniently sets a bit when it’s done.

And then it keeps telling me it’s done.

Barefoot ignores a repeat of essentially the same weight within 20 seconds. That works fine until you close the app and open it again. The scale is still going on about the last weigh-in and the app has absolutely no recollection of it.

So before writing to Apple Health, I also check if there’s already a matching sample around that time.

Somehow, I’ve managed to bring idempotency into my bathroom.

## How much time did I save?

The app has one screen. I open it, step on the scale and wait for the little vibration. The reading goes into Apple Health. There’s a graph of the last 14 days in case I feel like looking at it.

That’s about it. There’s no account to create, no backend to maintain and, much to my disappointment, absolutely nothing for Proxmox to do.

There is, however, one minor inconvenience.

With the free Apple developer account I’m using, the provisioning profile expires after seven days. So once a week I have to renew it and get the app back onto my phone.

GitHub Actions builds the app. I have a [shell script](https://github.com/krishantt/barefoot/blob/HEAD/scripts/resign.sh) that downloads the build, signs it with the fresh profile, installs it on my iPhone and launches it.

I’ll leave it up to you to figure out how many times I could have typed my weight into Apple Health in the time it took me to put all of this together.

Personally, I think having to do something once a week is a bit excessive.

I’m looking into automating it.
