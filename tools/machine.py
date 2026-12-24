"""Print stable hardware and resource limits for cross-orb comparisons."""
import json
import os
import platform
import resource
import subprocess
from pathlib import Path


def limits(name):
    root = Path('/sys/fs/cgroup')
    group = root / Path('/proc/self/cgroup').read_text().split('::')[1].strip().lstrip('/')
    values = []
    while group != root.parent:
        if (group / name).exists():
            parts = (group / name).read_text().split()
            if parts[0] != 'max':
                values.append(int(parts[0]) / int(parts[1]) if len(parts) == 2 else int(parts[0]))
        group = group.parent
    return min(values, default=None)


def machine():
    cpu = dict(line.split(':', 1) for line in Path('/proc/cpuinfo').read_text().split('\n\n')[0].splitlines() if ':' in line)
    cpu = {k.strip(): v.strip() for k, v in cpu.items()}
    disk = os.statvfs('.')
    return {
        'os': platform.freedesktop_os_release()['PRETTY_NAME'], 'kernel': platform.release(),
        'arch': platform.machine(), 'cpu': cpu['model name'], 'model': cpu['model'],
        'cores_per_socket': int(cpu['cpu cores']), 'logical': os.cpu_count(),
        'affinity': sorted(os.sched_getaffinity(0)), 'cpu_quota': limits('cpu.max'),
        'memory_bytes': os.sysconf('SC_PHYS_PAGES') * os.sysconf('SC_PAGE_SIZE'),
        'memory_limit': limits('memory.max'), 'pid_limit': limits('pids.max'),
        'disk_bytes': disk.f_blocks * disk.f_frsize,
        'stack_bytes': resource.getrlimit(resource.RLIMIT_STACK)[0],
        'open_files': resource.getrlimit(resource.RLIMIT_NOFILE)[0],
        'versions': {tool: subprocess.check_output([tool, '--version'], text=True).splitlines()[0]
                     for tool in ('blood', 'clang-19', 'llvm-config-19', 'cmake', 'ninja', 'make', 'python3', 'git', 'curl')},
    }


if __name__ == '__main__':
    print(json.dumps(machine(), indent=2, sort_keys=True))
