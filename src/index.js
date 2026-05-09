#!/usr/bin/env node
import blessed from 'blessed';
import contrib from 'blessed-contrib';
import { fileURLToPath } from 'url';
import { getSystemStats } from './collectors/stats.js';
import { db } from './database/jsonDB.js';

export async function startDashboard() {
  // Initialize the database
  await db.init();

  // Create the Blessed screen
  const screen = blessed.screen({
    smartCSR: true,
    title: 'Sys-Dashboard - Professional System Monitor'
  });

  // Create a grid for layout
  const grid = new contrib.grid({ rows: 12, cols: 12, screen: screen });

  // 1. CPU Line Chart
  const cpuLine = grid.set(0, 0, 6, 8, contrib.line, {
    style: { line: "yellow", text: "green", baseline: "black" },
    xLabelPadding: 3,
    xPadding: 5,
    showLegend: true,
    wholeNumbersOnly: false,
    label: ' CPU Usage (%) '
  });

  // 2. RAM Donut Chart
  const ramDonut = grid.set(0, 8, 6, 4, contrib.donut, {
    label: ' RAM Status ',
    radius: 16,
    arcWidth: 6,
    remainColor: 'black',
    yPadding: 2
  });

  // 3. System Information Table
  const sysInfo = grid.set(6, 0, 6, 4, contrib.table, {
    keys: true,
    fg: 'white',
    selectedFg: 'white',
    selectedBg: 'blue',
    interactive: false,
    label: ' System Information ',
    columnSpacing: 2,
    columnWidth: [15, 25]
  });

  // 4. Uptime & Info Box
  const uptimeBox = grid.set(6, 4, 6, 8, blessed.box, {
    label: ' System Uptime & Database Info ',
    content: '\n  Waiting for data...',
    tags: true, // Enables {bold} and other formatting tags
    style: {
      fg: 'green',
      border: { fg: 'cyan' }
    }
  });

  // Quit shortcuts
  screen.key(['escape', 'q', 'C-c'], function(ch, key) {
    return process.exit(0);
  });

  // Data structures for charts
  const cpuData = {
    title: 'CPU',
    x: [],
    y: []
  };

  function updateDashboard() {
    const stats = getSystemStats();
    
    // Save to database
    db.addRecord({
      cpuUsage: stats.cpu.usagePercent,
      memUsage: stats.memory.usagePercent
    });

    // 1. Update CPU Chart
    const timeNow = new Date().toLocaleTimeString().split(' ')[0];
    cpuData.x.push(timeNow);
    cpuData.y.push(stats.cpu.usagePercent);
    
    // Prevent chart from overflowing (show last 15 ticks)
    if (cpuData.x.length > 15) {
      cpuData.x.shift();
      cpuData.y.shift();
    }
    cpuLine.setData([cpuData]);

    // 2. Update RAM Donut
    ramDonut.setData([
      { percent: stats.memory.usagePercent, label: 'Used', color: 'red' },
      { percent: 100 - stats.memory.usagePercent, label: 'Free', color: 'green' }
    ]);

    // 3. Update System Info Table
    sysInfo.setData({
      headers: ['Component', 'Value'],
      data: [
        ['Platform', stats.system.platform],
        ['OS Release', stats.system.release],
        ['CPU Model', stats.cpu.model.substring(0, 24) + '...'],
        ['Cores', stats.cpu.cores.toString()],
        ['Total RAM', stats.memory.total],
        ['Used RAM', stats.memory.used],
        ['Free RAM', stats.memory.free]
      ]
    });

    // 4. Update Uptime Box (tags: true allows {bold})
    const historyCount = db.getHistory().length;
    uptimeBox.setContent(
      `\n  {bold}Uptime:{/bold} ${stats.system.uptime}\n\n` +
      `  {bold}JSON Database (data/history.json):{/bold}\n` +
      `  Total snapshots saved: ${historyCount}\n\n` +
      `  {gray}Press Q, ESC, or Ctrl+C to exit.{/gray}`
    );

    // Render the screen
    screen.render();
  }

  // Wait slightly for the first CPU delta measurement
  setTimeout(() => {
    updateDashboard();
    // Update every 2 seconds
    setInterval(updateDashboard, 2000);
  }, 1000);
}

// Check if this script is being run directly from the CLI
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  startDashboard().catch(err => {
    console.error("Failed to start dashboard:", err);
    process.exit(1);
  });
}

// Export the raw data fetcher for programmatic use
export { getSystemStats };
