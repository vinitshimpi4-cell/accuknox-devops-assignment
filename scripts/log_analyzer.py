#!/usr/bin/env python3
"""
Problem Statement 2.3 - Log File Analyzer
Analyses web server access logs (NGINX/Apache combined format) and reports:
  - total requests
  - number of 404 errors (and other status code counts)
  - most requested pages
  - IP addresses with the most requests

Usage:
    python3 scripts/log_analyzer.py sample-data/nginx-access.log
    python3 scripts/log_analyzer.py /var/log/nginx/access.log --top 10
"""
import argparse
import re
import sys
from collections import Counter

# Combined log format:
# IP - - [date] "METHOD /path HTTP/1.1" status size "referer" "user-agent"
LOG_PATTERN = re.compile(
    r'^(?P<ip>\S+) \S+ \S+ \[[^\]]+\] "(?P<method>\S+) (?P<path>\S+) [^"]*" (?P<status>\d{3}) \S+'
)


def analyze(log_path, top_n=5):
    total = 0
    parsed = 0
    status_counts = Counter()
    page_counts = Counter()
    ip_counts = Counter()

    with open(log_path, errors='ignore') as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            total += 1
            match = LOG_PATTERN.match(line)
            if not match:
                continue
            parsed += 1
            status_counts[match.group('status')] += 1
            page_counts[match.group('path')] += 1
            ip_counts[match.group('ip')] += 1

    print(f'Log file: {log_path}')
    print(f'Total lines: {total}')
    print(f'Parsed requests: {parsed}')
    print(f'404 errors: {status_counts.get("404", 0)}')
    print('\nStatus code counts:')
    for status, count in sorted(status_counts.items()):
        print(f'  {status}: {count}')
    print(f'\nTop {top_n} most requested pages:')
    for page, count in page_counts.most_common(top_n):
        print(f'  {count:>4}  {page}')
    print(f'\nTop {top_n} IP addresses by requests:')
    for ip, count in ip_counts.most_common(top_n):
        print(f'  {count:>4}  {ip}')
    return 0


def main():
    parser = argparse.ArgumentParser(description='NGINX/Apache access log analyzer')
    parser.add_argument('log_file', help='Path to access log file')
    parser.add_argument('--top', type=int, default=5, help='How many top pages/IPs to show')
    args = parser.parse_args()
    try:
        return analyze(args.log_file, args.top)
    except FileNotFoundError:
        print(f'Error: log file not found: {args.log_file}', file=sys.stderr)
        return 1


if __name__ == '__main__':
    sys.exit(main())
