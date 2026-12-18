#!/usr/bin/env python3
"""
Problem Statement 2.4 - Application Health Checker
Checks whether an application is UP (functioning correctly) or DOWN
(unavailable / not responding) using HTTP status codes, with retries.

Usage:
    python3 scripts/app_health_checker.py http://localhost:3000/health
    python3 scripts/app_health_checker.py https://example.com --retries 3 --timeout 5
Exit code 0 = UP, 1 = DOWN (useful in CI/CD and monitoring cron jobs).
"""
import argparse
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime


def check_once(url, timeout):
    start = time.time()
    try:
        request = urllib.request.Request(url, headers={'User-Agent': 'health-checker/1.0'})
        with urllib.request.urlopen(request, timeout=timeout) as response:
            elapsed_ms = round((time.time() - start) * 1000)
            return response.status, elapsed_ms, None
    except urllib.error.HTTPError as e:
        elapsed_ms = round((time.time() - start) * 1000)
        return e.code, elapsed_ms, str(e)
    except Exception as e:  # connection refused, DNS, timeout, etc.
        elapsed_ms = round((time.time() - start) * 1000)
        return None, elapsed_ms, str(e)


def main():
    parser = argparse.ArgumentParser(description='Application health checker (HTTP status based)')
    parser.add_argument('url', help='URL to check, e.g. http://localhost:3000/health')
    parser.add_argument('--retries', type=int, default=3)
    parser.add_argument('--timeout', type=float, default=5.0)
    parser.add_argument('--expected-status', type=int, default=200)
    args = parser.parse_args()

    for attempt in range(1, args.retries + 1):
        timestamp = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        status, elapsed_ms, error = check_once(args.url, args.timeout)
        if status == args.expected_status:
            print(f'[{timestamp}] UP   {args.url} -> HTTP {status} in {elapsed_ms} ms (attempt {attempt})')
            return 0
        detail = f'HTTP {status}' if status else f'no response ({error})'
        print(f'[{timestamp}] DOWN {args.url} -> {detail} in {elapsed_ms} ms (attempt {attempt}/{args.retries})')
        if attempt < args.retries:
            time.sleep(2)

    print(f'Application is DOWN after {args.retries} attempt(s): {args.url}')
    return 1


if __name__ == '__main__':
    sys.exit(main())
