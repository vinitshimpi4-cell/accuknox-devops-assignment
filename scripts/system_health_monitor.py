#!/usr/bin/env python3
"""
Problem Statement 2.1 - System Health Monitoring Script
Checks CPU usage, memory usage, disk space and running processes on a
Linux system. If a metric exceeds its threshold, an alert is printed to
the console and appended to a log file.

No external dependencies (no psutil needed): reads /proc and uses os/shutil.
Usage:
    python3 scripts/system_health_monitor.py
    python3 scripts/system_health_monitor.py --cpu-threshold 80 --mem-threshold 85 --disk-threshold 90 --log-file health.log
"""
import argparse
import os
import shutil
import sys
import time
from datetime import datetime


def cpu_usage_percent(sample_seconds=0.5):
    """CPU usage from /proc/stat sampled twice."""
    def read_stat():
        with open('/proc/stat') as f:
            parts = f.readline().split()[1:]
        values = list(map(int, parts))
        idle = values[3] + values[4]  # idle + iowait
        return idle, sum(values)
    idle1, total1 = read_stat()
    time.sleep(sample_seconds)
    idle2, total2 = read_stat()
    total_diff = total2 - total1
    if total_diff == 0:
        return 0.0
    return round(100.0 * (1 - (idle2 - idle1) / total_diff), 2)


def memory_usage_percent():
    """Memory usage from /proc/meminfo."""
    info = {}
    with open('/proc/meminfo') as f:
        for line in f:
            key, value = line.split(':', 1)
            info[key] = int(value.strip().split()[0])  # kB
    total = info['MemTotal']
    available = info.get('MemAvailable', info.get('MemFree', 0))
    return round(100.0 * (1 - available / total), 2)


def disk_usage_percent(path='/'):
    usage = shutil.disk_usage(path)
    return round(100.0 * usage.used / usage.total, 2)


def running_process_count():
    return len([p for p in os.listdir('/proc') if p.isdigit()])


def main():
    parser = argparse.ArgumentParser(description='System health monitor with threshold alerts')
    parser.add_argument('--cpu-threshold', type=float, default=80.0)
    parser.add_argument('--mem-threshold', type=float, default=85.0)
    parser.add_argument('--disk-threshold', type=float, default=90.0)
    parser.add_argument('--disk-path', default='/')
    parser.add_argument('--log-file', default='system_health.log')
    args = parser.parse_args()

    metrics = {
        'CPU usage': (cpu_usage_percent(), args.cpu_threshold),
        'Memory usage': (memory_usage_percent(), args.mem_threshold),
        f'Disk usage ({args.disk_path})': (disk_usage_percent(args.disk_path), args.disk_threshold),
    }
    processes = running_process_count()
    timestamp = datetime.now().strftime('%Y-%m-%d %H:%M:%S')

    lines = [f'[{timestamp}] System Health Report',
             f'Running processes: {processes}']
    alerts = []
    for name, (value, threshold) in metrics.items():
        status = 'OK'
        if value > threshold:
            status = 'ALERT'
            alerts.append(f'{name} is {value}% (threshold {threshold}%)')
        lines.append(f'{name}: {value}% (threshold {threshold}%) - {status}')

    if alerts:
        lines.append('ALERTS:')
        lines.extend(f'  - {a}' for a in alerts)
    else:
        lines.append('All metrics within thresholds. System is healthy.')

    report = '\n'.join(lines)
    print(report)
    with open(args.log_file, 'a') as log:
        log.write(report + '\n' + '-' * 60 + '\n')
    print(f'Report appended to {args.log_file}')
    return 1 if alerts else 0


if __name__ == '__main__':
    sys.exit(main())
