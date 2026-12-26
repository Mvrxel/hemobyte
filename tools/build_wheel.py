"""Build the ctypes library alongside the Python wrapper for the same revision."""
import os
import platform
import subprocess
from pathlib import Path

from hatchling.builders.hooks.plugin.interface import BuildHookInterface


class NativeLibrary(BuildHookInterface):
    def initialize(self, version, build_data):
        if (platform.system(), platform.machine()) != ('Linux', 'x86_64'):
            raise RuntimeError('The hemobyte wheel currently targets Linux x86-64')
        out = Path(self.root) / 'build/python/libhemobyte.so'
        out.parent.mkdir(parents=True, exist_ok=True)
        # The manylinux tag does not imply AVX2, unlike Blood's default x86-64-v3 target.
        subprocess.run(['blood', 'build', '--release', 'hemobyte-c', '--emit', 'cdylib', '-o', out],
                       cwd=self.root, env=os.environ | {'BLOOD_CPU': 'generic'}, check=True)
        build_data['pure_python'] = False
        build_data['tag'] = 'py3-none-linux_x86_64'
