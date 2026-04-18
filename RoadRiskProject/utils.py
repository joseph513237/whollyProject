# utils.py
# -*- coding: utf-8 -*-
import sys
import time
import platform
import subprocess
from datetime import datetime, timedelta


class SystemDetector:
    @staticmethod
    def detect_colab():
        try:
            import google.colab
            return True
        except ImportError:
            return False

    @staticmethod
    def detect_gpu():
        print("🔍 检测GPU环境...")
        gpu_available = False
        try:
            import torch
            if torch.cuda.is_available():
                print(f"✓ PyTorch GPU可用: {torch.cuda.get_device_name(0)}")
                gpu_available = True
        except ImportError:
            pass

        try:
            subprocess.run(['nvidia-smi'], capture_output=True)
            print("✓ CUDA运行时可用")
            gpu_available = True
        except FileNotFoundError:
            pass

        return gpu_available


class ProgressTracker:
    def __init__(self, total_steps, name="处理"):
        self.total = total_steps
        self.current = 0
        self.start_time = time.time()
        self.name = name
        print(f"\n🚀 开始{name}...")

    def update(self, step=1, info=""):
        self.current += step
        elapsed = time.time() - self.start_time
        pct = (self.current / self.total) * 100
        print(f"\r{self.name}: {pct:.1f}% ({self.current}/{self.total}) ⏱️ {elapsed:.1f}s {info}", end='', flush=True)

    def finish(self):
        total_time = time.time() - self.start_time
        print(f"\n✅ {self.name}完成！总用时: {total_time:.1f}秒")