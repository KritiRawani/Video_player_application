# Smart Video Feed Player (Frontend Assignment)

## Overview
This project is a mobile-first smart video feed application built using **React + Tailwind CSS**.  
It simulates an OTT-style experience featuring a scrollable video feed, a full-screen custom video player, related video switching, and a draggable persistent mini-player.

The goal of the project is to demonstrate component architecture, state management, gesture-based UI interactions, and responsive UX design.

---

## Features Implemented

### Video Feed
- Scrollable list of video cards
- Displays thumbnail, title, duration, and category
- Clicking a video opens the full-screen player

### Full-Screen Player
- Auto-play video
- Play / Pause controls
- Seekable progress bar
- Skip forward / backward controls
- Time display

### Related Videos
- Category-based related video filtering
- Instant switching to selected video without page reload

### Mini Player
- Draggable mini-player when minimized
- Persistent playback while browsing
- Restore full player on click
- Close player functionality

---

## Tech Stack
- React.js
- Tailwind CSS
- React Context API (Global Player State)

---

## Architecture
- Component-based modular structure
- Global PlayerContext manages playback state across screens
- Reusable UI components for cards, controls, and lists

---

## Installation & Running Locally

```bash
npm install
npm run dev
