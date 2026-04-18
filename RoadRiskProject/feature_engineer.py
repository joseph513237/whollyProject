# feature_engineer.py
# -*- coding: utf-8 -*-
import pandas as pd
import numpy as np
from sklearn.preprocessing import RobustScaler


class FeatureEngineer:
    def __init__(self):
        self.scaler = RobustScaler()

    def create_features(self, df):
        print("🛠️  正在根据【数据字典】进行特征清洗...")
        X = df.copy()

        # === 1. 必填字段补全 (防止 500 错误) ===
        defaults = {
            'urbanicity': 1, 'month': 1, 'man_coll': 1,
            'vtrafcon': 2, 'wrk_zone': 0, 'int_hwy': 0
        }
        for col, val in defaults.items():
            if col not in X.columns:
                X[col] = val

        # === 2. 关键数值清洗 (按照你的文档) ===
        # 你的字典：Yes=1, No=2 (Alcohol, Rollover, Speedrel, Vtrafcon)
        # 模型偏好：Yes=1, No=0
        binary_map_cols = ['alcohol', 'rollover', 'speedrel', 'vtrafcon']
        for col in binary_map_cols:
            if col in X.columns:
                # 逻辑：如果是 1 则保持 1，如果是 2 则变为 0，其他情况(如9)归0
                X[col] = X[col].apply(lambda x: 1 if str(x) == '1' else 0)

        # Restraint (特殊): 0=No Misuse (Safe), 1=Misuse (Unsafe)
        # 我们需要 "risk feature"，所以 1(Misuse) 保持 1，0 保持 0。不需要动。
        if 'restraint' in X.columns:
            # 确保转为数字
            X['restraint_misuse'] = pd.to_numeric(X['restraint'], errors='coerce').fillna(0).astype(int)

        # Urbanicity: 1=Urban, 2=Rural
        # 衍生特征 is_rural: 2 -> 1, 1 -> 0
        if 'urbanicity' in X.columns:
            X['is_rural'] = X['urbanicity'].apply(lambda x: 1 if str(x) == '2' else 0)

        # Gender: 1=Male, 2=Female
        # 衍生特征 is_male: 1 -> 1, 2 -> 0
        if 'gender' in X.columns:
            X['is_male'] = X['gender'].apply(lambda x: 1 if str(x) == '1' else 0)

        # === 3. 高级特征衍生 (逻辑自洽核心) ===

        # [时间] 高危时段
        # 字典: 1=Bedawn, 4=Evening => High Risk
        if 'hour' in X.columns:
            X['high_risk_time'] = X['hour'].apply(lambda x: 1 if int(x) in [1, 4] else 0)

        # [环境] 恶劣视野
        # 字典: Lgt=3(Dark) OR Weather=3(Rain/Snow)
        if 'lgt_cond' in X.columns and 'weather' in X.columns:
            X['bad_vision'] = X.apply(lambda row: 1 if (int(row['lgt_cond']) == 3 or int(row['weather']) == 3) else 0,
                                      axis=1)

        # [车辆] 老车
        # 字典: Mod_Year=4 (>13 years)
        if 'mod_year' in X.columns:
            X['is_old_vehicle'] = X['mod_year'].apply(lambda x: 1 if int(x) == 4 else 0)

        # [驾驶员] 年轻酒驾 (高危组合)
        # Age=1 (<25) AND Alcohol=1 (已清洗为1)
        if 'age' in X.columns and 'alcohol' in X.columns:
            X['young_drunk'] = ((X['age'] == 1) & (X['alcohol'] == 1)).astype(int)

        # === 4. 白名单筛选 (只保留模型认识的列) ===
        whitelist = [
            'body_typ', 'restraint_misuse', 'rollover', 'speedrel', 'is_old_vehicle',
            'is_male', 'age', 'alcohol',
            'int_hwy', 'vnum_lan', 'vspd_lim', 'vtrafcon', 'wrk_zone',
            'lgt_cond', 'weather', 'hour', 'month', 'man_coll',
            'high_risk_time', 'is_rural', 'bad_vision', 'young_drunk'
        ]

        # 删除列表（双重保险）
        drop_list = ['vprofile', 'valign']

        # 构造最终 X
        final_X = pd.DataFrame()
        for col in whitelist:
            if col in X.columns:
                final_X[col] = X[col]
            else:
                final_X[col] = 0  # 缺省补0

        # 确保全是数字
        final_X = final_X.astype(float)

        print(f"✅ 特征清洗完成，最终特征数: {final_X.shape[1]}")
        return final_X

    def fit_transform(self, X):
        scaled_data = self.scaler.fit_transform(X)
        return pd.DataFrame(scaled_data, columns=X.columns, index=X.index)

    def transform(self, X):
        scaled_data = self.scaler.transform(X)
        return pd.DataFrame(scaled_data, columns=X.columns, index=X.index)