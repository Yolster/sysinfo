# Sys-Dashboard

Sys-Dashboard is a professional, modular Node.js CLI (Command Line Interface) application that monitors your system resources (CPU, RAM, Uptime) and displays them in a "Hacker-style" terminal dashboard. It also persists historical data in a zero-dependency JSON database.

![Sys-Dashboard Screenshot](./image.png)

## Features

- **Live CPU Chart:** Track CPU usage in real-time with a dynamic line chart.
- **RAM Usage:** Monitor your memory status via a live donut chart.
- **System Information:** Instantly view your platform, CPU model, and uptime.
- **Persistent Data Storage:** Saves snapshots of your system's performance to `data/history.json` using a custom, zero-dependency JSON DB built on `fs/promises`.
- **Modular Architecture:** Clean code principles and an organized folder structure.

## Installation

Clone or download the project, then run:

```bash
npm install
```

## How to Use It

### 1. As a Standalone CLI Dashboard
To monitor your entire operating system, simply start the dashboard in your terminal:

```bash
npm start
```

**Global usage:** If you want to use this tool from any directory on your computer:
```bash
npm link
sys-dashboard
```

### 2. Using Alongside Your Own Projects (Monitoring)
Sys-Dashboard monitors **OS-level statistics** (the entire computer's CPU and RAM), not just a single Node process. 
If you are developing your own web server or app and want to see how much system strain your project is causing, **you don't need to inject this into your code.** 

**Simply open a second terminal window** and run `sys-dashboard` while your project runs in the first terminal. You will instantly see the impact your project has on the overall system CPU and Memory.

### 3. Programmatic Usage (API)
If you want to pull the raw system stats into your own application (for example, to build your own API endpoint or custom logger), you can import the raw data collector directly:

```javascript
import { getSystemStats } from 'sys-dashboard/src/collectors/stats.js';

// Call it periodically to get the system metrics
setInterval(() => {
  const stats = getSystemStats();
  console.log('CPU Usage:', stats.cpu.usagePercent);
  console.log('Free RAM:', stats.memory.free);
}, 2000);
```

## Tech Stack
- **UI:** `blessed` and `blessed-contrib`
- **OS Data:** Node.js native `os` module
- **Database:** Node.js native `fs` module (Custom JSON DB)
