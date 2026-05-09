import os from 'os';
import { formatBytes, formatUptime } from '../utils/format.js';

// Store previous CPU state to calculate CPU usage difference
let startMeasure = cpuAverage();

function cpuAverage() {
  const cpus = os.cpus();
  let idleMs = 0;
  let totalMs = 0;

  cpus.forEach(core => {
    for (const type in core.times) {
      totalMs += core.times[type];
    }
    idleMs += core.times.idle;
  });

  return {
    idle: idleMs / cpus.length,
    total: totalMs / cpus.length
  };
}

export function getSystemStats() {
  // 1. RAM Statistics
  const totalMemBytes = os.totalmem();
  const freeMemBytes = os.freemem();
  const usedMemBytes = totalMemBytes - freeMemBytes;
  const memUsagePercent = ((usedMemBytes / totalMemBytes) * 100).toFixed(1);

  // 2. Uptime
  const uptimeSeconds = os.uptime();

  // 3. CPU Statistics
  const endMeasure = cpuAverage();
  const idleDifference = endMeasure.idle - startMeasure.idle;
  const totalDifference = endMeasure.total - startMeasure.total;
  const cpuPercentage = 100 - ~~(100 * idleDifference / totalDifference);
  
  // Update the starting measurement
  startMeasure = endMeasure;

  return {
    cpu: {
      cores: os.cpus().length,
      model: os.cpus()[0].model,
      usagePercent: isNaN(cpuPercentage) ? 0 : cpuPercentage
    },
    memory: {
      total: formatBytes(totalMemBytes),
      free: formatBytes(freeMemBytes),
      used: formatBytes(usedMemBytes),
      usagePercent: parseFloat(memUsagePercent),
      totalBytes: totalMemBytes,
      usedBytes: usedMemBytes
    },
    system: {
      platform: os.platform(),
      release: os.release(),
      uptime: formatUptime(uptimeSeconds),
      uptimeSeconds: uptimeSeconds
    }
  };
}
