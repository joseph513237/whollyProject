# data_loader.py
# -*- coding: utf-8 -*-
import pandas as pd
import numpy as np
import os
from config import COLUMN_MAPPING, RISK_MAPPING


class DataLoader:
    def __init__(self, data_path=None):
        self.data_path = data_path

    def load_data(self):
        # 1. 查找文件
        path = self.data_path if self.data_path else 'resolution.csv'
        if not os.path.exists(path):
            # 尝试在上一级目录或data目录查找
            if os.path.exists(f'data/{path}'):
                path = f'data/{path}'
            else:
                raise FileNotFoundError(f"未找到文件: {path}")

        print(f"📂 正在加载数据: {path} ...")
        df = pd.read_csv(path, low_memory=False)

        # 2. 列名重命名
        rename_dict = {}
        for std_name, aliases in COLUMN_MAPPING.items():
            for alias in aliases:
                if alias in df.columns:
                    rename_dict[alias] = std_name
                    break
        df = df.rename(columns=rename_dict)

        # 3. 基础清洗
        if 'target' not in df.columns:
            raise ValueError("❌ 数据中缺少目标列 (INJ_SEV)")

        # 只保留有效标签 (1, 2, 3)
        df = df[df['target'].isin(RISK_MAPPING.keys())].copy()

        # 标签映射 (1->0, 2->1, 3->2)
        df['target'] = df['target'].map(RISK_MAPPING)

        # 删除ID列防止作弊
        if 'casenum' in df.columns:
            df = df.drop(columns=['casenum'])

        # 简单填充缺失值
        df = df.fillna(0)

        print(f"✅ 数据加载完成: {len(df)} 行")
        return df